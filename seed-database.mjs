import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./drizzle/schema.ts";
import fs from "fs";
import path from "path";

const db = drizzle(process.env.DATABASE_URL);

const modelData = [
  {
    name: "Ava Owens",
    displayName: "avaowensxo",
    slug: "ava-owens",
    emoji: "✨",
    tier: "premium",
    baseUnlockCost: 100,
    bio: "Your favorite girl next door with a wild side 💕",
    socialLinks: JSON.stringify({
      instagram: { url: "https://instagram.com/avaowensxo", tier: 1, unlocked: true },
      snapchat: { url: "https://www.snapchat.com/add/avaowensxo", tier: 2, unlocked: false },
      tiktok: { url: "https://tiktok.com/@avaowensxo", tier: 1, unlocked: true },
      twitter: { url: "http://x.com/Ava_owensss", tier: 2, unlocked: false },
      onlyfans: { url: "locked", tier: 3, unlocked: false }
    })
  },
  {
    name: "Summer Clarke",
    displayName: "xosummer07",
    slug: "summer-clarke",
    emoji: "☀️",
    tier: "premium",
    baseUnlockCost: 150,
    bio: "Living life in the sunshine ☀️ DM for collabs",
    socialLinks: JSON.stringify({
      instagram: { url: "https://instagram.com/xosummer07", tier: 1, unlocked: true },
      tiktok: { url: "https://www.tiktok.com/@summer_clarke0", tier: 1, unlocked: true },
      chaturbate: { url: "locked", tier: 4, unlocked: false },
      onlyfans: { url: "locked", tier: 3, unlocked: false }
    })
  },
  {
    name: "Alexa Jeffries",
    displayName: "alexajeffriesxo",
    slug: "alexa-jeffries",
    emoji: "🌻",
    tier: "standard",
    baseUnlockCost: 75,
    bio: "Fitness enthusiast & content creator 🌻",
    socialLinks: JSON.stringify({
      instagram: { url: "https://www.instagram.com/alexajeffriesxo", tier: 1, unlocked: true }
    })
  },
  {
    name: "Stella Pearl",
    displayName: "stella.pearlxo",
    slug: "stella-pearl",
    emoji: "🫧",
    tier: "premium",
    baseUnlockCost: 200,
    bio: "Luxury lifestyle & exclusive content 🫧",
    socialLinks: JSON.stringify({
      instagram: { url: "https://www.instagram.com/stella.pearlxo", tier: 1, unlocked: true },
      tiktok: { url: "https://www.tiktok.com/@stella_pearlll", tier: 1, unlocked: true },
      snapchat: { url: "https://www.snapchat.com/add/stella_pearll", tier: 2, unlocked: false },
      onlyfans: { url: "http://onlyfans.com/stellapearl2/c2", tier: 3, unlocked: false }
    })
  },
  {
    name: "Chloe Rose",
    displayName: "chloe.rosee3",
    slug: "chloe-rose",
    emoji: "🌶️",
    tier: "standard",
    baseUnlockCost: 50,
    bio: "Spicy content & good vibes 🌶️",
    socialLinks: JSON.stringify({
      instagram: { url: "https://www.instagram.com/chloe.roseee3/", tier: 1, unlocked: true }
    })
  }
];

console.log("🌱 Seeding database with model data...");

for (const model of modelData) {
  await db.insert(schema.models).values(model);
  console.log(`✅ Added model: ${model.name}`);
}

console.log("✨ Database seeding complete!");
