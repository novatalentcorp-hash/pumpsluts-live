import { drizzle } from "drizzle-orm/mysql2";
import { models } from "./drizzle/schema.ts";
import fs from "fs";

const db = drizzle(process.env.DATABASE_URL);
const modelData = JSON.parse(fs.readFileSync("./model_database.json", "utf8"));

for (const model of modelData.models) {
  await db.update(models)
    .set({
      instagramHandle: model.instagram || null,
      tiktokHandle: model.tiktok || null,
      baseUnlockPrice: 50,
      currentUnlockPrice: 50,
      priceMultiplier: 110
    })
    .where(eq(models.slug, model.slug));
  console.log(`Updated ${model.name} with handles`);
}

console.log("All models updated with social handles!");
