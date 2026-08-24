export interface NutrientProfile {
  kcal_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g?: number | null;
}

export interface CalculatedNutrients {
  used_grams: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}

export interface MealTotals {
  total_kcal: number;
  total_protein_g: number;
  total_carbs_g: number;
  total_fat_g: number;
}

export interface RawGeminiItem {
  canonical_name: string;
  preparation?: string;
  estimated_grams: number;
  confidence: number;
  notes?: string;
}

export interface RawGeminiAnalysis {
  overall_confidence: number;
  needs_user_confirmation: boolean;
  items: RawGeminiItem[];
  unseen_assumptions: string[];
}
