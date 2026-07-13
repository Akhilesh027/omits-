import { Router } from "express";
import { listingController } from "./listing.controller.js";
import { listingValidation } from "./listing.validation.js";
import { requireAuth } from "../../middleware/auth.js";
import { validateRequest } from "../../middleware/validate-request.js";
import { asyncHandler } from "../../shared/http/async-handler.js";

const router = Router();

router.post(
  "/",
  asyncHandler(requireAuth),
  validateRequest(listingValidation.create),
  asyncHandler(listingController.create)
);

router.get(
  "/",
  asyncHandler(listingController.list)
);

router.get(
  "/my",
  asyncHandler(requireAuth),
  asyncHandler(listingController.listMy)
);

router.get(
  "/:id",
  asyncHandler(listingController.getById)
);

router.put(
  "/:id",
  asyncHandler(requireAuth),
  validateRequest(listingValidation.update),
  asyncHandler(listingController.update)
);

router.patch(
  "/:id/status",
  asyncHandler(requireAuth),
  validateRequest(listingValidation.updateStatus),
  asyncHandler(listingController.updateStatus)
);

router.delete(
  "/:id",
  asyncHandler(requireAuth),
  asyncHandler(listingController.delete)
);

export default router;
