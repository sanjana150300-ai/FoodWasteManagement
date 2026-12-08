export type FoodCategory =
  | 'Produce'
  | 'Dairy & Eggs'
  | 'Grains & Bakery'
  | 'Protein'
  | 'Pantry & Canned'
  | 'Beverages';

export type FoodUnit = 'kg' | 'g' | 'L' | 'mL' | 'pcs' | 'packs' | 'bunches';

export type ExpiryStatus = 'Fresh' | 'Expiring Soon' | 'Expired';

export type NavSection = 'home' | 'dashboard' | 'inventory' | 'add' | 'recipes' | 'reports';

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: FoodUnit;
  purchaseDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  notes?: string;
  createdAt: string;
}

export interface FoodItemFormValues {
  name: string;
  category: FoodCategory;
  quantity: string;
  unit: FoodUnit;
  purchaseDate: string;
  expiryDate: string;
  notes: string;
}

export interface WasteLogEntry {
  id: string;
  itemName: string;
  category: FoodCategory;
  quantity: number;
  unit: FoodUnit;
  outcome: 'saved' | 'wasted';
  estimatedKg: number;
  date: string; // YYYY-MM-DD
  wasExpiringSoon?: boolean;
}

export interface RecipeSuggestion {
  id: string;
  title: string;
  prepTimeMinutes: number;
  servings: number;
  focusLabel: string;
  ingredients: string[];
  matchKeywords: string[];
  instructions: string[];
  tip: string;
  image?: string;
}
