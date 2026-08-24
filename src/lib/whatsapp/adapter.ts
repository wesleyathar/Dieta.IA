import { WhatsAppAdapterInterface, WhatsAppInboundMedia } from "./types";
import { MealWithItems } from "../../types/database";
import { formatKcal, formatMacro } from "../utils";

export class MetaWhatsAppAdapter implements WhatsAppAdapterInterface {
  private token: string | undefined;
  private phoneNumberId: string | undefined;
  private verifyToken: string | undefined;

  constructor() {
    this.token = process.env.META_WHATSAPP_TOKEN;
    this.phoneNumberId = process.env.META_PHONE_NUMBER_ID;
    this.verifyToken = process.env.META_VERIFY_TOKEN;
  }

  isConfigured(): boolean {
    return Boolean(this.token && this.phoneNumberId && this.verifyToken);
  }

  async parseInboundImage(body: any): Promise<WhatsAppInboundMedia | null> {
    try {
      const entry = body?.entry?.[0];
      const change = entry?.changes?.[0]?.value;
      const message = change?.messages?.[0];

      if (!message || message.type !== "image") {
        return null;
      }

      return {
        from: message.from,
        messageId: message.id,
        mediaId: message.image.id,
        mimeType: message.image.mime_type || "image/jpeg",
        caption: message.image.caption,
      };
    } catch (err) {
      console.error("Erro ao analisar payload do WhatsApp:", err);
      return null;
    }
  }

  async downloadMedia(mediaId: string): Promise<{ buffer: Buffer; mimeType: string }> {
    if (!this.token) {
      throw new Error("META_WHATSAPP_TOKEN não configurado.");
    }

    // 1. Obter URL do arquivo de mídia
    const mediaUrlRes = await fetch(`https://graph.facebook.com/v21.0/${mediaId}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    });

    if (!mediaUrlRes.ok) {
      throw new Error(`Falha ao obter URL de mídia do WhatsApp: ${mediaUrlRes.statusText}`);
    }

    const mediaData = await mediaUrlRes.json();
    const directUrl = mediaData.url;
    const mimeType = mediaData.mime_type || "image/jpeg";

    // 2. Fazer download dos bytes da imagem
    const binaryRes = await fetch(directUrl, {
      headers: {
        Authorization: `Bearer ${this.token}`,
      },
    });

    if (!binaryRes.ok) {
      throw new Error(`Falha ao baixar imagem do WhatsApp: ${binaryRes.statusText}`);
    }

    const arrayBuffer = await binaryRes.arrayBuffer();
    return {
      buffer: Buffer.from(arrayBuffer),
      mimeType,
    };
  }

  formatMealReply(meal: MealWithItems): string {
    const itemsList = meal.meal_items
      .map((item) => {
        const grams = item.used_grams;
        const kcal = formatKcal(item.kcal);
        const prot = formatMacro(item.protein_g);
        const carbs = formatMacro(item.carbs_g);
        const fat = formatMacro(item.fat_g);
        const confidenceEmoji = (item.confidence || 0) >= 0.8 ? "🟢" : (item.confidence || 0) >= 0.5 ? "🟡" : "🔴";

        return `• ${item.detected_name} (${grams}g) ${confidenceEmoji}\n  ${kcal} kcal | P: ${prot}g | C: ${carbs}g | G: ${fat}g`;
      })
      .join("\n\n");

    return `🍽️ *Análise Nutricional - Prato Macro*\n\n` +
      `*Totais Estimados:*\n` +
      `🔥 *Calorias:* ${formatKcal(meal.total_kcal)} kcal\n` +
      `🥩 *Proteínas:* ${formatMacro(meal.total_protein_g)}g\n` +
      `🌾 *Carboidratos:* ${formatMacro(meal.total_carbs_g)}g\n` +
      `🥑 *Gorduras:* ${formatMacro(meal.total_fat_g)}g\n\n` +
      `*Alimentos Identificados (TACO):*\n${itemsList}\n\n` +
      `⚠️ *Aviso:* Valores nutricionais são calculados com base na tabela TACO e estimativas visuais de porção. Acesse o aplicativo para ajustar gramas ou adicionar azeite/manteiga.`;
  }

  async sendReply(to: string, text: string): Promise<boolean> {
    if (!this.isConfigured()) {
      console.warn("Envio de WhatsApp ignorado: credenciais não configuradas.");
      return false;
    }

    try {
      const url = `https://graph.facebook.com/v21.0/${this.phoneNumberId}/messages`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to,
          type: "text",
          text: {
            preview_url: false,
            body: text,
          },
        }),
      });

      if (!res.ok) {
        const errorBody = await res.text();
        console.error("Erro ao enviar mensagem pelo WhatsApp:", errorBody);
        return false;
      }

      return true;
    } catch (err) {
      console.error("Exceção ao enviar mensagem WhatsApp:", err);
      return false;
    }
  }
}
