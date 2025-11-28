# PumpSluts Backend Development Guide for Cursor

## 🚀 Quick Start

The PumpSluts.fun backend is now running and ready for development in Cursor!

**Live Site URL:** https://3000-igf9ichcsgvfhz43znkno-6aef4354.manusvm.computer

**Project Location:** `/home/ubuntu/pumpsluts-live`

## 📋 Project Overview

PumpSluts.fun is a gamified streaming platform combining:
- **Loot box mechanics** (inspired by thepiggybank.co)
- **Progressive content unlocks** for social media discovery
- **Multi-currency payments** (Crypto + Stripe)
- **Live streaming** with real-time donations
- **XP and leaderboard systems**

## 🏗️ Technology Stack

### Backend
- **Runtime:** Node.js 22.13.0
- **Framework:** Express 4.21.2
- **API Layer:** tRPC 11.6.0 (type-safe API)
- **Database ORM:** Drizzle ORM 0.44.6
- **Database:** MySQL/TiDB (configured via DATABASE_URL)
- **Authentication:** Manus OAuth + Passport.js
- **Payments:** Stripe SDK 19.3.1
- **Web3:** Solana, Ethereum (wagmi), ethers.js
- **Real-time:** Socket.io 4.8.1
- **Build Tool:** esbuild 0.25.0

### Frontend
- **Framework:** React 19.2.0 + TypeScript 5.9.3
- **Routing:** Wouter 3.7.1
- **Styling:** Tailwind CSS 4.1.14
- **Animations:** Framer Motion 12.23.22 + GSAP 3.13.0
- **UI Components:** Radix UI + shadcn/ui
- **Build Tool:** Vite 7.1.9

## 📁 Backend Directory Structure

```
server/
├── _core/                    # Core backend infrastructure
│   ├── index.ts             # Main Express server entry point
│   ├── trpc.ts              # tRPC router configuration
│   ├── context.ts           # Request context (user, db, etc.)
│   ├── oauth.ts             # Manus OAuth integration
│   ├── auth-routes.ts       # Authentication routes
│   ├── env.ts               # Environment variable configuration
│   ├── vite.ts              # Vite dev server integration
│   └── ...                  # Other core utilities
├── routers/                 # tRPC API routers (TO BE CREATED)
│   ├── index.ts            # Main router aggregator
│   ├── stripe.ts           # Stripe payment endpoints
│   └── ...                 # Add your routers here
├── db.ts                   # Database connection and queries
├── stripe-webhook.ts       # Stripe webhook handler
└── products.ts             # Credit packages configuration

drizzle/
├── schema.ts               # Database schema definitions
└── migrations/             # Database migration files
```

## 🔧 Environment Configuration

The `.env` file has been created with the following structure:

```env
# Manus OAuth Configuration
VITE_APP_ID=your_app_id_here
OAUTH_SERVER_URL=https://oauth.manus.im
OWNER_OPEN_ID=your_owner_open_id_here

# JWT Secret
JWT_SECRET=your_jwt_secret_here_change_in_production

# Database Configuration
DATABASE_URL=mysql://user:password@localhost:3306/pumpsluts

# Stripe Configuration (optional - add when ready)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
VITE_STRIPE_PUBLISHABLE_KEY=

# Forge API (Manus built-in)
BUILT_IN_FORGE_API_URL=
BUILT_IN_FORGE_API_KEY=

# Environment
NODE_ENV=development
```

### ⚠️ Important: Update These Values

1. **VITE_APP_ID** - Get from Manus OAuth dashboard
2. **OWNER_OPEN_ID** - Your Manus user OpenID
3. **JWT_SECRET** - Generate a secure random string
4. **DATABASE_URL** - Configure your MySQL/TiDB connection
5. **STRIPE_SECRET_KEY** - Add when implementing payments

## 🛠️ Development Commands

```bash
# Install dependencies
pnpm install

# Run development server (with hot reload)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Type checking
pnpm check

# Run tests
pnpm test

# Database migrations
pnpm db:push
```

## 🗄️ Database Schema

The database schema is defined in `drizzle/schema.ts`. Key tables include:

### Core Tables (Existing)
- **users** - User accounts and profiles
- **userCredits** - Credit balance tracking
- **transactions** - Payment and credit transactions
- **referrals** - Referral program tracking

### Tables to Implement

