export type FoodCategory =
  | "vegetable"
  | "fruit"
  | "meat"
  | "fish"
  | "dairy"
  | "seasoning"
  | "drink"
  | "other";

export const CATEGORY_LABELS: Record<FoodCategory, string> = {
  vegetable: "野菜",
  fruit: "果物",
  meat: "肉",
  fish: "魚介",
  dairy: "乳製品",
  seasoning: "調味料",
  drink: "飲料",
  other: "その他",
};

export interface DetectedFoodItem {
  name: string;
  quantity: number;
  unit: string;
  category: FoodCategory;
  confidence: number;
}

export interface FoodItem {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  unit: string;
  category: FoodCategory;
  expiry_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Recipe {
  title: string;
  description: string;
  cooking_time_minutes: number;
  servings: number;
  ingredients: {
    name: string;
    amount: string;
    from_inventory: boolean;
  }[];
  steps: string[];
}

export interface ScanHistory {
  id: string;
  user_id: string;
  image_url: string;
  detected_items: DetectedFoodItem[];
  scanned_at: string;
}
