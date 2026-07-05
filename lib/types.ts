export type Category = 'Produce' | 'Meat & Seafood' | 'Dairy' | 'Pantry';

export const CATEGORY_ORDER: Category[] = ['Produce', 'Meat & Seafood', 'Dairy', 'Pantry'];

export interface Recipe {
  id: string;
  household_id: string;
  title: string;
  source_url: string | null;
  source_domain: string | null;
  image_url: string | null;
  total_time_text: string | null;
  base_servings: number;
  created_by: string | null;
  created_at: string;
}

export interface Ingredient {
  id: string;
  recipe_id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  raw_text: string | null;
  position: number;
}

export interface Step {
  id: string;
  recipe_id: string;
  position: number;
  text: string;
}

export interface RecipeWithDetails extends Recipe {
  ingredients: Ingredient[];
  steps: Step[];
}

export interface ShoppingItem {
  id: string;
  household_id: string;
  name: string;
  normalized_name: string;
  amount: number;
  unit: string;
  category: Category;
  checked: boolean;
  sources: string[];
  updated_at: string;
}

export interface ExtractedRecipe {
  title: string;
  sourceDomain: string;
  imageUrl: string | null;
  totalTimeText: string | null;
  baseServings: number;
  ingredients: { name: string; amount: number | null; unit: string | null; rawText: string }[];
  steps: string[];
}
