import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { calculatePortionNutrients, calculateMealTotals } from "@/lib/nutrition/calculator";
import { matchFoodInDatabase } from "@/lib/nutrition/matcher";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { data: meal, error: mealError } = await supabase
      .from("meals")
      .select(`*, meal_items(*, food:foods(*))`)
      .eq("id", id)
      .eq("profile_id", user.id)
      .single();

    if (mealError || !meal) {
      return NextResponse.json({ error: "Refeição não encontrada." }, { status: 404 });
    }

    return NextResponse.json({ meal });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const body = await req.json();
    const { status, meal_type, items } = body;

    // 1. Verificar se a refeição pertence ao usuário
    const { data: existingMeal, error: fetchError } = await supabase
      .from("meals")
      .select(`*, meal_items(*)`)
      .eq("id", id)
      .eq("profile_id", user.id)
      .single();

    if (fetchError || !existingMeal) {
      return NextResponse.json({ error: "Refeição não encontrada." }, { status: 404 });
    }

    // 2. Se houver atualização na lista de itens:
    if (items && Array.isArray(items)) {
      // Excluir itens removidos
      const currentItemIds = existingMeal.meal_items.map((i: any) => i.id);
      const incomingItemIds = items.filter((i: any) => i.id).map((i: any) => i.id);
      const toDeleteIds = currentItemIds.filter((cid: string) => !incomingItemIds.includes(cid));

      if (toDeleteIds.length > 0) {
        await supabase.from("meal_items").delete().in("id", toDeleteIds);
      }

      // Processar cada item recebido e recalcular macros server-side
      const calculatedItemsForTotals = [];

      for (const item of items) {
        let foodProfile = item.food;
        let foodId = item.food_id;

        // Se o alimento não tem food_id ou mudou, busca na TACO
        if (!foodProfile && foodId) {
          const { data: f } = await supabase.from("foods").select("*").eq("id", foodId).single();
          foodProfile = f;
        } else if (!foodProfile && item.detected_name) {
          foodProfile = await matchFoodInDatabase(supabase, item.detected_name);
          if (foodProfile) foodId = foodProfile.id;
        }

        const calculated = calculatePortionNutrients(
          foodProfile,
          item.estimated_grams,
          item.corrected_grams
        );

        calculatedItemsForTotals.push(calculated);

        if (item.id && currentItemIds.includes(item.id)) {
          // Update item existente
          await supabase
            .from("meal_items")
            .update({
              food_id: foodId,
              detected_name: item.detected_name,
              corrected_grams: item.corrected_grams,
              used_grams: calculated.used_grams,
              is_user_confirmed: true,
              notes: item.notes,
              kcal: calculated.kcal,
              protein_g: calculated.protein_g,
              carbs_g: calculated.carbs_g,
              fat_g: calculated.fat_g,
            })
            .eq("id", item.id);

          // Registrar histórico de correção se gramas mudaram
          const existingItem = existingMeal.meal_items.find((i: any) => i.id === item.id);
          if (existingItem && existingItem.used_grams !== calculated.used_grams) {
            await supabase.from("food_corrections").insert({
              profile_id: user.id,
              meal_item_id: item.id,
              correction_type: "grams",
              old_value: { used_grams: existingItem.used_grams },
              new_value: { used_grams: calculated.used_grams },
            });
          }
        } else {
          // Novo item inserido manualmente (ex: azeite invisível ou comida extra)
          const { data: insertedNewItem } = await supabase
            .from("meal_items")
            .insert({
              meal_id: id,
              food_id: foodId,
              detected_name: item.detected_name,
              estimated_grams: item.estimated_grams || calculated.used_grams,
              corrected_grams: item.corrected_grams,
              used_grams: calculated.used_grams,
              confidence: item.confidence ?? 1.0,
              is_user_confirmed: true,
              notes: item.notes,
              kcal: calculated.kcal,
              protein_g: calculated.protein_g,
              carbs_g: calculated.carbs_g,
              fat_g: calculated.fat_g,
            })
            .select()
            .single();

          if (insertedNewItem) {
            await supabase.from("food_corrections").insert({
              profile_id: user.id,
              meal_item_id: insertedNewItem.id,
              correction_type: "manual_add",
              old_value: null,
              new_value: { name: item.detected_name, grams: calculated.used_grams },
            });
          }
        }
      }

      // Recalcular totais da refeição
      const newTotals = calculateMealTotals(calculatedItemsForTotals);

      await supabase
        .from("meals")
        .update({
          status: status || "corrected",
          meal_type: meal_type || existingMeal.meal_type,
          total_kcal: newTotals.total_kcal,
          total_protein_g: newTotals.total_protein_g,
          total_carbs_g: newTotals.total_carbs_g,
          total_fat_g: newTotals.total_fat_g,
        })
        .eq("id", id);
    } else if (status || meal_type) {
      await supabase
        .from("meals")
        .update({
          ...(status ? { status } : {}),
          ...(meal_type ? { meal_type } : {}),
        })
        .eq("id", id);
    }

    // Retorna a refeição atualizada
    const { data: updatedMeal } = await supabase
      .from("meals")
      .select(`*, meal_items(*, food:foods(*))`)
      .eq("id", id)
      .single();

    return NextResponse.json({ success: true, meal: updatedMeal });
  } catch (error: any) {
    console.error("Erro no PATCH /api/meals/[id]:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const { error: deleteError } = await supabase
      .from("meals")
      .delete()
      .eq("id", id)
      .eq("profile_id", user.id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Refeição excluída com sucesso." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
