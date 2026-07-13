import { CategoryModel } from "./category.model.js";
import { Category } from "./category.types.js";

export const categoryRepository = {
  findActive: async (): Promise<Category[]> => {
    return CategoryModel.find({ isActive: true }).sort({ displayOrder: 1, name: 1 });
  },

  findAll: async (): Promise<Category[]> => {
    return CategoryModel.find().sort({ displayOrder: 1, name: 1 });
  },

  findBySlug: async (slug: string): Promise<Category | null> => {
    return CategoryModel.findOne({ slug });
  },

  findById: async (id: string): Promise<Category | null> => {
    return CategoryModel.findById(id);
  },

  create: async (payload: Category): Promise<Category> => {
    return CategoryModel.create(payload);
  },

  update: async (id: string, payload: Partial<Category>): Promise<Category | null> => {
    return CategoryModel.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  },

  delete: async (id: string): Promise<Category | null> => {
    return CategoryModel.findByIdAndDelete(id);
  },
};
