import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { stripeRouter } from "./routers/stripe";
import { createSession, clearSession, hashPassword, verifyPassword } from "./_core/auth";
import { getSlutsPrice, describeSlutsTier } from "@shared/sluts";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  stripe: stripeRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    register: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().min(2).max(120).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await import("./db");
        const existing = await db.getUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({ code: "CONFLICT", message: "Email already registered" });
        }
        const passwordHash = await hashPassword(input.password);
        const user = await db.createEmailUser(input.email, passwordHash, input.name);
        if (!user) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Registration failed" });
        }
        await createSession(user.id, ctx.req, ctx.res);
        return { success: true, user };
      }),
    login: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(8),
      }))
      .mutation(async ({ input, ctx }) => {
        const db = await import("./db");
        const user = await db.getUserByEmail(input.email);
        const valid = await verifyPassword(input.password, user?.passwordHash ?? null);
        if (!user || !valid) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
        }
        await createSession(user.id, ctx.req, ctx.res);
        return { success: true, user };
      }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      await clearSession(ctx.req, ctx.res);
      return { success: true } as const;
    }),
    verifyWallet: publicProcedure
      .input(z.object({
        address: z.string(),
        message: z.string(),
        signature: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const { ethers } = await import("ethers");
        
        // Verify signature
        try {
          const recoveredAddress = ethers.verifyMessage(input.message, input.signature);
          
          if (recoveredAddress.toLowerCase() !== input.address.toLowerCase()) {
            throw new Error("Invalid signature");
          }
          
          // Create or update user with wallet address
          const db = await import("./db");
          const walletUser = await db.upsertWalletUser(input.address);
          const latestUser = walletUser ?? await db.getUserByWalletAddress(input.address);
          if (!latestUser) {
            throw new Error("Failed to upsert wallet user");
          }
          
          await createSession(latestUser.id, ctx.req, ctx.res);
          
          return { success: true, address: input.address };
        } catch (error: any) {
          throw new Error(`Signature verification failed: ${error.message}`);
        }
      }),
  }),

  // Models router
  models: router({
    list: publicProcedure.query(async () => {
      return await import("./db").then(db => db.getAllModels());
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const db = await import("./db");
        return await db.getModelBySlug(input.slug);
      }),
    incrementViews: publicProcedure
      .input(z.object({ modelId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await import("./db");
        await db.updateModelViews(input.modelId);
        return { success: true };
      }),
      tokenStats: publicProcedure
        .input(z.object({ modelId: z.number() }))
        .query(async ({ input }) => {
          const db = await import("./db");
          const model = await db.getModelById(input.modelId);
          if (!model) return null;
          const stats = await db.getModelTokenStats(input.modelId);
          return {
            modelId: model.id,
            name: model.name,
            slutsTreasury: model.slutsTreasury,
            slutsEarnings: model.slutsEarnings,
            isTopSlutsEarner: Boolean(model.isTopSlutsEarner),
            tokenStats: stats,
          };
        }),
  }),

  // Credits router
  credits: router({
    getBalance: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      let credits = await db.getUserCredits(ctx.user.id);
      if (!credits) {
        await db.createUserCredits(ctx.user.id);
        credits = await db.getUserCredits(ctx.user.id);
      }
      return credits;
    }),
      getWallet: protectedProcedure.query(async ({ ctx }) => {
        const db = await import("./db");
        const [credits, tokens, multiplier] = await Promise.all([
          db.getUserCredits(ctx.user.id),
          db.getUserTokenBalance(ctx.user.id),
          db.getActiveStakeMultiplier(ctx.user.id),
        ]);
        return {
          credits,
          tokens,
          xpMultiplier: multiplier,
          tierLabel: describeSlutsTier(tokens?.slutsBalance || 0),
        };
      }),
    purchase: protectedProcedure
      .input(z.object({ 
        amount: z.number().positive(),
        paymentMethod: z.enum(["stripe", "solana", "ethereum", "sui", "bitcoin"])
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        // In production, verify payment here
        await db.addCredits(ctx.user.id, input.amount);
        await db.createTransaction(ctx.user.id, "purchase", input.amount, "credits", input.paymentMethod);
        return { success: true, newBalance: (await db.getUserCredits(ctx.user.id))?.balance };
      }),
    getTransactionHistory: protectedProcedure.query(async ({ ctx }) => {
      const { getDb } = await import("./db");
      const { transactions } = await import("../drizzle/schema");
      const { eq, desc } = await import("drizzle-orm");
      
      const db = await getDb();
      if (!db) return [];
      
      return await db
        .select()
        .from(transactions)
        .where(eq(transactions.userId, ctx.user.id))
        .orderBy(desc(transactions.createdAt))
        .limit(100);
    }),
  }),

  // XP and Leaderboard router
  xp: router({
    getMyXP: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      let xp = await db.getUserXP(ctx.user.id);
      if (!xp) {
        await db.createUserXP(ctx.user.id);
        xp = await db.getUserXP(ctx.user.id);
      }
      return xp;
    }),
    getLeaderboard: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        const db = await import("./db");
        return await db.getLeaderboard(input?.limit || 100);
      }),
  }),

    // Loot boxes router
    lootbox: router({
      getPrice: publicProcedure
        .input(z.object({ 
          boxType: z.enum(["basic", "premium", "legendary"])
        }))
        .query(async ({ input, ctx }) => {
          const bondingCurve = await import("./bonding-curve");
          const db = await import("./db");
          
          // Use bonding curve for loot box pricing
          // Each box type has its own curve tracked by "lootbox_{type}"
          const tierKey = `lootbox_${input.boxType}`;
          const curveData = await db.getBondingCurveData(0, tierKey); // modelId=0 for global loot boxes
          
          const basePrices = { basic: 50, premium: 150, legendary: 500 };
          const multipliers = { basic: 105, premium: 108, legendary: 112 }; // 5%, 8%, 12% growth
          
          const totalUnlocks = curveData?.totalUnlocks || 0;
          const basePrice = basePrices[input.boxType];
          const multiplier = multipliers[input.boxType];
          
          const currentPrice = bondingCurve.calculateBondingCurvePrice(basePrice, totalUnlocks, multiplier);
          const nextPrice = bondingCurve.calculateBondingCurvePrice(basePrice, totalUnlocks + 1, multiplier);

          let slutsPrice: number | null = null;
          if (ctx.user) {
            const tokens = await db.getUserTokenBalance(ctx.user.id);
            slutsPrice = getSlutsPrice(currentPrice, tokens?.slutsBalance || 0);
          }
          
          return {
            boxType: input.boxType,
            basePrice,
            currentPrice,
            nextPrice,
            slutsPrice,
            totalPurchases: totalUnlocks,
            multiplier,
          };
        }),
    purchase: protectedProcedure
        .input(z.object({ 
          boxType: z.enum(["basic", "premium", "legendary"]),
          currency: z.enum(["credits", "sluts"]).default("credits"),
        }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const bondingCurve = await import("./bonding-curve");
        
        // Get current price from bonding curve
        const tierKey = `lootbox_${input.boxType}`;
        const curveData = await db.getBondingCurveData(0, tierKey);
        
        const basePrices = { basic: 50, premium: 150, legendary: 500 };
        const multipliers = { basic: 105, premium: 108, legendary: 112 };
        
        const totalUnlocks = curveData?.totalUnlocks || 0;
        const basePrice = basePrices[input.boxType];
        const multiplier = multipliers[input.boxType];
        
        const currentPrice = bondingCurve.calculateBondingCurvePrice(basePrice, totalUnlocks, multiplier);
        
        // Check credits
          const userTokens = await db.getUserTokenBalance(ctx.user.id);
          const slutsPrice = getSlutsPrice(currentPrice, userTokens?.slutsBalance || 0);
          const finalPrice = input.currency === "sluts" ? slutsPrice : currentPrice;
          
          if (input.currency === "sluts") {
            const ok = await db.spendSlutsTokens(ctx.user.id, finalPrice);
            if (!ok) {
              throw new Error("Insufficient $SLUTS balance");
            }
          } else {
            const userCredits = await db.getUserCredits(ctx.user.id);
            if (!userCredits || userCredits.balance < finalPrice) {
              throw new Error("Insufficient credits");
            }
            // Deduct credits
            await db.deductCredits(ctx.user.id, finalPrice);
          }
        
        // Create loot box
          const boxId = await db.createLootBox(ctx.user.id, input.boxType, finalPrice);
        if (!boxId) {
          throw new Error("Failed to create loot box");
        }
        
        // Increment bonding curve
        await db.incrementBondingCurveUnlocks(0, tierKey);
        
        // Add XP
        await db.addXP(ctx.user.id, input.boxType === "legendary" ? 50 : input.boxType === "premium" ? 25 : 10);
        
        // Create transaction
        await db.createTransaction(
          ctx.user.id,
          "purchase",
            finalPrice,
          `lootbox_${input.boxType}`,
            input.currency
        );
        
          return { success: true, boxId, pricePaid: finalPrice, currency: input.currency };
      }),
    open: protectedProcedure
      .input(z.object({ boxId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const rewards = await db.openLootBox(input.boxId, ctx.user.id);
        if (!rewards) {
          throw new Error("Box not found or already opened");
        }
        return rewards;
      }),
    getMyBoxes: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      return await db.getUserLootBoxes(ctx.user.id);
    }),

    getNFTById: publicProcedure
      .input(z.object({ nftId: z.number() }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const { lootBoxes } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        
        const db = await getDb();
        if (!db) return null;
        
        const result = await db
          .select()
          .from(lootBoxes)
          .where(eq(lootBoxes.id, input.nftId))
          .limit(1);
        
        return result.length > 0 ? result[0] : null;
      }),
  }),

    staking: router({
      getPlans: publicProcedure.query(() => ([
        { durationDays: 30, xpMultiplier: 2, perks: ["2x XP on all actions", "Guaranteed Rare NFT airdrop"] },
        { durationDays: 60, xpMultiplier: 3, perks: ["3x XP", "Exclusive Legendary NFT drop", "Early access to new models"] },
        { durationDays: 90, xpMultiplier: 5, perks: ["5x XP", "Mythic airdrops", "Priority whitelist on model drops"] },
      ])),
      getMyStakes: protectedProcedure.query(async ({ ctx }) => {
        const db = await import("./db");
        return await db.getUserTokenStakes(ctx.user.id);
      }),
      create: protectedProcedure
        .input(z.object({
          amount: z.number().int().positive(),
          durationDays: z.union([z.literal(30), z.literal(60), z.literal(90)]),
        }))
        .mutation(async ({ ctx, input }) => {
          const db = await import("./db");
          const stake = await db.createTokenStake(ctx.user.id, input.amount, input.durationDays);
          return { success: true, stake };
        }),
    }),

  // Unlocks router
  unlocks: router({
    getMyUnlocks: protectedProcedure
      .input(z.object({ modelId: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        const db = await import("./db");
        return await db.getUserUnlocks(ctx.user.id, input?.modelId);
      }),
    unlockSocial: protectedProcedure
      .input(z.object({
        modelId: z.number(),
        socialKey: z.string(),
        cost: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const success = await db.createUnlock(
          ctx.user.id,
          input.modelId,
          "social",
          input.socialKey,
          input.cost
        );
        if (!success) {
          throw new Error("Insufficient credits or already unlocked");
        }
        return { success: true };
      }),
      getBondingCurvePrice: publicProcedure
        .input(z.object({
          modelId: z.number(),
          tier: z.enum(["instagram", "tiktok", "chaturbate", "onlyfans", "fansly"]),
        }))
        .query(async ({ input, ctx }) => {
          const bondingCurve = await import("./bonding-curve");
          const db = await import("./db");
          const data = await bondingCurve.getBondingCurvePrice(input.modelId, input.tier);
          if (!ctx.user) {
            return data;
          }
          const tokens = await db.getUserTokenBalance(ctx.user.id);
          return {
            ...data,
            slutsPrice: getSlutsPrice(data.currentPrice, tokens?.slutsBalance || 0),
          };
        }),
      purchaseBondingCurveUnlock: protectedProcedure
        .input(z.object({
          modelId: z.number(),
          tier: z.enum(["instagram", "tiktok", "chaturbate", "onlyfans", "fansly"]),
          currency: z.enum(["credits", "sluts"]).default("credits"),
        }))
        .mutation(async ({ ctx, input }) => {
          const bondingCurve = await import("./bonding-curve");
          const db = await import("./db");
          
          const price = await bondingCurve.getBondingCurvePrice(input.modelId, input.tier);
          const tokens = await db.getUserTokenBalance(ctx.user.id);
          const slutsPrice = getSlutsPrice(price.currentPrice, tokens?.slutsBalance || 0);
          const finalPrice = input.currency === "sluts" ? slutsPrice : price.currentPrice;
          
          if (input.currency === "sluts") {
            const ok = await db.spendSlutsTokens(ctx.user.id, finalPrice);
            if (!ok) {
              throw new Error("Insufficient $SLUTS balance");
            }
            await db.addModelSlutsEarnings(input.modelId, finalPrice);
          } else {
            const userCredits = await db.getUserCredits(ctx.user.id);
            if (!userCredits || userCredits.balance < finalPrice) {
              throw new Error("Insufficient credits");
            }
            // Deduct credits
            await db.deductCredits(ctx.user.id, finalPrice);
          }
        
        // Create time-gated unlock (25 minutes)
        const expiresAt = new Date(Date.now() + 25 * 60 * 1000);
        await db.createTimeGatedUnlock(
          ctx.user.id,
          input.modelId,
          input.tier,
            finalPrice,
          expiresAt
        );
        
        // Increment bonding curve
        await bondingCurve.incrementBondingCurve(input.modelId, input.tier);
        
        // Add XP
        await db.addXP(ctx.user.id, 25);
        
        // Create transaction
        await db.createTransaction(
          ctx.user.id,
          "unlock",
            finalPrice,
          `${input.tier}_unlock`,
            input.currency
        );
        
        return { success: true, expiresAt };
      }),
    extendSession: protectedProcedure
      .input(z.object({
        modelId: z.number(),
        tier: z.enum(["instagram", "tiktok", "chaturbate", "onlyfans", "fansly"]),
          currency: z.enum(["credits", "sluts"]).default("credits"),
      }))
      .mutation(async ({ ctx, input }) => {
        const bondingCurve = await import("./bonding-curve");
        const db = await import("./db");
        
        const price = await bondingCurve.getBondingCurvePrice(input.modelId, input.tier);
        const extendPrice = Math.floor(price.currentPrice * 0.5); // 50% discount
          const tokens = await db.getUserTokenBalance(ctx.user.id);
          const tokenPrice = getSlutsPrice(extendPrice, tokens?.slutsBalance || 0);
          const finalPrice = input.currency === "sluts" ? tokenPrice : extendPrice;
          
          if (input.currency === "sluts") {
            const ok = await db.spendSlutsTokens(ctx.user.id, finalPrice);
            if (!ok) {
              throw new Error("Insufficient $SLUTS balance");
            }
            await db.addModelSlutsEarnings(input.modelId, finalPrice);
          } else {
            const userCredits = await db.getUserCredits(ctx.user.id);
            if (!userCredits || userCredits.balance < finalPrice) {
              throw new Error("Insufficient credits");
            }
            // Deduct credits
            await db.deductCredits(ctx.user.id, finalPrice);
          }
        
        // Extend session by 25 minutes
        const newExpiresAt = new Date(Date.now() + 25 * 60 * 1000);
        await db.extendTimeGatedUnlock(
          ctx.user.id,
          input.modelId,
          input.tier,
          newExpiresAt
        );
        
        // Create transaction
        await db.createTransaction(
          ctx.user.id,
          "extend",
            finalPrice,
          `${input.tier}_extend`,
            input.currency
        );
        
        return { success: true, expiresAt: newExpiresAt };
      }),
    getActiveUnlockSessions: protectedProcedure
      .input(z.object({ modelId: z.number() }))
      .query(async ({ ctx, input }) => {
        const db = await import("./db");
        const sessions = await db.getUserActiveUnlocks(ctx.user.id);
        return sessions.filter(s => s.modelId === input.modelId);
      }),
  }),

  // Preferences router
  preferences: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      let prefs = await db.getUserPreferences(ctx.user.id);
      if (!prefs) {
        await db.createUserPreferences(ctx.user.id);
        prefs = await db.getUserPreferences(ctx.user.id);
      }
      return prefs;
    }),
    updateTheme: protectedProcedure
      .input(z.object({ theme: z.enum(["cyberpunk", "casino", "minimal"]) }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        await db.updateUserTheme(ctx.user.id, input.theme);
        return { success: true };
      }),
  }),

  // Transactions router
  transactions: router({
    getMyTransactions: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        const db = await import("./db");
        return await db.getUserTransactions(ctx.user.id, input?.limit || 50);
      }),
  }),

  // Chat router
    chat: router({
    getMessages: publicProcedure
      .input(z.object({ streamId: z.number() }))
      .query(async ({ input }) => {
        const db = await import("./db");
        return await db.getChatMessages(input.streamId);
      }),
    sendMessage: protectedProcedure
      .input(z.object({ streamId: z.number(), message: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        await db.createChatMessage(input.streamId, ctx.user.id, ctx.user.name || "Anonymous", input.message);
        return { success: true };
      }),
    getRecentTips: publicProcedure
      .input(z.object({ streamId: z.number() }))
      .query(async ({ input }) => {
        const db = await import("./db");
        return await db.getRecentTips(input.streamId);
      }),
    sendTip: protectedProcedure
      .input(z.object({ 
        streamId: z.number(), 
        modelId: z.number(), 
        amount: z.number(), 
          currency: z.enum(["credits", "sluts"]).default("credits"),
          message: z.string().optional() 
      }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const success = await db.createTip(
          input.streamId, 
          input.modelId, 
          ctx.user.id, 
          ctx.user.name || "Anonymous", 
          input.amount, 
            input.currency,
          input.message
        );
        if (!success) {
          throw new Error("Insufficient credits or tip failed");
        }
        return { success: true };
      }),
  }),

  // Referral router
  referrals: router({
    getMyCode: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      let code = await db.getReferralCode(ctx.user.id);
      if (!code) {
        const newCode = await db.generateReferralCode(ctx.user.id);
        code = await db.getReferralCode(ctx.user.id);
      }
      return code;
    }),
    trackReferral: publicProcedure
      .input(z.object({ referralCode: z.string(), userId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await import("./db");
        const success = await db.trackReferral(input.referralCode, input.userId);
        return { success };
      }),
    getMyReferrals: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      return await db.getUserReferrals(ctx.user.id);
    }),
    getTopReferrers: publicProcedure.query(async () => {
      const db = await import("./db");
      return await db.getTopReferrers(10);
    }),
    getMyStats: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      return await db.getReferralStats(ctx.user.id);
    }),
  }),

  // Casino router
  casino: router({
    getStats: publicProcedure.query(async () => {
      const db = await import("./db");
      return await db.getCasinoStats();
    }),
    playCoinFlip: protectedProcedure
      .input(z.object({ betAmount: z.number(), choice: z.enum(["heads", "tails"]) }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const casino = await import("./casino");
        
        // Check balance
        const credits = await db.getUserCredits(ctx.user.id);
        if (!credits || credits.balance < input.betAmount) {
          throw new Error("Insufficient credits");
        }
        
        // Spend credits
        await db.spendCredits(ctx.user.id, input.betAmount);
        
        // Get current house edge
        const stats = await db.getCasinoStats();
        const houseEdge = stats?.currentEdge || 75;
        
        // Play game
        const result = casino.playCoinFlip(ctx.user.id, input.betAmount, input.choice, houseEdge);
        
        // Record bet
        await db.recordCasinoBet({
          userId: ctx.user.id,
          gameType: "coinflip",
          betAmount: input.betAmount,
          multiplier: result.multiplier,
          result: result.result,
          payout: result.payout,
          houseEdge,
          provablyFairHash: result.provablyFairHash,
          gameData: JSON.stringify(result.gameData),
        });
        
        // Add winnings
        if (result.payout > 0) {
          await db.addCredits(ctx.user.id, result.payout);
          await db.addXP(ctx.user.id, Math.floor(result.payout / 10));
        }
        
        // Update stats and rebalance
        await db.updateCasinoStats(input.betAmount, result.payout);
        const newStats = await db.getCasinoStats();
        if (newStats) {
          const newEdge = casino.calculateDynamicEdge(
            newStats.totalWagered,
            newStats.totalPaidOut,
            newStats.currentEdge
          );
          if (newEdge !== newStats.currentEdge) {
            await db.updateCasinoStats(0, 0, newEdge);
          }
        }
        
        return result;
      }),
    playDice: protectedProcedure
      .input(z.object({ betAmount: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const casino = await import("./casino");
        
        const credits = await db.getUserCredits(ctx.user.id);
        if (!credits || credits.balance < input.betAmount) {
          throw new Error("Insufficient credits");
        }
        
        await db.spendCredits(ctx.user.id, input.betAmount);
        
        const stats = await db.getCasinoStats();
        const houseEdge = stats?.currentEdge || 75;
        
        const result = casino.playDice(ctx.user.id, input.betAmount, houseEdge);
        
        await db.recordCasinoBet({
          userId: ctx.user.id,
          gameType: "dice",
          betAmount: input.betAmount,
          multiplier: result.multiplier,
          result: result.result,
          payout: result.payout,
          houseEdge,
          provablyFairHash: result.provablyFairHash,
          gameData: JSON.stringify(result.gameData),
        });
        
        if (result.payout > 0) {
          await db.addCredits(ctx.user.id, result.payout);
          await db.addXP(ctx.user.id, Math.floor(result.payout / 10));
        }
        
        await db.updateCasinoStats(input.betAmount, result.payout);
        
        return result;
      }),
    playSlots: protectedProcedure
      .input(z.object({ betAmount: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await import("./db");
        const casino = await import("./casino");
        
        const credits = await db.getUserCredits(ctx.user.id);
        if (!credits || credits.balance < input.betAmount) {
          throw new Error("Insufficient credits");
        }
        
        await db.spendCredits(ctx.user.id, input.betAmount);
        
        const stats = await db.getCasinoStats();
        const houseEdge = stats?.currentEdge || 75;
        
        const result = casino.playSlots(ctx.user.id, input.betAmount, houseEdge);
        
        await db.recordCasinoBet({
          userId: ctx.user.id,
          gameType: "slots",
          betAmount: input.betAmount,
          multiplier: result.multiplier,
          result: result.result,
          payout: result.payout,
          houseEdge,
          provablyFairHash: result.provablyFairHash,
          gameData: JSON.stringify(result.gameData),
        });
        
        if (result.payout > 0) {
          await db.addCredits(ctx.user.id, result.payout);
          await db.addXP(ctx.user.id, Math.floor(result.payout / 10));
        }
        
        await db.updateCasinoStats(input.betAmount, result.payout);
        
        return result;
      }),
    getBetHistory: protectedProcedure.query(async ({ ctx }) => {
      const db = await import("./db");
      return await db.getCasinoBetHistory(ctx.user.id, 20);
    }),
    getLeaderboard: publicProcedure.query(async () => {
      const db = await import("./db");
      return await db.getCasinoLeaderboard(10);
    }),
  }),

  // Admin router
  admin: router({
    cloneToken: protectedProcedure
      .input(z.object({ contractAddress: z.string() }))
      .mutation(async ({ ctx, input }) => {
        // Check admin role
        if (ctx.user.role !== 'admin') {
          throw new Error('Admin access required');
        }

        const { cloneTokenToModel } = await import('./pumpfun-clone');
        const { getDb } = await import('./db');
        const { models } = await import('../drizzle/schema');

        // Fetch token metadata and create model
        const modelData = await cloneTokenToModel(input.contractAddress);

        // Insert into database
        const db = await getDb();
        if (!db) throw new Error('Database not available');

        await db.insert(models).values({
          name: modelData.name,
          displayName: modelData.name,
          slug: modelData.slug,
          bio: modelData.bio,
          profileImage: modelData.profileImage,
          coverImage: modelData.coverImage,
          instagramHandle: modelData.instagramHandle,
          tiktokHandle: modelData.tiktokHandle,
          chaturbateHandle: modelData.chaturbateHandle,
          onlyfansHandle: modelData.onlyfansHandle,
          fanslyHandle: modelData.fanslyHandle,
          tokenContract: modelData.tokenContract,
          tokenSymbol: modelData.tokenSymbol,
          tokenPrice: modelData.tokenPrice || 0,
          tokenHolders: modelData.tokenHolders || 0,
          tokenSupply: modelData.tokenSupply || 0,
        });

        return modelData;
      }),
  }),

  // Leaderboard router
  leaderboard: router({
    getXPLeaderboard: publicProcedure.query(async () => {
      const { getDb } = await import('./db');
      const { userXP, users } = await import('../drizzle/schema');
      const { desc, eq } = await import('drizzle-orm');

      const db = await getDb();
      if (!db) return [];

      const results = await db
        .select({
          userId: users.id,
          userName: users.name,
          totalXP: userXP.totalXP,
          level: userXP.level,
        })
        .from(userXP)
        .innerJoin(users, eq(users.id, userXP.userId))
        .orderBy(desc(userXP.totalXP))
        .limit(10);

      return results.map((r, index) => ({
        userId: r.userId,
        userName: r.userName || 'Anonymous',
        rank: index + 1,
        value: r.totalXP,
      }));
    }),

    getReferralLeaderboard: publicProcedure.query(async () => {
      const { getDb } = await import('./db');
      const { referralCodes, users } = await import('../drizzle/schema');
      const { desc, eq } = await import('drizzle-orm');

      const db = await getDb();
      if (!db) return [];

      const results = await db
        .select({
          userId: users.id,
          userName: users.name,
          totalReferrals: referralCodes.totalReferrals,
          totalRewards: referralCodes.totalRewards,
        })
        .from(referralCodes)
        .innerJoin(users, eq(users.id, referralCodes.userId))
        .orderBy(desc(referralCodes.totalReferrals))
        .limit(10);

      return results.map((r, index) => ({
        userId: r.userId,
        userName: r.userName || 'Anonymous',
        rank: index + 1,
        value: r.totalReferrals,
      }));
    }),

    getNFTLeaderboard: publicProcedure.query(async () => {
      const { getDb } = await import('./db');
      const { userNfts, users, nftLootBoxes } = await import('../drizzle/schema');
      const { desc, sql, eq } = await import('drizzle-orm');

      const db = await getDb();
      if (!db) return [];

      // Calculate NFT collection value based on rarity
      const rarityValues: Record<string, number> = {
        common: 10,
        rare: 50,
        epic: 200,
        legendary: 1000,
      };

      const results = await db
        .select({
          userId: users.id,
          userName: users.name,
          nftCount: sql<number>`COUNT(${userNfts.id})`,
        })
        .from(userNfts)
        .innerJoin(users, eq(users.id, userNfts.userId))
        .groupBy(users.id, users.name)
        .orderBy(desc(sql<number>`COUNT(${userNfts.id})`))
        .limit(10);

      return results.map((r, index) => ({
        userId: r.userId,
        userName: r.userName || 'Anonymous',
        rank: index + 1,
        value: r.nftCount,
      }));
    }),
  }),

  // Daily rewards router
  rewards: router({
    checkDaily: protectedProcedure.query(async ({ ctx }) => {
      const { checkDailyReward } = await import('./daily-rewards');
      return await checkDailyReward(ctx.user.id);
    }),

    claimDaily: protectedProcedure.mutation(async ({ ctx }) => {
      const { claimDailyReward } = await import('./daily-rewards');
      return await claimDailyReward(ctx.user.id);
    }),

    getFragments: protectedProcedure.query(async ({ ctx }) => {
      const { getLootBoxFragments } = await import('./daily-rewards');
      return await getLootBoxFragments(ctx.user.id);
    }),

    getXPBoost: protectedProcedure.query(async ({ ctx }) => {
      const { getXPBoostStatus } = await import('./daily-rewards');
      return await getXPBoostStatus(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
