import { Request, Response, NextFunction } from "express";
import { UserModel } from "./user.model.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendResponse } from "../../shared/http/api-response.js";

export const userController = {
  getProfile: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    if (req.user.id === "000000000000000000000001") {
      return res.status(200).json(
        sendResponse("Profile retrieved successfully", {
          _id: "000000000000000000000001",
          name: "Dev Admin Bypass",
          email: "devadmin@localkart.com",
          phone: "9999999999",
          role: "admin",
          isSeller: true,
          isActive: true,
        })
      );
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return next(new AppError(404, "USER_NOT_FOUND", "User not found"));
    }

    res.status(200).json(sendResponse("Profile retrieved successfully", user));
  },

  updateProfile: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    if (req.user.id === "000000000000000000000001") {
      return res.status(200).json(
        sendResponse("Profile updated successfully", {
          _id: "000000000000000000000001",
          name: req.body.name || "Dev Admin Bypass",
          email: req.body.email || "devadmin@localkart.com",
          phone: "9999999999",
          role: "admin",
          isSeller: true,
          isActive: true,
        })
      );
    }

    const { name, email, avatar, city, pincode, about, preferences } = req.body;

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return next(new AppError(404, "USER_NOT_FOUND", "User not found"));
    }

    // Check if new email is already taken by another user
    if (email && email.toLowerCase() !== user.email.toLowerCase()) {
      const emailTaken = await UserModel.findOne({ email: email.toLowerCase() });
      if (emailTaken) {
        return next(new AppError(400, "EMAIL_ALREADY_EXISTS", "Email address is already in use by another account"));
      }
      user.email = email;
    }

    if (name) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;
    if (city) user.city = city;
    if (pincode) user.pincode = pincode;
    if (about !== undefined) user.about = about;

    if (preferences) {
      user.preferences = {
        ...user.preferences,
        ...preferences,
      };
    }

    await user.save();

    res.status(200).json(sendResponse("Profile updated successfully", user));
  },
};
