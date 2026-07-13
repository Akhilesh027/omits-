import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { corsOptions } from "./config/cors.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { globalRateLimiter } from "./middleware/rate-limiter.js";
import { notFoundHandler } from "./middleware/not-found.js";
import { errorHandler } from "./middleware/error-handler.js";
import { setupSwagger } from "./docs/swagger.js";
import { apiRouter } from "./routes/index.js";

const app = express();

// Security Headers
app.use(helmet());

// CORS Configuration
app.use(cors(corsOptions));

// Parsing Utilities
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));
app.use(cookieParser());

// Request Trace ID
app.use(requestIdMiddleware);

// API Documentation UI
setupSwagger(app);

// Global Limit Rate
if (env.NODE_ENV !== "test") {
  app.use(env.API_PREFIX, globalRateLimiter);
}

// Mount Router
app.use(env.API_PREFIX, apiRouter);

// NotFound fallback handler
app.use(notFoundHandler);

// Centralized Error handler
app.use(errorHandler);

export default app;
