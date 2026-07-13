import { CorsOptions } from "cors";
import { env } from "./env.js";

const whitelist = [env.FRONTEND_ORIGIN, env.ADMIN_ORIGIN];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin || whitelist.includes(origin) || env.NODE_ENV === "test") {
      callback(null, true);
    } else {
      callback(new Error(`Not allowed by CORS: ${origin}`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-request-id"],
};
