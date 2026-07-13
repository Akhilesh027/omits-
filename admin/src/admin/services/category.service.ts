import { apiClient } from "../api/client.js";

export interface Subcategory {
  name: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconKey: string;
  listingType: "classified" | "service" | "job" | "property";
  displayOrder: number;
  isActive: boolean;
  subcategories: Subcategory[];
}

export const categoryService = {
  getCategories: async (): Promise<Category[]> => {
    const response = await apiClient.get<any, { success: boolean; data: Category[] }>("/categories?all=true");
    return response.data;
  },

  createCategory: async (payload: Omit<Category, "id">): Promise<Category> => {
    const response = await apiClient.post<any, { success: boolean; data: Category }>("/admin/categories", payload);
    return response.data;
  },

  updateCategory: async (id: string, payload: Partial<Category>): Promise<Category> => {
    const response = await apiClient.patch<any, { success: boolean; data: Category }>(`/admin/categories/${id}`, payload);
    return response.data;
  },

  toggleCategoryStatus: async (id: string, isActive: boolean): Promise<Category> => {
    const response = await apiClient.patch<any, { success: boolean; data: Category }>(`/admin/categories/${id}/status`, { isActive });
    return response.data;
  },
};
