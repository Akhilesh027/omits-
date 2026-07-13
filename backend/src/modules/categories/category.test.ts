import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app.js";
import { CategoryModel } from "./category.model.js";
import { env } from "../../config/env.js";

let mongoServer: MongoMemoryServer;

describe("Category Module Integration Tests", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await CategoryModel.deleteMany({});
  });

  const sampleCategories = [
    {
      name: "Bikes",
      slug: "bikes",
      iconKey: "bikes",
      listingType: "classified" as const,
      displayOrder: 2,
      isActive: true,
      subcategories: [{ name: "Scooters", slug: "scooters", displayOrder: 1, isActive: true }],
      attributes: [],
      filters: [],
    },
    {
      name: "Cars",
      slug: "cars",
      iconKey: "cars",
      listingType: "classified" as const,
      displayOrder: 1,
      isActive: true,
      subcategories: [{ name: "SUV", slug: "suv", displayOrder: 1, isActive: true }],
      attributes: [],
      filters: [],
    },
    {
      name: "Inactive Category",
      slug: "inactive-cat",
      iconKey: "inactive",
      listingType: "classified" as const,
      displayOrder: 3,
      isActive: false,
      subcategories: [],
      attributes: [],
      filters: [],
    },
  ];

  describe("Seeding and Model Validation", () => {
    it("should write categories successfully and verify bulk upsert is idempotent", async () => {
      // Mock seed operation
      const operations1 = sampleCategories.map((c) => ({
        updateOne: {
          filter: { slug: c.slug },
          update: { $set: c },
          upsert: true,
        },
      }));

      const res1 = await CategoryModel.bulkWrite(operations1);
      expect(res1.upsertedCount).toBe(3);

      const count1 = await CategoryModel.countDocuments();
      expect(count1).toBe(3);

      // Re-run
      const res2 = await CategoryModel.bulkWrite(operations1);
      expect(res2.upsertedCount).toBe(0); // 0 upserted since they exist

      const count2 = await CategoryModel.countDocuments();
      expect(count2).toBe(3); // total remains 3
    });

    it("should reject creation of category with duplicate slug", async () => {
      await CategoryModel.create(sampleCategories[0]);
      
      await expect(
        CategoryModel.create({
          ...sampleCategories[1],
          slug: sampleCategories[0].slug, // Duplicate slug
        })
      ).rejects.toThrow();
    });
  });

  describe("GET /api/v1/categories (Public API)", () => {
    beforeEach(async () => {
      await CategoryModel.create(sampleCategories);
    });

    it("should return only active categories sorted by displayOrder", async () => {
      const res = await request(app).get("/api/v1/categories");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2); // Only Cars and Bikes (Inactive Category is ignored)
      
      // Order checking (Cars has displayOrder: 1, Bikes has displayOrder: 2)
      expect(res.body.data[0].slug).toBe("cars");
      expect(res.body.data[1].slug).toBe("bikes");

      // Verify subcategories are nested
      expect(res.body.data[0].subcategories).toHaveLength(1);
      expect(res.body.data[0].subcategories[0].slug).toBe("suv");
    });
  });

  describe("GET /api/v1/categories/:slug", () => {
    beforeEach(async () => {
      await CategoryModel.create(sampleCategories);
    });

    it("should return category details when requesting active category slug", async () => {
      const res = await request(app).get("/api/v1/categories/cars");

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe("cars");
      expect(res.body.data.name).toBe("Cars");
    });

    it("should return 404 when slug belongs to inactive category", async () => {
      const res = await request(app).get("/api/v1/categories/inactive-cat");

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("CATEGORY_NOT_FOUND");
    });

    it("should return 404 when requesting unknown category slug", async () => {
      const res = await request(app).get("/api/v1/categories/unknown-slug");

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("CATEGORY_NOT_FOUND");
    });
  });

  describe("Admin APIs (POST, PATCH)", () => {
    beforeEach(async () => {
      await CategoryModel.create(sampleCategories);
    });

    it("should block mutations if dev bypass is false and unauthorized", async () => {
      // Toggle environment flag off for security verification
      env.ENABLE_DEV_ADMIN_BYPASS = false;

      const resCreate = await request(app)
        .post("/api/v1/admin/categories")
        .send({
          name: "Furniture",
          slug: "furniture",
          iconKey: "furniture",
        });

      expect(resCreate.status).toBe(401);
      expect(resCreate.body.success).toBe(false);
      expect(resCreate.body.code).toBe("UNAUTHORIZED");
    });

    it("should allow mutations if dev bypass is enabled", async () => {
      env.ENABLE_DEV_ADMIN_BYPASS = true;

      const newCategory = {
        name: "Furniture",
        slug: "furniture",
        iconKey: "furniture",
        listingType: "classified",
        displayOrder: 4,
        isActive: true,
        subcategories: [],
        attributes: [],
        filters: [],
      };

      const res = await request(app)
        .post("/api/v1/admin/categories")
        .send(newCategory);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.slug).toBe("furniture");

      // Verify validation check fails on malformed body
      const resMalformed = await request(app)
        .post("/api/v1/admin/categories")
        .send({ name: "" }); // Missing required slug & iconKey, empty name

      expect(resMalformed.status).toBe(400);
      expect(resMalformed.body.success).toBe(false);
      expect(resMalformed.body.code).toBe("VALIDATION_ERROR");
    });
  });
});
