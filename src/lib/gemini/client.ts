import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { GEMINI_SYSTEM_PROMPT, GEMINI_RESPONSE_SCHEMA } from "./prompt";
import { RawGeminiAnalysis } from "../nutrition/types";

// Schema de validação Zod da resposta do Gemini
export const GeminiItemZodSchema = z.object({
  canonical_name: z.string().min(1),
  preparation: z.string().optional(),
  estimated_grams: z.number().positive(),
  confidence: z.number().min(0).max(1),
  notes: z.string().optional(),
});

export const GeminiAnalysisZodSchema = z.object({
  overall_confidence: z.number().min(0).max(1),
  needs_user_confirmation: z.boolean(),
  items: z.array(GeminiItemZodSchema),
  unseen_assumptions: z.array(z.string()).default([]),
});

export async function analyzeMealImageWithGemini(
  imageBuffer: Buffer,
  mimeType: string = "image/jpeg"
): Promise<RawGeminiAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não configurada no ambiente.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
  // Usar gemini-2.0-flash ou gemini-1.5-flash com fallback
  const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: GEMINI_SYSTEM_PROMPT,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
      // @ts-expect-error - responseSchema is supported in GoogleGenerativeAI
      responseSchema: GEMINI_RESPONSE_SCHEMA,
    },
  });

  const base64Image = imageBuffer.toString("base64");

  const prompt = "Analise a imagem da refeição abaixo. Identifique todos os alimentos visíveis, preparo e peso estimado em gramas no formato JSON especificado.";

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      },
    },
  ]);

  const text = result.response.text();
  if (!text) {
    throw new Error("O Gemini retornou uma resposta vazia.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new Error(`Falha ao decodificar JSON do Gemini: ${(err as Error).message}`);
  }

  const validated = GeminiAnalysisZodSchema.parse(parsed);
  return validated;
}
