import { Request, Response } from "express";
import { categoryService } from "./category.service.js";
import { sendResponse } from "../../shared/http/api-response.js";
import { Category } from "./category.types.js";

export const categoryController = {
  getActiveCategories: async (req: Request, res: Response): Promise<void> => {
    const showAll = req.query.all === "true";
    const categories = showAll
      ? await categoryService.getAllCategories()
      : await categoryService.getActiveCategories();
    res.status(200).json(sendResponse("Categories retrieved successfully", categories));
  },

  getCategoryBySlug: async (req: Request, res: Response): Promise<void> => {
    const { slug } = req.params;
    const category = await categoryService.getCategoryBySlugPublic(slug);
    res.status(200).json(sendResponse("Category retrieved successfully", category));
  },

  createCategory: async (req: Request, res: Response): Promise<void> => {
    const payload = req.body as Category;
    const category = await categoryService.createCategory(payload);
    res.status(201).json(sendResponse("Category created successfully", category));
  },

  updateCategory: async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const payload = req.body as Partial<Category>;
    const category = await categoryService.updateCategory(id, payload);
    res.status(200).json(sendResponse("Category updated successfully", category));
  },

  toggleCategoryStatus: async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const { isActive } = req.body as { isActive: boolean };
    const category = await categoryService.toggleCategoryStatus(id, isActive);
    res.status(200).json(sendResponse("Category status toggled successfully", category));
  },
};
