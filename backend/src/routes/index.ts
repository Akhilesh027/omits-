import { Router } from "express";
import { healthRoutes } from "../modules/health/health.routes.js";
import { categoryRoutes } from "../modules/categories/category.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/user.routes.js";
import listingRoutes from "../modules/listings/listing.routes.js";
import sellerRoutes from "../modules/listings/seller.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRoutes);
apiRouter.use("/auth", authRoutes);
apiRouter.use("/users", userRoutes);
apiRouter.use("/listings", listingRoutes);
apiRouter.use("/sellers", sellerRoutes);
apiRouter.use("/", categoryRoutes);
