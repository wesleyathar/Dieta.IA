import { NextRequest, NextResponse } from "next/server";
import { MetaWhatsAppAdapter } from "@/lib/whatsapp/adapter";
import { processAndAnalyzeMeal } from "@/lib/nutrition/analysis-service";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

/**
 * Endpoint de verificação do Webhook da Meta (GET)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const verifyToken = process.env.META_VERIFY_TOKEN;

  if (!verifyToken) {
    return new NextResponse(
      "WhatsApp Webhook desabilitado: META_VERIFY_TOKEN não configurado.",
      { status: 503 }
    );
  }

  if (mode === "subscribe" && token === verifyToken) {
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Token de verificação inválido.", { status: 403 });
}

/**
 * Endpoint de recebimento de mensagens e fotos do WhatsApp (POST)
 */
export async function POST(req: NextRequest) {
  const adapter = new MetaWhatsAppAdapter();

  if (!adapter.isConfigured()) {
    return NextResponse.json(
      {
        message: "WhatsApp Adapter em modo inativo. Configure META_WHATSAPP_TOKEN, META_PHONE_NUMBER_ID e META_VERIFY_TOKEN para habilitar.",
        status: "disabled",
      },
      { status: 200 }
    );
  }

  try {
    const body = await req.json();

    // 1. Extrair imagem da mensagem recebida
    const inboundMedia = await adapter.parseInboundImage(body);

    if (!inboundMedia) {
      // Mensagem não é imagem ou evento de status de entrega
      return NextResponse.json({ status: "ignored_non_image" }, { status: 200 });
    }

    const supabaseAdmin = createAdminClient();

    // 2. Localizar usuário pelo número de telefone cadastrado
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("phone", inboundMedia.from)
      .maybeSingle();

    if (!profile) {
      // Usuário não cadastrado ainda
      await adapter.sendReply(
        inboundMedia.from,
        "👋 Olá! Seu número ainda não está vinculado a uma conta do *Prato Macro*.\n\nPor favor, faça login no aplicativo web e cadastre seu telefone no perfil para começar a analisar refeições por aqui!"
      );
      return NextResponse.json({ status: "user_not_found" }, { status: 200 });
    }

    // 3. Fazer download da imagem dos servidores da Meta
    const { buffer, mimeType } = await adapter.downloadMedia(inboundMedia.mediaId);

    // 4. Executar o serviço central de análise nutricional (mesmo motor do PWA)
    const meal = await processAndAnalyzeMeal({
      supabase: supabaseAdmin,
      profileId: profile.id,
      imageBuffer: buffer,
      mimeType,
      source: "WHATSAPP",
      mealType: "lunch",
    });

    // 5. Formatar e enviar a resposta nutricional de volta ao usuário no WhatsApp
    const replyText = adapter.formatMealReply(meal);
    await adapter.sendReply(inboundMedia.from, replyText);

    return NextResponse.json({ status: "success", meal_id: meal.id }, { status: 200 });
  } catch (error: any) {
    console.error("Erro ao processar webhook do WhatsApp:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
