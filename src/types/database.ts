export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type FoodSource = 'TACO' | 'USDA' | 'CUSTOM';
export type MealSource = 'PWA' | 'WHATSAPP';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type MealStatus = 'analyzed' | 'corrected' | 'saved' | 'failed';

export interface Profile {
  id: string;
  display_name: string | null;
  phone: string | null;
  timezone: string;
  kcal_goal: number | null;
  protein_goal_g: number | null;
  carbs_goal_g: number | null;
  fat_goal_g: number | null;
  created_at: string;
}

export interface Food {
  id: number;
  source: FoodSource;
  external_id: string | null;
  canonical_name: string;
  aliases: string[];
  food_state: string | null;
  kcal_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g: number | null;
  searchable_name?: string;
}

export interface Meal {
  id: string;
  profile_id: string;
  source: MealSource;
  meal_type: MealType;
  eaten_at: string;
  image_path: string | null;
  image_deleted_at: string | null;
  ai_confidence: number | null;
  status: MealStatus;
  total_kcal: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
  ai_raw_json: Json | null;
  created_at: string;
}

export interface MealItem {
  id: string;
  meal_id: string;
  food_id: number | null;
  detected_name: string;
  estimated_grams: number | null;
  corrected_grams: number | null;
  used_grams: number;
  confidence: number | null;
  is_user_confirmed: boolean;
  notes: string | null;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  food?: Food | null;
}

export interface FoodCorrection {
  id: string;
  profile_id: string;
  meal_item_id: string;
  correction_type: string;
  old_value: Json | null;
  new_value: Json | null;
  created_at: string;
}

export interface MealWithItems extends Meal {
  meal_items: MealItem[];
}
