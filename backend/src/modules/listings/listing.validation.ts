import { z } from "zod";

const conditionEnum = z.enum(["new", "used", "like new", "good", "fair"]);
const contactPreferenceEnum = z.enum(["chat", "call", "chat_call", "whatsapp"]);
const statusEnum = z.enum(["live", "sold", "deleted"]);

export const listingValidation = {
  create: z.object({
    body: z.object({
      title: z.string({ required_error: "Title is required" }).min(3, "Title must be at least 3 characters long"),
      description: z.string({ required_error: "Description is required" }).min(10, "Description must be at least 10 characters long"),
      price: z.coerce.number({ required_error: "Price is required" }).min(0, "Price cannot be negative"),
      negotiable: z.boolean().default(false),
      category: z.string({ required_error: "Category slug is required" }),
      subcategory: z.string({ required_error: "Subcategory name is required" }),
      condition: conditionEnum,
      brand: z.string().optional().default(""),
      modelName: z.string().optional().default(""),
      images: z.array(z.string()).optional().default([]),
      city: z.string({ required_error: "City is required" }),
      area: z.string({ required_error: "Area is required" }),
      pincode: z.string({ required_error: "Pincode is required" }).regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
      contactPreference: contactPreferenceEnum.default("chat_call"),
      specs: z.record(z.string()).optional().default({}),
    }),
  }),

  update: z.object({
    body: z.object({
      title: z.string().min(3).optional(),
      description: z.string().min(10).optional(),
      price: z.coerce.number().min(0).optional(),
      negotiable: z.boolean().optional(),
      category: z.string().optional(),
      subcategory: z.string().optional(),
      condition: conditionEnum.optional(),
      brand: z.string().optional(),
      modelName: z.string().optional(),
      images: z.array(z.string()).optional(),
      city: z.string().optional(),
      area: z.string().optional(),
      pincode: z.string().regex(/^\d{6}$/).optional(),
      contactPreference: contactPreferenceEnum.optional(),
      specs: z.record(z.string()).optional(),
    }),
  }),

  updateStatus: z.object({
    body: z.object({
      status: statusEnum,
    }),
  }),
};
