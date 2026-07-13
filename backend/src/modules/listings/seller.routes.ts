import { Router } from "express";
import { listingController } from "./listing.controller.js";
import { asyncHandler } from "../../shared/http/async-handler.js";

const router = Router();

router.get(
  "/:id",
  asyncHandler(listingController.getSellerProfile)
);

router.get(
  "/:id/listings",
  asyncHandler(listingController.getSellerListings)
);

export default router;
