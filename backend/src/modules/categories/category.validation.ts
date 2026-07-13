import { z } from "zod";

const subcategoryValidationSchema = z.object({
  name: z.string().min(1, "Subcategory name is required"),
  slug: z.string().min(1, "Subcategory slug is required"),
  displayOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

const attributeValidationSchema = z.object({
  key: z.string().min(1, "Attribute key is required"),
  label: z.string().min(1, "Attribute label is required"),
  type: z.enum(["text", "number", "select", "boolean"]),
  required: z.boolean().default(false),
  options: z.array(z.string()).optional(),
  unit: z.string().optional(),
});

const filterValidationSchema = z.object({
  key: z.string().min(1, "Filter key is required"),
  label: z.string().min(1, "Filter label is required"),
  type: z.enum(["select", "range", "boolean"]),
  options: z.array(z.string()).optional(),
});

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(1, "Category name is required"),
    slug: z.string().min(1, "Category slug is required"),
    description: z.string().optional(),
    iconKey: z.string().min(1, "Icon key is required"),
    imageUrl: z.string().url().optional().or(z.literal("")),
    subcategories: z.array(subcategoryValidationSchema).default([]),
    attributes: z.array(attributeValidationSchema).default([]),
    filters: z.array(filterValidationSchema).default([]),
    listingType: z.enum(["classified", "service", "job", "property"]).default("classified"),
    displayOrder: z.number().int().default(0),
    isActive: z.boolean().default(true),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: z.string().min(1, "Category ID parameter is required"),
  }),
  body: createCategorySchema.shape.body.partial(),
});

export const toggleCategoryStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, "Category ID parameter is required"),
  }),
  body: z.object({
    isActive: z.boolean({ required_error: "isActive status is required" }),
  }),
});
