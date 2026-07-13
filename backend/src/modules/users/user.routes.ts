import { Router } from "express";
import { userController } from "./user.controller.js";
import { userValidation } from "./user.validation.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateRequest } from "../../middleware/validate-request.js";
import { asyncHandler } from "../../shared/http/async-handler.js";

const router = Router();

router.get(
  "/profile",
  asyncHandler(requireAuth),
  asyncHandler(userController.getProfile)
);

router.put(
  "/profile",
  asyncHandler(requireAuth),
  validateRequest(userValidation.updateProfile),
  asyncHandler(userController.updateProfile)
);

export default router;
