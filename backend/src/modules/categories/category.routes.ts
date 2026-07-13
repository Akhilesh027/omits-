import { Router, Request, Response, NextFunction } from "express";
import { categoryController } from "./category.controller.js";
import { validateRequest } from "../../middleware/validate-request.js";
import {
  createCategorySchema,
  updateCategorySchema,
  toggleCategoryStatusSchema,
} from "./category.validation.js";
import { asyncHandler } from "../../shared/http/async-handler.js";
import { env } from "../../config/env.js";
import { AppError } from "../../shared/errors/AppError.js";

export const categoryRoutes = Router();

// Gated admin check for dev mode
function devAdminAuth(req: Request, res: Response, next: NextFunction): void {
  // If dev bypass is active and we are not in production, let it pass
  if (env.ENABLE_DEV_ADMIN_BYPASS && env.NODE_ENV !== "production") {
    return next();
  }

  // Otherwise, since admin auth does not exist yet in Phase 2, throw 401
  next(new AppError(401, "UNAUTHORIZED", "Admin authentication is required for this action."));
}

// Public endpoints
categoryRoutes.get("/categories", asyncHandler(categoryController.getActiveCategories));
categoryRoutes.get("/categories/:slug", asyncHandler(categoryController.getCategoryBySlug));

// Admin mutation endpoints (requires developer auth bypass or throws 401)
categoryRoutes.post(
  "/admin/categories",
  devAdminAuth,
  validateRequest(createCategorySchema),
  asyncHandler(categoryController.createCategory)
);

categoryRoutes.patch(
  "/admin/categories/:id",
  devAdminAuth,
  validateRequest(updateCategorySchema),
  asyncHandler(categoryController.updateCategory)
);

categoryRoutes.patch(
  "/admin/categories/:id/status",
  devAdminAuth,
  validateRequest(toggleCategoryStatusSchema),
  asyncHandler(categoryController.toggleCategoryStatus)
);
