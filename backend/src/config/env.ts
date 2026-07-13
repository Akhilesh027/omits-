import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ override: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  API_PREFIX: z.string().default("/api/v1"),
  MONGODB_URI: z.string(),
  FRONTEND_ORIGIN: z.string().url(),
  ADMIN_ORIGIN: z.string().url(),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000), // 15 mins
  RATE_LIMIT_MAX: z.coerce.number().default(200),
  ENABLE_DEV_ADMIN_BYPASS: z
    .string()
    .transform((val) => val.toLowerCase() === "true")
    .default("false"),
  JWT_SECRET: z.string().default("localkart_jwt_access_secret_key_1234!"),
  JWT_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_SECRET: z.string().default("localkart_jwt_refresh_secret_key_5678!"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Environment configuration validation failed:", parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;

// Fail fast in production if bypass is active
if (env.NODE_ENV === "production" && env.ENABLE_DEV_ADMIN_BYPASS) {
  throw new Error("Development admin bypass cannot be enabled in production");
}
