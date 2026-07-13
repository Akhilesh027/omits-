import fs from "fs";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import { CategoryModel } from "../modules/categories/category.model.js";
import { logger } from "../config/logger.js";
import { Category } from "../modules/categories/category.types.js";

async function seedCategories() {
  try {
    logger.info("Starting category seed script...");

    // Resolve JSON path
    const jsonPath = new URL("./data/categories.seed.json", import.meta.url);
    const rawData = fs.readFileSync(jsonPath, "utf-8");
    const categorySeedData = JSON.parse(rawData) as Category[];

    await connectDatabase();

    const operations = categorySeedData.map((category) => ({
      updateOne: {
        filter: { slug: category.slug },
        update: { $set: category },
        upsert: true,
      },
    }));

    const result = await CategoryModel.bulkWrite(operations);

    logger.info(
      `Seed successful! Match count: ${result.matchedCount}, Upsert count: ${result.upsertedCount}, Modified count: ${result.modifiedCount}`
    );
  } catch (error) {
    logger.error("Category seed script execution failed:", error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
    logger.info("Database disconnected successfully.");
  }
}

seedCategories();