#### Models Table
```typescript
export const models = mysqlTable('models', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  displayName: varchar('display_name', { length: 255 }),
  emoji: varchar('emoji', { length: 10 }),
  profileImage: text('profile_image'),
  coverImage: text('cover_image'),
  bio: text('bio'),
  stats: json('stats').$type<{ followers: number; views: number }>(),
  socialLinks: json('social_links').$type<SocialLinks>(),
  isLive: boolean('is_live').default(false),
  streamUrl: text('stream_url'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});
```

#### LootBoxes Table
```typescript
export const lootBoxes = mysqlTable('loot_boxes', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id),
  boxType: varchar('box_type', { length: 50 }).notNull(),
  rarity: varchar('rarity', { length: 50 }).notNull(), // common, rare, epic, legendary
  contents: json('contents').$type<LootBoxContents>(),
  isOpened: boolean('is_opened').default(false),
  openedAt: timestamp('opened_at'),
  createdAt: timestamp('created_at').defaultNow(),
});
```

#### Unlocks Table
```typescript
export const unlocks = mysqlTable('unlocks', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id),
  modelId: int('model_id').notNull().references(() => models.id),
  unlockType: varchar('unlock_type', { length: 100 }).notNull(),
  creditsCost: int('credits_cost').notNull(),
  unlockedAt: timestamp('unlocked_at').defaultNow(),
});
```

#### Leaderboard Table
```typescript
export const leaderboard = mysqlTable('leaderboard', {
  id: serial('id').primaryKey(),
  userId: int('user_id').notNull().references(() => users.id),
  xp: int('xp').default(0),
  level: int('level').default(1),
  rank: int('rank'),
  weeklyXP: int('weekly_xp').default(0),
  weeklyRank: int('weekly_rank'),
  badges: json('badges').$type<string[]>(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
});
```

## 🔌 tRPC API Development

### Creating New Routers

1. Create a new router file in `server/routers/`:

```typescript
// server/routers/models.ts
import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { models } from '../../drizzle/schema';

export const modelsRouter = router({
  // Public endpoint - list all models
  list: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      isLive: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      let query = db.select().from(models);
      
      if (input.isLive !== undefined) {
        query = query.where(eq(models.isLive, input.isLive));
      }

      const results = await query
        .limit(input.limit)
        .offset(input.offset);

      return results;
    }),

  // Protected endpoint - get model details
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');

      const model = await db
        .select()
        .from(models)
        .where(eq(models.id, input.id))
        .limit(1);

      if (model.length === 0) {
        throw new Error('Model not found');
      }

      return model[0];
    }),
});
```

2. Register the router in `server/routers/index.ts`:

```typescript
import { router } from '../_core/trpc';
import { stripeRouter } from './stripe';
import { modelsRouter } from './models';
// Add more routers here

export const appRouter = router({
  stripe: stripeRouter,
  models: modelsRouter,
  // Add more routers here
});

export type AppRouter = typeof appRouter;
```

### Using tRPC on the Frontend

```typescript
// client/src/lib/trpc.ts
import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '../../../server/routers';

export const trpc = createTRPCReact<AppRouter>();

// In a component:
const { data: models, isLoading } = trpc.models.list.useQuery({
  limit: 20,
  isLive: true,
});
```

## 💳 Payment Integration

### Stripe Setup

The Stripe integration is already configured with conditional initialization to prevent errors when keys are not set.

**Key Files:**
- `server/routers/stripe.ts` - Checkout session creation
- `server/stripe-webhook.ts` - Webhook handler for payment events
- `server/products.ts` - Credit package definitions

**Webhook Endpoint:** `/api/stripe/webhook`

### Crypto Wallet Addresses

Already configured in `ARCHITECTURE.md`:
- **Solana:** `7fsrr5dax7tnJvnqeFfZJL5kgbmqDdzKLMWT2UrWKycf`
- **Ethereum:** `0x5550edf4E8e87211a511722bD3B6bDfaA893129e`
- **Sui:** `0x83f3cf372b081cb314c27ddea8045059ec98b37bf4c8c9188b524e5f0109d3d6`
- **Bitcoin Taproot:** `bc1penk47mqvasa4gq9nkta5xfhde6wcjauc38p525fmnpwaw6kpjsaqhf8sut`
- **Bitcoin Segwit:** `bc1qghvm2cc3ep5pu8rddkge2xzd6szut2ynrjh2h3`

