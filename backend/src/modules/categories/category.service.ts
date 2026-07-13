import { categoryRepository } from "./category.repository.js";
import { Category } from "./category.types.js";
import { AppError } from "../../shared/errors/AppError.js";

export const categoryService = {
  getActiveCategories: async (): Promise<Category[]> => {
    return categoryRepository.findActive();
  },

  getAllCategories: async (): Promise<Category[]> => {
    return categoryRepository.findAll();
  },

  getCategoryBySlug: async (slug: string): Promise<Category> => {
    const category = await categoryRepository.findBySlug(slug);
    if (!category) {
      throw new AppError(404, "CATEGORY_NOT_FOUND", `Category with slug '${slug}' was not found.`);
    }
    return category;
  },

  getCategoryBySlugPublic: async (slug: string): Promise<Category> => {
    const category = await categoryRepository.findBySlug(slug);
    if (!category || !category.isActive) {
      throw new AppError(404, "CATEGORY_NOT_FOUND", `Category with slug '${slug}' was not found.`);
    }
    return category;
  },

  createCategory: async (payload: Category): Promise<Category> => {
    const existing = await categoryRepository.findBySlug(payload.slug);
    if (existing) {
      throw new AppError(409, "DUPLICATE_SLUG", `Category with slug '${payload.slug}' already exists.`);
    }
    return categoryRepository.create(payload);
  },

  updateCategory: async (id: string, payload: Partial<Category>): Promise<Category> => {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new AppError(404, "CATEGORY_NOT_FOUND", `Category with ID '${id}' was not found.`);
    }

    if (payload.slug && payload.slug !== category.slug) {
      const existing = await categoryRepository.findBySlug(payload.slug);
      if (existing) {
        throw new AppError(409, "DUPLICATE_SLUG", `Category with slug '${payload.slug}' already exists.`);
      }
    }

    const updated = await categoryRepository.update(id, payload);
    if (!updated) {
      throw new AppError(500, "UPDATE_FAILED", "Failed to update category");
    }
    return updated;
  },

  toggleCategoryStatus: async (id: string, isActive: boolean): Promise<Category> => {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new AppError(404, "CATEGORY_NOT_FOUND", `Category with ID '${id}' was not found.`);
    }

    const updated = await categoryRepository.update(id, { isActive });
    if (!updated) {
      throw new AppError(500, "STATUS_UPDATE_FAILED", "Failed to toggle status");
    }
    return updated;
  },
};
