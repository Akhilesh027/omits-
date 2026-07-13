export interface Subcategory {
  name: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
}

export interface CategoryAttribute {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "boolean";
  required: boolean;
  options?: string[];
  unit?: string;
}

export interface CategoryFilter {
  key: string;
  label: string;
  type: "select" | "range" | "boolean";
  options?: string[];
}

export interface Category {
  name: string;
  slug: string;
  description?: string;
  iconKey: string;
  imageUrl?: string;
  subcategories: Subcategory[];
  attributes: CategoryAttribute[];
  filters: CategoryFilter[];
  listingType: "classified" | "service" | "job" | "property";
  displayOrder: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
