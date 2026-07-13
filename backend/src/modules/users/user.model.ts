import { Schema, model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  avatar: string;
  city: string;
  pincode: string;
  about: string;
  role: "user" | "seller" | "admin";
  isSeller: boolean;
  isActive: boolean;
  kyc: {
    phoneVerified: boolean;
    emailVerified: boolean;
    aadhaarStatus: "not_submitted" | "pending" | "verified" | "rejected";
    panStatus: "not_submitted" | "pending" | "verified" | "rejected";
    gstNumber: string;
    gstStatus: "not_submitted" | "pending" | "verified" | "rejected";
  };
  preferences: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    showPhonePublicly: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: "" },
  city: { type: String, default: "Hyderabad" },
  pincode: { type: String, default: "500039" },
  about: { type: String, default: "" },
  role: { type: String, enum: ["user", "seller", "admin"], default: "user" },
  isSeller: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  kyc: {
    phoneVerified: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    aadhaarStatus: { type: String, enum: ["not_submitted", "pending", "verified", "rejected"], default: "not_submitted" },
    panStatus: { type: String, enum: ["not_submitted", "pending", "verified", "rejected"], default: "not_submitted" },
    gstNumber: { type: String, default: "" },
    gstStatus: { type: String, enum: ["not_submitted", "pending", "verified", "rejected"], default: "not_submitted" },
  },
  preferences: {
    emailNotifications: { type: Boolean, default: true },
    smsNotifications: { type: Boolean, default: true },
    showPhonePublicly: { type: Boolean, default: true },
  }
}, { timestamps: true });

export const UserModel = model<IUser>("User", userSchema);
