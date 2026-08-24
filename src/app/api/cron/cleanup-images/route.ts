import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    // Validar token de autorização CRON para segurança
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
    }

    const supabase = createAdminClient();

    // Data limite de 7 dias atrás
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    // 1. Buscar refeições com imagens criadas há mais de 7 dias e ainda não excluídas
    const { data: expiredMeals, error: fetchError } = await supabase
      .from("meals")
      .select("id, image_path")
      .not("image_path", "is", null)
      .is("image_deleted_at", null)
      .lte("created_at", sevenDaysAgo)
      .limit(100);

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const pathsToDelete: string[] = [];
    const mealIdsToUpdate: string[] = [];

    for (const meal of expiredMeals || []) {
      if (meal.image_path) {
        pathsToDelete.push(meal.image_path);
        mealIdsToUpdate.push(meal.id);
      }
    }

    if (pathsToDelete.length > 0) {
      // Excluir arquivos do Supabase Storage
      await supabase.storage.from("meal-images").remove(pathsToDelete);

      // Marcar imagem como deletada no banco de dados
      await supabase
        .from("meals")
        .update({
          image_deleted_at: new Date().toISOString(),
        })
        .in("id", mealIdsToUpdate);
    }

    return NextResponse.json({
      success: true,
      cleaned_count: pathsToDelete.length,
      message: `${pathsToDelete.length} imagens expiradas foram removidas com sucesso.`,
    });
  } catch (error: any) {
    console.error("Erro no cron de limpeza de imagens:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
