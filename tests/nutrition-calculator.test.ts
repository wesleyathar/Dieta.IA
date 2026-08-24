import { describe, it, expect } from "vitest";
import {
  getUsedGrams,
  calculatePortionNutrients,
  calculateMealTotals,
} from "../src/lib/nutrition/calculator";
import { NutrientProfile } from "../src/lib/nutrition/types";

describe("Motor Nutricional do Prato Macro", () => {
  describe("getUsedGrams (Priorização de Gramas)", () => {
    it("deve usar estimated_grams quando corrected_grams não for informado", () => {
      expect(getUsedGrams(150, null)).toBe(150);
      expect(getUsedGrams(200, undefined)).toBe(200);
    });

    it("deve priorizar corrected_grams quando informado pelo usuário (> 0)", () => {
      expect(getUsedGrams(150, 180)).toBe(180);
      expect(getUsedGrams(200, 50)).toBe(50);
    });

    it("deve usar estimated_grams se corrected_grams for 0, negativo ou NaN", () => {
      expect(getUsedGrams(120, 0)).toBe(120);
      expect(getUsedGrams(120, -10)).toBe(120);
      expect(getUsedGrams(120, NaN)).toBe(120);
    });

    it("deve retornar 0 se ambos forem nulos, indefinidos ou inválidos", () => {
      expect(getUsedGrams(null, null)).toBe(0);
      expect(getUsedGrams(undefined, undefined)).toBe(0);
      expect(getUsedGrams(0, 0)).toBe(0);
    });
  });

  describe("calculatePortionNutrients (Cálculo por Porção)", () => {
    const arrozTaco: NutrientProfile = {
      kcal_per_100g: 128,
      protein_per_100g: 2.5,
      carbs_per_100g: 28.1,
      fat_per_100g: 0.2,
      fiber_per_100g: 1.6,
    };

    it("deve calcular calorias e macros proporcionalmente para 150g", () => {
      const result = calculatePortionNutrients(arrozTaco, 150, null);

      expect(result.used_grams).toBe(150);
      // 128 * 1.5 = 192 kcal
      expect(result.kcal).toBe(192);
      // 2.5 * 1.5 = 3.75 -> 3.8g prot
      expect(result.protein_g).toBe(3.8);
      // 28.1 * 1.5 = 42.15 -> 42.2g carbs
      expect(result.carbs_g).toBe(42.2);
      // 0.2 * 1.5 = 0.3g fat
      expect(result.fat_g).toBe(0.3);
    });

    it("deve recalcular quando houver corrected_grams", () => {
      const result = calculatePortionNutrients(arrozTaco, 150, 200);

      expect(result.used_grams).toBe(200);
      // 128 * 2.0 = 256 kcal
      expect(result.kcal).toBe(256);
      // 2.5 * 2.0 = 5.0g prot
      expect(result.protein_g).toBe(5);
      // 28.1 * 2.0 = 56.2g carbs
      expect(result.carbs_g).toBe(56.2);
      // 0.2 * 2.0 = 0.4g fat
      expect(result.fat_g).toBe(0.4);
    });

    it("deve retornar zeros se o perfil nutricional for nulo ou gramas <= 0", () => {
      const resultNullProfile = calculatePortionNutrients(null, 150, null);
      expect(resultNullProfile.kcal).toBe(0);
      expect(resultNullProfile.protein_g).toBe(0);
      expect(resultNullProfile.used_grams).toBe(150);

      const resultZeroGrams = calculatePortionNutrients(arrozTaco, 0, 0);
      expect(resultZeroGrams.kcal).toBe(0);
      expect(resultZeroGrams.used_grams).toBe(0);
    });
  });

  describe("calculateMealTotals (Somatório da Refeição)", () => {
    it("deve somar corretamente múltiplos itens e arredondar com precisão", () => {
      const items = [
        { kcal: 192, protein_g: 3.8, carbs_g: 42.2, fat_g: 0.3 }, // Arroz 150g
        { kcal: 76, protein_g: 4.8, carbs_g: 13.6, fat_g: 0.5 },  // Feijão 100g
        { kcal: 159, protein_g: 32.0, carbs_g: 0.0, fat_g: 2.5 }, // Frango 100g
        { kcal: 115, protein_g: 0.0, carbs_g: 0.0, fat_g: 13.0 }, // Azeite 13g (1 colher)
      ];

      const totals = calculateMealTotals(items);

      expect(totals.total_kcal).toBe(542);
      expect(totals.total_protein_g).toBe(40.6);
      expect(totals.total_carbs_g).toBe(55.8);
      expect(totals.total_fat_g).toBe(16.3);
    });

    it("deve lidar com lista vazia", () => {
      const totals = calculateMealTotals([]);
      expect(totals.total_kcal).toBe(0);
      expect(totals.total_protein_g).toBe(0);
      expect(totals.total_carbs_g).toBe(0);
      expect(totals.total_fat_g).toBe(0);
    });
  });
});
