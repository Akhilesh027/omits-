import { Schema, model, Document } from "mongoose";

export interface IListing extends Document {
  title: string;
  description: string;
  price: number;
  negotiable: boolean;
  category: string; // Slug of category
  subcategory: string; // Name of subcategory
  condition: "new" | "used" | "like new" | "good" | "fair";
  brand: string;
  modelName: string;
  images: string[];
  city: string;
  area: string;
  pincode: string;
  sellerId: Schema.Types.ObjectId;
  status: "live" | "sold" | "deleted";
  views: number;
  saves: number;
  contactPreference: "chat" | "call" | "chat_call" | "whatsapp";
  specs: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true },
  negotiable: { type: Boolean, default: false },
  category: { type: String, required: true, index: true },
  subcategory: { type: String, required: true, index: true },
  condition: { type: String, enum: ["new", "used", "like new", "good", "fair"], required: true },
  brand: { type: String, default: "" },
  modelName: { type: String, default: "" },
  images: [{ type: String }],
  city: { type: String, required: true, index: true },
  area: { type: String, required: true },
  pincode: { type: String, required: true, index: true },
  sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  status: { type: String, enum: ["live", "sold", "deleted"], default: "live", index: true },
  views: { type: Number, default: 0 },
  saves: { type: Number, default: 0 },
  contactPreference: { type: String, enum: ["chat", "call", "chat_call", "whatsapp"], default: "chat_call" },
  specs: { type: Map, of: String, default: {} }
}, { timestamps: true });

// Text index for search queries
listingSchema.index({ title: "text", description: "text", subcategory: "text" });

export const ListingModel = model<IListing>("Listing", listingSchema);
export default ListingModel;
