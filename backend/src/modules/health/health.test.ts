import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app.js";

let mongoServer: MongoMemoryServer;

describe("Health Check Endpoints", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe("GET /api/v1/health", () => {
    it("should return 200 and success status up", async () => {
      const response = await request(app).get("/api/v1/health");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: "Application is healthy",
        data: expect.objectContaining({
          service: "localkart-api",
          status: "up",
        }),
      });
    });
  });

  describe("GET /api/v1/health/database", () => {
    it("should return 200 when connection is connected", async () => {
      const response = await request(app).get("/api/v1/health/database");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        success: true,
        message: "Database connection is healthy",
        data: {
          database: "connected",
          readyState: 1,
        },
      });
    });

    it("should return 503 when database is disconnected", async () => {
      // Temporarily disconnect mongoose
      await mongoose.disconnect();

      const response = await request(app).get("/api/v1/health/database");

      expect(response.status).toBe(503);
      expect(response.body).toEqual({
        success: false,
        message: "Database service is unavailable",
        code: "DATABASE_UNAVAILABLE",
        data: {
          database: "disconnected",
          readyState: 0,
        },
      });

      // Reconnect for cleanup or other tests
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
    });
  });
});
