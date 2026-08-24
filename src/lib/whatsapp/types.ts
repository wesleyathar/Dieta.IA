import { MealWithItems } from "../../types/database";

export interface WhatsAppInboundMedia {
  from: string;
  messageId: string;
  mediaId: string;
  mimeType: string;
  caption?: string;
}

export interface WhatsAppAdapterInterface {
  isConfigured(): boolean;
  parseInboundImage(body: unknown): Promise<WhatsAppInboundMedia | null>;
  downloadMedia(mediaId: string): Promise<{ buffer: Buffer; mimeType: string }>;
  formatMealReply(meal: MealWithItems): string;
  sendReply(to: string, text: string): Promise<boolean>;
}
