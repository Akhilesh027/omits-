import { Router } from "express";
import { healthRoutes } from "../modules/health/health.routes.js";
import { categoryRoutes } from "../modules/categories/category.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/", categoryRoutes);
