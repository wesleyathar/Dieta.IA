import { NutrientProfile, CalculatedNutrients, MealTotals } from "./types";

/**
 * Determina a gramatura efetiva utilizada para o cálculo:
 * Prioriza corrected_grams quando informado pelo usuário (> 0); caso contrário, usa estimated_grams.
 */
export function getUsedGrams(
  estimatedGrams: number | null | undefined,
  correctedGrams: number | null | undefined
): number {
  if (correctedGrams !== null && correctedGrams !== undefined && !isNaN(Number(correctedGrams)) && Number(correctedGrams) > 0) {
    return Math.round(Number(correctedGrams) * 10) / 10;
  }
  if (estimatedGrams !== null && estimatedGrams !== undefined && !isNaN(Number(estimatedGrams)) && Number(estimatedGrams) > 0) {
    return Math.round(Number(estimatedGrams) * 10) / 10;
  }
  return 0;
}

/**
 * Calcula os nutrientes para uma porção específica a partir do perfil por 100g.
 * nutrient_for_portion = (nutrient_per_100g * used_grams) / 100
 */
export function calculatePortionNutrients(
  profile: NutrientProfile | null | undefined,
  estimatedGrams: number | null | undefined,
  correctedGrams: number | null | undefined
): CalculatedNutrients {
  const usedGrams = getUsedGrams(estimatedGrams, correctedGrams);

  if (!profile || usedGrams <= 0) {
    return {
      used_grams: usedGrams,
      kcal: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
    };
  }

  const factor = usedGrams / 100;

  return {
    used_grams: usedGrams,
    kcal: Math.round((profile.kcal_per_100g * factor) * 10) / 10,
    protein_g: Math.round((profile.protein_per_100g * factor) * 10) / 10,
    carbs_g: Math.round((profile.carbs_per_100g * factor) * 10) / 10,
    fat_g: Math.round((profile.fat_per_100g * factor) * 10) / 10,
  };
}

/**
 * Recalcula a soma total dos macronutrientes e calorias de uma lista de itens.
 * Garante recálculo determinístico server-side.
 */
export function calculateMealTotals(
  items: Array<{ kcal: number; protein_g: number; carbs_g: number; fat_g: number }>
): MealTotals {
  const totals = items.reduce(
    (acc, item) => {
      acc.total_kcal += Number(item.kcal || 0);
      acc.total_protein_g += Number(item.protein_g || 0);
      acc.total_carbs_g += Number(item.carbs_g || 0);
      acc.total_fat_g += Number(item.fat_g || 0);
      return acc;
    },
    { total_kcal: 0, total_protein_g: 0, total_carbs_g: 0, total_fat_g: 0 }
  );

  return {
    total_kcal: Math.round(totals.total_kcal * 10) / 10,
    total_protein_g: Math.round(totals.total_protein_g * 10) / 10,
    total_carbs_g: Math.round(totals.total_carbs_g * 10) / 10,
    total_fat_g: Math.round(totals.total_fat_g * 10) / 10,
  };
}
