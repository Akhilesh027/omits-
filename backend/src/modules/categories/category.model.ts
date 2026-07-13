import { Schema, model, Document } from "mongoose";
import { Category } from "./category.types.js";

const subcategorySchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true },
  displayOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
}, { _id: false });

const attributeSchema = new Schema({
  key: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: ["text", "number", "select", "boolean"], required: true },
  required: { type: Boolean, default: false },
  options: [{ type: String }],
  unit: { type: String },
}, { _id: false });

const filterSchema = new Schema({
  key: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, enum: ["select", "range", "boolean"], required: true },
  options: [{ type: String }],
}, { _id: false });

const categorySchema = new Schema<Category & Document>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    iconKey: { type: String, required: true },
    imageUrl: { type: String },
    subcategories: [subcategorySchema],
    attributes: [attributeSchema],
    filters: [filterSchema],
    listingType: { type: String, enum: ["classified", "service", "job", "property"], default: "classified" },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const CategoryModel = model<Category & Document>("Category", categorySchema);