## 🎮 Core Features to Implement

### 1. Loot Box System

**Backend Tasks:**
- [ ] Create loot box purchase endpoint
- [ ] Implement rarity calculation algorithm (60% common, 25% rare, 12% epic, 3% legendary)
- [ ] Create loot box opening endpoint with reward generation
- [ ] Track user loot box inventory
- [ ] Implement reward redemption logic

**Suggested Router:** `server/routers/lootbox.ts`

### 2. Progressive Unlock System

**Backend Tasks:**
- [ ] Create unlock tier definitions
- [ ] Implement credit deduction for unlocks
- [ ] Track user unlocks per model
- [ ] Create endpoint to check unlock status
- [ ] Implement social media link reveal logic

**Suggested Router:** `server/routers/unlocks.ts`

### 3. XP & Engagement System

**Backend Tasks:**
- [ ] Create XP tracking system
- [ ] Implement XP reward triggers (loot box open, unlock, login, etc.)
- [ ] Calculate level from XP
- [ ] Create daily login streak tracking
- [ ] Implement XP multipliers

**Suggested Router:** `server/routers/engagement.ts`

### 4. Leaderboard System

**Backend Tasks:**
- [ ] Create global leaderboard query
- [ ] Implement weekly leaderboard with reset logic
- [ ] Create model-specific leaderboards
- [ ] Implement rank calculation
- [ ] Create badge award system

**Suggested Router:** `server/routers/leaderboard.ts`

### 5. Live Streaming

**Backend Tasks:**
- [ ] Create stream status update endpoint
- [ ] Implement live donation tracking
- [ ] Create Socket.io event handlers for real-time updates
- [ ] Track viewer count and watch time
- [ ] Implement XP rewards for watching

**Suggested Router:** `server/routers/streaming.ts`

## 🔐 Authentication Flow

The project uses **Manus OAuth** for authentication:

1. User clicks "Login" → Redirects to Manus OAuth
2. User authorizes → Callback to `/api/oauth/callback`
3. Session created with JWT cookie
4. Protected routes check `ctx.user` in tRPC context

**Protected Procedure Example:**
```typescript
export const protectedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});
```

## 🧪 Testing

Run tests with:
```bash
pnpm test
```

Create test files in `__tests__/` directories or with `.test.ts` suffix.

## 📦 Adding New Dependencies

```bash
# Add runtime dependency
pnpm add package-name

# Add dev dependency
pnpm add -D package-name
```

## 🚀 Deployment Checklist

Before deploying to production:

- [ ] Set all environment variables in `.env`
- [ ] Configure DATABASE_URL with production database
- [ ] Add Stripe API keys
- [ ] Set secure JWT_SECRET
- [ ] Run database migrations: `pnpm db:push`
- [ ] Build the project: `pnpm build`
- [ ] Test production build: `pnpm start`
- [ ] Configure Stripe webhook endpoint
- [ ] Set up SSL/HTTPS
- [ ] Configure CORS for production domain

## 🔗 Useful Resources

- [tRPC Documentation](https://trpc.io/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Socket.io Documentation](https://socket.io/docs/v4/)
- [Manus OAuth Documentation](https://docs.manus.im)

## 📝 Development Best Practices

1. **Additive Development** - Always add new features, don't remove or replace existing code
2. **Type Safety** - Leverage TypeScript and tRPC for end-to-end type safety
3. **Error Handling** - Always handle errors gracefully in API endpoints
4. **Database Transactions** - Use transactions for multi-step operations
5. **Validation** - Use Zod schemas for input validation
6. **Logging** - Add console.log statements for debugging
7. **Security** - Never expose sensitive data in API responses

## 🎯 Next Steps for Cursor Development

1. **Set up database** - Configure DATABASE_URL and run migrations
2. **Implement schema** - Add missing tables to `drizzle/schema.ts`
3. **Create routers** - Build out the tRPC API routers listed above
4. **Test endpoints** - Use the frontend to test each new endpoint
5. **Add features** - Implement loot boxes, unlocks, XP, and leaderboards
6. **Integrate payments** - Configure Stripe and test payment flow
7. **Add real-time** - Implement Socket.io for live features

---

**Happy coding! The backend is ready for you to build out in Cursor.** 🚀
