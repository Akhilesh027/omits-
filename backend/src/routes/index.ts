import { Router } from "express";
import { healthRoutes } from "../modules/health/health.routes.js";
import { categoryRoutes } from "../modules/categories/category.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/user.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/users", userRoutes);
apiRouter.use("/", categoryRoutes);
