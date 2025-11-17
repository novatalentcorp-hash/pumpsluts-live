import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import * as schema from "./drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const updates = [
  {
    slug: "ava-owens",
    profileImage: "/models/avaowensxo/2025-09-26_21-14-52_UTC_profile_pic.jpg",
    coverImage: "/models/avaowensxo/2025-11-14_14-50-33_UTC_1.jpg"
  },
  {
    slug: "summer-clarke",
    profileImage: "/models/xosummer07/2025-09-28_22-44-35_UTC_profile_pic.jpg",
    coverImage: "/models/xosummer07/2025-11-13_22-18-40_UTC_1.jpg"
  },
  {
    slug: "chloe-rose",
    profileImage: "/models/chloe.roseee3/2025-09-29_05-14-22_UTC_profile_pic.jpg",
    coverImage: "/models/chloe.roseee3/2025-11-15_02-23-59_UTC_1.jpg"
  }
];

console.log("📸 Updating model images...");

for (const update of updates) {
  await db.update(schema.models)
    .set({
      profileImage: update.profileImage,
      coverImage: update.coverImage
    })
    .where(eq(schema.models.slug, update.slug));
  console.log(`✅ Updated images for: ${update.slug}`);
}

console.log("✨ Image update complete!");
