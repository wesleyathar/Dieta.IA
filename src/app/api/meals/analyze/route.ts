import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { processAndAnalyzeMeal } from "@/lib/nutrition/analysis-service";

export const maxDuration = 60; // Suporte a até 60s para processamento de visão

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    // 1. Validar autenticação do usuário
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Não autorizado. Faça login para analisar refeições." },
        { status: 401 }
      );
    }

    // 2. Extrair dados do FormData
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    const mealType = (formData.get("meal_type") as string) || "lunch";

    if (!file) {
      return NextResponse.json(
        { error: "Nenhuma imagem foi enviada." },
        { status: 400 }
      );
    }

    // Validar tipo MIME
    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/heic"];
    if (!allowedMimeTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Formato de imagem inválido. Use JPEG, PNG ou WebP." },
        { status: 400 }
      );
    }

    // Validar tamanho máximo (10MB)
    const maxSizeBytes = 10 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: "A imagem excede o tamanho máximo de 10MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 3. Upload opcional da imagem para Supabase Storage (se bucket estiver configurado)
    let imagePath: string | null = null;
    try {
      const fileExt = file.name.split(".").pop() || "jpg";
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data: uploadData } = await supabase.storage
        .from("meal-images")
        .upload(fileName, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadData?.path) {
        imagePath = uploadData.path;
      }
    } catch (uploadErr) {
      console.warn("Aviso: Upload da imagem no Storage ignorado ou bucket pendente:", uploadErr);
    }

    // 4. Executar serviço de análise central
    const analyzedMeal = await processAndAnalyzeMeal({
      supabase,
      profileId: user.id,
      imageBuffer: buffer,
      mimeType: file.type,
      imagePath,
      source: "PWA",
      mealType: mealType as any,
    });

    return NextResponse.json({
      success: true,
      meal: analyzedMeal,
    });
  } catch (error: any) {
    console.error("Erro na rota POST /api/meals/analyze:", error);
    return NextResponse.json(
      { error: error.message || "Falha ao analisar a refeição." },
      { status: 500 }
    );
  }
}
