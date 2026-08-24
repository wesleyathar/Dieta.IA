import { SupabaseClient } from "@supabase/supabase-js";
import { analyzeMealImageWithGemini } from "../gemini/client";
import { matchFoodInDatabase } from "./matcher";
import { calculatePortionNutrients, calculateMealTotals } from "./calculator";
import { checkUserDailyRateLimit } from "../rate-limit/limiter";
import { MealWithItems, MealItem } from "../../types/database";

export interface AnalyzeMealParams {
  supabase: SupabaseClient;
  profileId: string;
  imageBuffer: Buffer;
  mimeType?: string;
  imagePath?: string | null;
  source: "PWA" | "WHATSAPP";
  mealType?: "breakfast" | "lunch" | "dinner" | "snack";
}

export async function processAndAnalyzeMeal(params: AnalyzeMealParams): Promise<MealWithItems> {
  const {
    supabase,
    profileId,
    imageBuffer,
    mimeType = "image/jpeg",
    imagePath = null,
    source,
    mealType = "lunch",
  } = params;

  // 1. Validar Rate Limit (5 análises diárias por usuário)
  const rateLimit = await checkUserDailyRateLimit(supabase, profileId);
  if (!rateLimit.allowed) {
    throw new Error(
      `Limite diário atingido (5/5 análises hoje). Seu limite será resetado à meia-noite.`
    );
  }

  // 2. Chamar Gemini Vision para detecção visual de alimentos e estimativa de gramas
  const rawAiResult = await analyzeMealImageWithGemini(imageBuffer, mimeType);

  // 3. Fazer matching de cada alimento detectado com a base local TACO/USDA
  const detectedItems = rawAiResult.items || [];
  const processedItems: Array<{
    food_id: number | null;
    detected_name: string;
    estimated_grams: number;
    corrected_grams: number | null;
    used_grams: number;
    confidence: number;
    notes: string | null;
    kcal: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    food?: any;
  }> = [];

  for (const item of detectedItems) {
    const matchedFood = await matchFoodInDatabase(supabase, item.canonical_name);
    
    // Cálculo determinístico com base na tabela TACO
    const calculated = calculatePortionNutrients(
      matchedFood,
      item.estimated_grams,
      null // inicial sem correção manual do usuário
    );

    processedItems.push({
      food_id: matchedFood ? matchedFood.id : null,
      detected_name: matchedFood ? matchedFood.canonical_name : item.canonical_name,
      estimated_grams: item.estimated_grams,
      corrected_grams: null,
      used_grams: calculated.used_grams,
      confidence: item.confidence,
      notes: item.notes || (item.preparation ? `Preparo: ${item.preparation}` : null),
      kcal: calculated.kcal,
      protein_g: calculated.protein_g,
      carbs_g: calculated.carbs_g,
      fat_g: calculated.fat_g,
      food: matchedFood,
    });
  }

  // 4. Somatório total server-side
  const totals = calculateMealTotals(processedItems);

  // 5. Inserir Meal na tabela
  const { data: mealData, error: mealError } = await supabase
    .from("meals")
    .insert({
      profile_id: profileId,
      source: source,
      meal_type: mealType,
      image_path: imagePath,
      ai_confidence: rawAiResult.overall_confidence,
      status: "analyzed",
      total_kcal: totals.total_kcal,
      total_protein_g: totals.total_protein_g,
      total_carbs_g: totals.total_carbs_g,
      total_fat_g: totals.total_fat_g,
      ai_raw_json: rawAiResult as any,
    })
    .select()
    .single();

  if (mealError || !mealData) {
    throw new Error(`Erro ao salvar refeição no banco: ${mealError?.message}`);
  }

  // 6. Inserir Meal Items
  const itemsToInsert = processedItems.map((pi) => ({
    meal_id: mealData.id,
    food_id: pi.food_id,
    detected_name: pi.detected_name,
    estimated_grams: pi.estimated_grams,
    corrected_grams: null,
    used_grams: pi.used_grams,
    confidence: pi.confidence,
    is_user_confirmed: false,
    notes: pi.notes,
    kcal: pi.kcal,
    protein_g: pi.protein_g,
    carbs_g: pi.carbs_g,
    fat_g: pi.fat_g,
  }));

  const { data: insertedItems, error: itemsError } = await supabase
    .from("meal_items")
    .insert(itemsToInsert)
    .select(`*, food:foods(*)`);

  if (itemsError) {
    throw new Error(`Erro ao salvar itens da refeição: ${itemsError.message}`);
  }

  return {
    ...mealData,
    meal_items: insertedItems as MealItem[],
  };
}
