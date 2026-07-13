import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { UserModel } from "../modules/users/user.model.js";
import { AppError } from "../shared/errors/AppError.js";
import { logger } from "../config/logger.js";

export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    // If dev admin bypass is active, inject a mock admin user context
    if (env.ENABLE_DEV_ADMIN_BYPASS && env.NODE_ENV !== "production") {
      req.user = {
        id: "000000000000000000000001",
        role: "admin",
        roles: ["admin"],
        phone: "9999999999",
        email: "devadmin@localkart.com"
      };
      return next();
    }
    return next(new AppError(401, "UNAUTHORIZED", "Authentication token is missing"));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; role: "user" | "seller" | "admin" };
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return next(new AppError(404, "USER_NOT_FOUND", "User account not found"));
    }

    if (!user.isActive) {
      return next(new AppError(403, "ACCOUNT_DEACTIVATED", "Your account has been deactivated"));
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
      roles: [user.role],
      phone: user.phone,
      email: user.email
    };

    next();
  } catch (error: any) {
    if (env.ENABLE_DEV_ADMIN_BYPASS && env.NODE_ENV !== "production") {
      logger.warn("JWT verification failed, falling back to DEV admin bypass context", error.message);
      req.user = {
        id: "000000000000000000000001",
        role: "admin",
        roles: ["admin"],
        phone: "9999999999",
        email: "devadmin@localkart.com"
      };
      return next();
    }

    if (error.name === "TokenExpiredError") {
      return next(new AppError(401, "TOKEN_EXPIRED", "Authentication token has expired"));
    }
    next(new AppError(401, "INVALID_TOKEN", "Invalid authentication token"));
  }
};

export const requireRole = (allowedRoles: Array<"user" | "seller" | "admin">) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, "FORBIDDEN", "You do not have permission to access this resource"));
    }

    next();
  };
};
