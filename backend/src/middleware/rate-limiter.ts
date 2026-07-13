import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { AppError } from "../shared/errors/AppError.js";

export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) => {
    next(new AppError(429, "RATE_LIMIT_EXCEEDED", "Too many requests, please try again later."));
  },
});
