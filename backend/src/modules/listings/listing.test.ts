import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app.js";
import { UserModel } from "../users/user.model.js";
import { ListingModel } from "./listing.model.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";

let mongoServer: MongoMemoryServer;
let userToken: string;
let buyerToken: string;
let userId: string;
let buyerId: string;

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
  await UserModel.deleteMany({});
  await ListingModel.deleteMany({});

  // Seed standard buyer
  const buyer = await UserModel.create({
    name: "John Buyer",
    email: "buyer@example.com",
    phone: "9876543210",
    passwordHash: "hashed",
    role: "user",
    isSeller: false,
    isActive: true,
  });
  buyerId = buyer._id.toString();
  buyerToken = jwt.sign({ id: buyerId, role: "user" }, env.JWT_SECRET);

  // Seed upgraded seller
  const seller = await UserModel.create({
    name: "Jane Seller",
    email: "seller@example.com",
    phone: "9999999999",
    passwordHash: "hashed",
    role: "seller",
    isSeller: true,
    isActive: true,
  });
  userId = seller._id.toString();
  userToken = jwt.sign({ id: userId, role: "seller" }, env.JWT_SECRET);
});

describe("Listings API Integration Tests", () => {
  const mockListing = {
    title: "iPhone 15 Pro",
    description: "Mint condition iPhone 15 Pro, 256GB space gray.",
    price: 85000,
    negotiable: true,
    category: "electronics",
    subcategory: "mobiles",
    condition: "like new",
    brand: "Apple",
    modelName: "iPhone 15 Pro",
    images: ["http://example.com/iphone.jpg"],
    city: "Hyderabad",
    area: "Madhapur",
    pincode: "500081",
    contactPreference: "chat_call",
  };

  describe("POST /api/v1/listings", () => {
    it("should successfully create listing and upgrade buyer to seller automatically", async () => {
      const res = await request(app)
        .post("/api/v1/listings")
        .set("Authorization", `Bearer ${buyerToken}`)
        .send(mockListing);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.listing.title).toBe(mockListing.title);
      expect(res.body.data.isSellerUpgraded).toBe(true);

      const dbUser = await UserModel.findById(buyerId);
      expect(dbUser?.isSeller).toBe(true);
      expect(dbUser?.role).toBe("seller");
    });

    it("should create listing without upgrading if already a seller", async () => {
      const res = await request(app)
        .post("/api/v1/listings")
        .set("Authorization", `Bearer ${userToken}`)
        .send(mockListing);

      expect(res.status).toBe(201);
      expect(res.body.data.isSellerUpgraded).toBe(false);
    });

    it("should return validation error for bad pincode format", async () => {
      const res = await request(app)
        .post("/api/v1/listings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ ...mockListing, pincode: "5000" });

      expect(res.status).toBe(400);
      expect(res.body.code).toBe("VALIDATION_ERROR");
    });
  });

  describe("GET /api/v1/listings", () => {
    beforeEach(async () => {
      // Seed 2 listings
      await ListingModel.create({
        ...mockListing,
        sellerId: new mongoose.Types.ObjectId(userId),
      });

      await ListingModel.create({
        ...mockListing,
        title: "Samsung S24 Ultra",
        price: 95000,
        condition: "new",
        city: "Bangalore",
        sellerId: new mongoose.Types.ObjectId(userId),
      });
    });

    it("should fetch active live listings", async () => {
      const res = await request(app).get("/api/v1/listings");

      expect(res.status).toBe(200);
      expect(res.body.data.listings.length).toBe(2);
    });

    it("should filter listings by city", async () => {
      const res = await request(app).get("/api/v1/listings?city=Bangalore");

      expect(res.status).toBe(200);
      expect(res.body.data.listings.length).toBe(1);
      expect(res.body.data.listings[0].title).toBe("Samsung S24 Ultra");
    });

    it("should filter by price range", async () => {
      const res = await request(app).get("/api/v1/listings?minPrice=90000");

      expect(res.status).toBe(200);
      expect(res.body.data.listings.length).toBe(1);
      expect(res.body.data.listings[0].title).toBe("Samsung S24 Ultra");
    });
  });

  describe("GET /api/v1/listings/:id", () => {
    it("should retrieve listing details and increment views atomically", async () => {
      const doc = await ListingModel.create({
        ...mockListing,
        sellerId: new mongoose.Types.ObjectId(userId),
      });

      const res = await request(app).get(`/api/v1/listings/${doc._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe(mockListing.title);
      expect(res.body.data.views).toBe(1);

      // fetch again
      const res2 = await request(app).get(`/api/v1/listings/${doc._id}`);
      expect(res2.body.data.views).toBe(2);
    });
  });

  describe("DELETE /api/v1/listings/:id", () => {
    it("should soft delete listing and deny deletion if not owner", async () => {
      const doc = await ListingModel.create({
        ...mockListing,
        sellerId: new mongoose.Types.ObjectId(userId),
      });

      // Try deleting using buyer's token
      const res1 = await request(app)
        .delete(`/api/v1/listings/${doc._id}`)
        .set("Authorization", `Bearer ${buyerToken}`);

      expect(res1.status).toBe(403);

      // Delete using owner token
      const res2 = await request(app)
        .delete(`/api/v1/listings/${doc._id}`)
        .set("Authorization", `Bearer ${userToken}`);

      expect(res2.status).toBe(200);

      const dbDoc = await ListingModel.findById(doc._id);
      expect(dbDoc?.status).toBe("deleted");
    });
  });
});
