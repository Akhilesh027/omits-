import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../../app.js";
import { UserModel } from "../users/user.model.js";
import { OtpModel } from "./otp.model.js";
import { env } from "../../config/env.js";

let mongoServer: MongoMemoryServer;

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
  await OtpModel.deleteMany({});
  env.ENABLE_DEV_ADMIN_BYPASS = false;
  env.NODE_ENV = "test";
});

describe("Auth and Profile API Integration Tests", () => {
  const mockUser = {
    name: "John Doe",
    email: "john@example.com",
    phone: "9876543210",
    password: "password123",
  };

  describe("POST /api/v1/auth/register", () => {
    it("should register user successfully and generate OTP in database", async () => {
      const res = await request(app)
        .post("/api/v1/auth/register")
        .send(mockUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.phone).toBe(mockUser.phone);

      const dbUser = await UserModel.findOne({ phone: mockUser.phone });
      expect(dbUser).toBeDefined();
      expect(dbUser?.name).toBe(mockUser.name);
      expect(dbUser?.isSeller).toBe(false);

      const otp = await OtpModel.findOne({ phone: mockUser.phone });
      expect(otp).toBeDefined();
      expect(otp?.otp).toBe("123456"); // defaults to 123456 in non-production
    });

    it("should reject registering same phone or email twice", async () => {
      await request(app).post("/api/v1/auth/register").send(mockUser);

      const res = await request(app)
        .post("/api/v1/auth/register")
        .send({ ...mockUser, email: "another@example.com" });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Mobile number is already registered");
    });
  });

  describe("POST /api/v1/auth/login", () => {
    beforeEach(async () => {
      await request(app).post("/api/v1/auth/register").send(mockUser);
    });

    it("should verify password and generate a new login OTP", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ phone: mockUser.phone, password: mockUser.password });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const otpCount = await OtpModel.countDocuments({ phone: mockUser.phone });
      expect(otpCount).toBe(2); // 1 from register, 1 from login
    });

    it("should reject wrong credentials", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ phone: mockUser.phone, password: "wrongpassword" });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain("Invalid mobile number or password");
    });
  });

  describe("POST /api/v1/auth/verify-otp", () => {
    beforeEach(async () => {
      await request(app).post("/api/v1/auth/register").send(mockUser);
    });

    it("should log in user and set cookie refresh token on successful OTP verification", async () => {
      const res = await request(app)
        .post("/api/v1/auth/verify-otp")
        .send({ phone: mockUser.phone, otp: "123456" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.phone).toBe(mockUser.phone);

      const cookies = res.headers["set-cookie"];
      expect(cookies).toBeDefined();
      expect(cookies[0]).toContain("refreshToken");
    });

    it("should block after 3 failed OTP attempts", async () => {
      // attempt 1
      await request(app).post("/api/v1/auth/verify-otp").send({ phone: mockUser.phone, otp: "000000" });
      // attempt 2
      await request(app).post("/api/v1/auth/verify-otp").send({ phone: mockUser.phone, otp: "000000" });
      // attempt 3
      await request(app).post("/api/v1/auth/verify-otp").send({ phone: mockUser.phone, otp: "000000" });

      const res = await request(app)
        .post("/api/v1/auth/verify-otp")
        .send({ phone: mockUser.phone, otp: "123456" }); // correct OTP, but blocked

      expect(res.status).toBe(429);
      expect(res.body.message).toContain("Maximum verification attempts exceeded");
    });
  });

  describe("User Profile Endpoints", () => {
    let accessToken: string;

    beforeEach(async () => {
      await request(app).post("/api/v1/auth/register").send(mockUser);
      const res = await request(app)
        .post("/api/v1/auth/verify-otp")
        .send({ phone: mockUser.phone, otp: "123456" });
      accessToken = res.body.data.accessToken;
    });

    it("should load user profile with auth token", async () => {
      const res = await request(app)
        .get("/api/v1/users/profile")
        .set("Authorization", `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe(mockUser.name);
    });

    it("should update user profile successfully", async () => {
      const res = await request(app)
        .put("/api/v1/users/profile")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ name: "Jane Doe", city: "Bangalore" });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe("Jane Doe");
      expect(res.body.data.city).toBe("Bangalore");
    });

    it("should allow developer bypass auth when ENABLE_DEV_ADMIN_BYPASS is active", async () => {
      env.ENABLE_DEV_ADMIN_BYPASS = true;
      env.NODE_ENV = "development";

      const res = await request(app)
        .get("/api/v1/users/profile"); // No auth token sent!

      expect(res.status).toBe(200); // successfully bypasses to mock admin
      expect(res.body.data.email).toBe("devadmin@localkart.com");
    });
  });
});
