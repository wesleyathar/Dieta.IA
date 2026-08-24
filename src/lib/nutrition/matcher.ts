import { SupabaseClient } from "@supabase/supabase-js";
import { Food } from "../../types/database";

/**
 * Normaliza um texto para comparação removendo acentos e pontuações
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Localiza o alimento mais compatível na tabela local `foods` priorizando TACO.
 */
export async function matchFoodInDatabase(
  supabase: SupabaseClient,
  detectedName: string
): Promise<Food | null> {
  const cleanName = detectedName.trim().toLowerCase();
  const normalized = normalizeText(detectedName);

  if (!cleanName) return null;

  try {
    // 1. Busca exata por nome canônico
    const { data: exactMatch } = await supabase
      .from("foods")
      .select("*")
      .ilike("canonical_name", cleanName)
      .order("source", { ascending: true }) // TACO vem antes de USDA alfabeticamente
      .limit(1);

    if (exactMatch && exactMatch.length > 0) {
      return exactMatch[0] as Food;
    }

    // 2. Busca no array de aliases
    const { data: aliasMatch } = await supabase
      .from("foods")
      .select("*")
      .contains("aliases", [cleanName])
      .limit(1);

    if (aliasMatch && aliasMatch.length > 0) {
      return aliasMatch[0] as Food;
    }

    // 3. Busca parcial por palavras-chave principais
    // Extrai tokens relevantes ignorando artigos e preposições
    const stopWords = new Set(["de", "da", "do", "das", "dos", "com", "ao", "em", "um", "uma", "e"]);
    const tokens = normalized
      .split(/\s+/)
      .filter((t) => t.length > 2 && !stopWords.has(t));

    if (tokens.length > 0) {
      // Tenta buscar pelo primeiro token relevante (ex: 'arroz', 'feijao', 'frango', 'ovo')
      const primaryToken = tokens[0];
      const { data: partialMatches } = await supabase
        .from("foods")
        .select("*")
        .ilike("searchable_name", `%${primaryToken}%`)
        .order("source", { ascending: true })
        .limit(5);

      if (partialMatches && partialMatches.length > 0) {
        // Encontra o item com maior sobreposição de tokens
        let bestMatch: Food = partialMatches[0] as Food;
        let highestScore = 0;

        for (const food of partialMatches as Food[]) {
          const foodNorm = normalizeText(`${food.canonical_name} ${food.aliases.join(" ")}`);
          let score = 0;
          for (const token of tokens) {
            if (foodNorm.includes(token)) score += 1;
          }
          // Bônus para TACO
          if (food.source === "TACO") score += 0.5;

          if (score > highestScore) {
            highestScore = score;
            bestMatch = food;
          }
        }

        return bestMatch;
      }
    }

    return null;
  } catch (error) {
    console.error("Erro ao fazer match do alimento na base:", error);
    return null;
  }
}
