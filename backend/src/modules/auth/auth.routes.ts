import { Router } from "express";
import { authController } from "./auth.controller.js";
import { authValidation } from "./auth.validation.js";
import { validateRequest } from "../../middleware/validate-request.js";
import { requireAuth } from "../../middleware/auth.ts";
import { asyncHandler } from "../../shared/http/async-handler.js";

const router = Router();

router.post(
  "/register",
  validateRequest(authValidation.register),
  asyncHandler(authController.register)
);

router.post(
  "/login",
  validateRequest(authValidation.login),
  asyncHandler(authController.login)
);

router.post(
  "/verify-otp",
  validateRequest(authValidation.verifyOtp),
  asyncHandler(authController.verifyOtp)
);

router.post(
  "/refresh",
  asyncHandler(authController.refresh)
);

router.post(
  "/logout",
  asyncHandler(authController.logout)
);

router.get(
  "/me",
  asyncHandler(requireAuth),
  asyncHandler(authController.me)
);

export default router;
