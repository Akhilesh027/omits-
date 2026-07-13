import { Request, Response, NextFunction } from "express";
import { ListingModel } from "./listing.model.js";
import { UserModel } from "../users/user.model.js";
import { AppError } from "../../shared/errors/AppError.js";
import { sendResponse } from "../../shared/http/api-response.js";
import mongoose from "mongoose";

export const listingController = {
  create: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    const sellerId = req.user.id;

    // Check if seller account needs upgrade (buyer -> seller conversion rule)
    const user = await UserModel.findById(sellerId);
    if (!user) {
      return next(new AppError(404, "USER_NOT_FOUND", "User account not found"));
    }

    let isUpgraded = false;
    if (!user.isSeller) {
      user.isSeller = true;
      if (user.role === "user") {
        user.role = "seller";
      }
      await user.save();
      isUpgraded = true;
    }

    // Create listing
    const listingData = {
      ...req.body,
      sellerId: new mongoose.Types.ObjectId(sellerId),
      status: "live",
      views: 0,
      saves: 0,
    };

    const listing = await ListingModel.create(listingData);

    res.status(201).json(
      sendResponse("Listing published successfully", {
        listing,
        isSellerUpgraded: isUpgraded,
        user: isUpgraded ? {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          isSeller: user.isSeller,
        } : undefined
      })
    );
  },

  list: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { q, category, subcategory, city, pincode, minPrice, maxPrice, condition, sort } = req.query;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filterQuery: any = { status: "live" };

    if (q) {
      filterQuery.$text = { $search: String(q) };
    }
    if (category) {
      filterQuery.category = String(category);
    }
    if (subcategory) {
      filterQuery.subcategory = String(subcategory);
    }
    if (city) {
      filterQuery.city = new RegExp("^" + String(city).trim() + "$", "i");
    }
    if (pincode) {
      filterQuery.pincode = String(pincode).trim();
    }
    if (condition) {
      filterQuery.condition = String(condition);
    }

    if (minPrice || maxPrice) {
      filterQuery.price = {};
      if (minPrice) {
        filterQuery.price.$gte = Number(minPrice);
      }
      if (maxPrice) {
        filterQuery.price.$lte = Number(maxPrice);
      }
    }

    // Determine Sort Options
    let sortOptions: any = { createdAt: -1 }; // newest by default
    if (sort === "oldest") {
      sortOptions = { createdAt: 1 };
    } else if (sort === "price_asc") {
      sortOptions = { price: 1 };
    } else if (sort === "price_desc") {
      sortOptions = { price: -1 };
    } else if (q) {
      // Sort by text score if performing search
      sortOptions = { score: { $meta: "textScore" } };
    }

    // Query DB
    const queryBuilder = ListingModel.find(filterQuery)
      .populate("sellerId", "name avatar phone city")
      .skip(skip)
      .limit(limit);

    if (q) {
      queryBuilder.select({ score: { $meta: "textScore" } });
    }

    const [listings, total] = await Promise.all([
      queryBuilder.sort(sortOptions),
      ListingModel.countDocuments(filterQuery)
    ]);

    res.status(200).json(
      sendResponse("Listings loaded successfully", {
        listings,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      })
    );
  },

  listMy: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    const statusFilter = req.query.status ? String(req.query.status) : { $ne: "deleted" };

    const listings = await ListingModel.find({
      sellerId: new mongoose.Types.ObjectId(req.user.id),
      status: statusFilter
    }).sort({ createdAt: -1 });

    res.status(200).json(sendResponse("Your listings retrieved successfully", listings));
  },

  getById: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "INVALID_ID", "Invalid listing identifier"));
    }

    // Atomically increment views
    const listing = await ListingModel.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate("sellerId", "name avatar phone city pincode createdAt about isSeller");

    if (!listing || listing.status === "deleted") {
      return next(new AppError(404, "LISTING_NOT_FOUND", "Listing not found or has been removed"));
    }

    res.status(200).json(sendResponse("Listing details retrieved", listing));
  },

  update: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;

    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "INVALID_ID", "Invalid listing identifier"));
    }

    const listing = await ListingModel.findById(id);
    if (!listing || listing.status === "deleted") {
      return next(new AppError(404, "LISTING_NOT_FOUND", "Listing not found or has been removed"));
    }

    // Assert ownership
    if (listing.sellerId.toString() !== req.user.id) {
      return next(new AppError(403, "FORBIDDEN", "You do not have permission to modify this listing"));
    }

    const updatedListing = await ListingModel.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json(sendResponse("Listing updated successfully", updatedListing));
  },

  updateStatus: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;
    const { status } = req.body;

    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "INVALID_ID", "Invalid listing identifier"));
    }

    const listing = await ListingModel.findById(id);
    if (!listing || listing.status === "deleted") {
      return next(new AppError(404, "LISTING_NOT_FOUND", "Listing not found"));
    }

    // Assert ownership
    if (listing.sellerId.toString() !== req.user.id) {
      return next(new AppError(403, "FORBIDDEN", "You do not have permission to modify this listing"));
    }

    listing.status = status;
    await listing.save();

    res.status(200).json(sendResponse(`Listing status changed to ${status}`, listing));
  },

  delete: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;

    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "User context missing"));
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "INVALID_ID", "Invalid listing identifier"));
    }

    const listing = await ListingModel.findById(id);
    if (!listing || listing.status === "deleted") {
      return next(new AppError(404, "LISTING_NOT_FOUND", "Listing not found"));
    }

    // Assert ownership or admin role
    if (listing.sellerId.toString() !== req.user.id && req.user.role !== "admin") {
      return next(new AppError(403, "FORBIDDEN", "You do not have permission to delete this listing"));
    }

    listing.status = "deleted";
    await listing.save();

    res.status(200).json(sendResponse("Listing deleted successfully", null));
  },

  getSellerProfile: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "INVALID_ID", "Invalid seller identifier"));
    }

    const seller = await UserModel.findOne({ _id: id, isSeller: true });
    if (!seller) {
      return next(new AppError(404, "SELLER_NOT_FOUND", "Seller profile not found"));
    }

    res.status(200).json(
      sendResponse("Seller profile loaded", {
        id: seller._id.toString(),
        name: seller.name,
        avatar: seller.avatar,
        city: seller.city,
        pincode: seller.pincode,
        about: seller.about,
        createdAt: seller.createdAt,
      })
    );
  },

  getSellerListings: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(new AppError(400, "INVALID_ID", "Invalid seller identifier"));
    }

    const listings = await ListingModel.find({
      sellerId: new mongoose.Types.ObjectId(id),
      status: "live"
    }).sort({ createdAt: -1 });

    res.status(200).json(sendResponse("Seller listings retrieved", listings));
  },
};
