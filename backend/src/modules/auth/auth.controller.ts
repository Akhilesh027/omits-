import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { UserModel } from "../users/user.model.js";
import { OtpModel } from "./otp.model.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendResponse } from "../../shared/http/api-response.js";
import { logger } from "../../config/logger.js";

const generateAccessToken = (userId: string, role: string) => {
  return jwt.sign({ id: userId, role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
};

const generateRefreshToken = (userId: string, role: string) => {
  return jwt.sign({ id: userId, role }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN });
};

export const authController = {
  register: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { name, email, phone, password } = req.body;

    // Check duplicate email or phone
    const existingUser = await UserModel.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      if (existingUser.phone === phone) {
        return next(new AppError(400, "PHONE_ALREADY_EXISTS", "Mobile number is already registered"));
      }
      return next(new AppError(400, "EMAIL_ALREADY_EXISTS", "Email address is already registered"));
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await UserModel.create({
      name,
      email,
      phone,
      passwordHash,
      role: "user",
      isSeller: false,
      isActive: true,
    });

    // Generate Verification OTP (default: 123456 in dev mode)
    let otp = "123456";
    if (env.NODE_ENV === "production") {
      otp = Math.floor(100000 + Math.random() * 900000).toString();
    }

    // TTL index will delete this OTP record in 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await OtpModel.create({ phone, otp, expiresAt });

    logger.info(`Verification OTP code for ${phone} is ${otp}`);

    res.status(201).json(
      sendResponse("Registration successful. Verification OTP sent.", {
        phone: user.phone,
        email: user.email,
        name: user.name,
      })
    );
  },

  login: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { phone, password } = req.body;

    const user = await UserModel.findOne({ phone });
    if (!user) {
      return next(new AppError(400, "INVALID_CREDENTIALS", "Invalid mobile number or password"));
    }

    if (!user.isActive) {
      return next(new AppError(403, "ACCOUNT_DEACTIVATED", "Your account has been deactivated"));
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return next(new AppError(400, "INVALID_CREDENTIALS", "Invalid mobile number or password"));
    }

    // Generate Login Verification OTP
    let otp = "123456";
    if (env.NODE_ENV === "production") {
      otp = Math.floor(100000 + Math.random() * 900000).toString();
    }

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await OtpModel.create({ phone, otp, expiresAt });

    logger.info(`Login verification OTP code for ${phone} is ${otp}`);

    res.status(200).json(
      sendResponse("Password verified. Verification OTP sent.", {
        phone: user.phone,
      })
    );
  },

  verifyOtp: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { phone, otp } = req.body;

    // Find latest active OTP for this phone
    const otpRecord = await OtpModel.findOne({ phone, verified: false }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return next(new AppError(400, "OTP_NOT_FOUND", "No verification request found or OTP expired"));
    }

    // Rate limiting attempts check
    if (otpRecord.attempts >= 3) {
      return next(new AppError(429, "TOO_MANY_ATTEMPTS", "Maximum verification attempts exceeded. Please request a new OTP"));
    }

    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      return next(new AppError(400, "INVALID_OTP", "Invalid verification code"));
    }

    // Success verification
    otpRecord.verified = true;
    await otpRecord.save();

    // Load user details
    const user = await UserModel.findOne({ phone });
    if (!user) {
      return next(new AppError(404, "USER_NOT_FOUND", "User not found"));
    }

    // Mark phone as verified in user record if not done
    if (!user.kyc.phoneVerified) {
      user.kyc.phoneVerified = true;
      await user.save();
    }

    // Generate tokens
    const accessToken = generateAccessToken(user._id.toString(), user.role);
    const refreshToken = generateRefreshToken(user._id.toString(), user.role);

    // Set Refresh Token in Cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json(
      sendResponse("Verification successful", {
        accessToken,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isSeller: user.isSeller,
          avatar: user.avatar,
          city: user.city,
          pincode: user.pincode,
        },
      })
    );
  },

  refresh: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return next(new AppError(401, "REFRESH_TOKEN_MISSING", "Refresh token missing"));
    }

    try {
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { id: string; role: string };
      const user = await UserModel.findById(decoded.id);

      if (!user || !user.isActive) {
        return next(new AppError(401, "UNAUTHORIZED", "Session expired or user deactivated"));
      }

      const accessToken = generateAccessToken(user._id.toString(), user.role);

      res.status(200).json(
        sendResponse("Access token refreshed", {
          accessToken,
        })
      );
    } catch (error) {
      return next(new AppError(401, "INVALID_REFRESH_TOKEN", "Invalid or expired session refresh token"));
    }
  },

  logout: async (req: Request, res: Response): Promise<void> => {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
    });

    res.status(200).json(sendResponse("Logged out successfully", null));
  },

  me: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    // Bypass check: if mock dev admin ID is used, don't fetch from DB
    if (req.user.id === "000000000000000000000001") {
      return res.status(200).json(
        sendResponse("Current user retrieved", {
          id: "000000000000000000000001",
          name: "Dev Admin Bypass",
          email: "devadmin@localkart.com",
          phone: "9999999999",
          role: "admin",
          isSeller: true,
          avatar: "",
          city: "Hyderabad",
          pincode: "500039",
        })
      );
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return next(new AppError(404, "USER_NOT_FOUND", "User not found"));
    }

    res.status(200).json(
      sendResponse("Current user retrieved", {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isSeller: user.isSeller,
        avatar: user.avatar,
        city: user.city,
        pincode: user.pincode,
        about: user.about,
        kyc: user.kyc,
        preferences: user.preferences,
      })
    );
  },
};
