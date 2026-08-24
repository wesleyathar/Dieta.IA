"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Sparkles,
  Plus,
  Droplet,
  Save,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Code,
  Loader2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MealItemRow } from "@/components/MealItemRow";
import { InvisibleIngredientsDialog } from "@/components/InvisibleIngredientsDialog";
import { ManualFoodSearchDialog } from "@/components/ManualFoodSearchDialog";
import { RawAiAuditDialog } from "@/components/RawAiAuditDialog";
import { MealWithItems, MealItem, Food } from "@/types/database";
import { formatKcal, formatMacro, getMealTypeLabel } from "@/lib/utils";
import { calculateMealTotals, calculatePortionNutrients } from "@/lib/nutrition/calculator";

export default function MealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [meal, setMeal] = useState<MealWithItems | null>(null);
  const [items, setItems] = useState<MealItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modais
  const [isInvisibleOpen, setIsInvisibleOpen] = useState(false);
  const [isManualSearchOpen, setIsManualSearchOpen] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);

  useEffect(() => {
    async function loadMeal() {
      try {
        const res = await fetch(`/api/meals/${resolvedParams.id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro ao carregar refeição.");

        setMeal(data.meal);
        setItems(data.meal.meal_items || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMeal();
  }, [resolvedParams.id]);

  // Atualizar gramas de um item
  const handleUpdateGrams = (itemId: string, newGrams: number) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          const nutrients = calculatePortionNutrients(
            item.food || {
              kcal_per_100g: item.used_grams > 0 ? (item.kcal / item.used_grams) * 100 : 0,
              protein_per_100g: item.used_grams > 0 ? (item.protein_g / item.used_grams) * 100 : 0,
              carbs_per_100g: item.used_grams > 0 ? (item.carbs_g / item.used_grams) * 100 : 0,
              fat_per_100g: item.used_grams > 0 ? (item.fat_g / item.used_grams) * 100 : 0,
            },
            item.estimated_grams,
            newGrams
          );

          return {
            ...item,
            corrected_grams: newGrams,
            used_grams: nutrients.used_grams,
            kcal: nutrients.kcal,
            protein_g: nutrients.protein_g,
            carbs_g: nutrients.carbs_g,
            fat_g: nutrients.fat_g,
          };
        }
        return item;
      })
    );
  };

  // Excluir item
  const handleDeleteItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  // Adicionar ingrediente invisível ou manual
  const handleAddCustomItem = (newItem: {
    detected_name: string;
    estimated_grams: number;
    corrected_grams: number;
    confidence: number;
    notes: string;
    food: any;
  }) => {
    const nutrients = calculatePortionNutrients(
      newItem.food,
      newItem.estimated_grams,
      newItem.corrected_grams
    );

    const createdItem: MealItem = {
      id: `temp-${Date.now()}`,
      meal_id: resolvedParams.id,
      food_id: newItem.food?.id || null,
      detected_name: newItem.detected_name,
      estimated_grams: newItem.estimated_grams,
      corrected_grams: newItem.corrected_grams,
      used_grams: nutrients.used_grams,
      confidence: newItem.confidence,
      is_user_confirmed: true,
      notes: newItem.notes,
      kcal: nutrients.kcal,
      protein_g: nutrients.protein_g,
      carbs_g: nutrients.carbs_g,
      fat_g: nutrients.fat_g,
      food: newItem.food,
    };

    setItems((prev) => [...prev, createdItem]);
  };

  // Adicionar alimento selecionado na busca TACO
  const handleSelectTacoFood = (food: Food, grams: number) => {
    const nutrients = calculatePortionNutrients(food, grams, grams);

    const createdItem: MealItem = {
      id: `temp-${Date.now()}`,
      meal_id: resolvedParams.id,
      food_id: food.id,
      detected_name: food.canonical_name,
      estimated_grams: grams,
      corrected_grams: grams,
      used_grams: nutrients.used_grams,
      confidence: 1.0,
      is_user_confirmed: true,
      notes: "Adicionado manualmente da TACO",
      kcal: nutrients.kcal,
      protein_g: nutrients.protein_g,
      carbs_g: nutrients.carbs_g,
      fat_g: nutrients.fat_g,
      food: food,
    };

    setItems((prev) => [...prev, createdItem]);
  };

  // Salvar alterações e persistir no servidor
  const handleSaveMeal = async () => {
    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/meals/${resolvedParams.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "saved",
          items: items.map((i) => ({
            id: i.id.startsWith("temp-") ? undefined : i.id,
            food_id: i.food_id,
            detected_name: i.detected_name,
            estimated_grams: i.estimated_grams,
            corrected_grams: i.corrected_grams ?? i.used_grams,
            confidence: i.confidence,
            notes: i.notes,
            food: i.food,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar refeição.");

      setMeal(data.meal);
      setItems(data.meal.meal_items || []);
      setSuccessMsg("Refeição salva com sucesso no seu diário!");

      setTimeout(() => {
        router.push("/");
      }, 1200);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-xs text-zinc-500">Carregando análise da refeição...</p>
      </div>
    );
  }

  if (error && !meal) {
    return (
      <div className="p-6 text-center space-y-4 max-w-md mx-auto">
        <div className="h-12 w-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h3 className="font-bold text-base">Não foi possível carregar a refeição</h3>
        <p className="text-xs text-zinc-500">{error}</p>
        <Link href="/">
          <Button variant="outline" size="sm">
            Voltar ao Diário
          </Button>
        </Link>
      </div>
    );
  }

  // Totais recalculados instantaneamente na UI
  const currentTotals = calculateMealTotals(items);

  return (
    <div className="max-w-lg mx-auto space-y-5 pb-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Voltar
        </Link>

        {meal?.ai_raw_json && (
          <button
            type="button"
            onClick={() => setIsAuditOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-lg hover:bg-purple-500/20 transition-colors"
          >
            <Code className="h-3.5 w-3.5" />
            <span>Auditoria IA</span>
          </button>
        )}
      </div>

      {/* Card do Resumo Nutricional da Refeição */}
      <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-zinc-900/90 to-zinc-950 text-white overflow-hidden shadow-xl">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {getMealTypeLabel(meal?.meal_type || "lunch")}
                </span>
                <Badge variant="default" className="text-[10px] bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                  Cálculo TACO
                </Badge>
              </div>
              <div className="text-3xl font-black tracking-tight mt-1 text-white">
                {formatKcal(currentTotals.total_kcal)}{" "}
                <span className="text-base font-semibold text-zinc-400">kcal</span>
              </div>
            </div>

            <div className="text-right text-xs text-zinc-400 space-y-0.5">
              <div className="flex items-center justify-end gap-1">
                <Clock className="h-3.5 w-3.5 text-zinc-400" />
                <span>
                  {meal?.eaten_at
                    ? new Date(meal.eaten_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                    : ""}
                </span>
              </div>
              <span className="text-[10px] text-zinc-500">
                {items.length} {items.length === 1 ? "alimento" : "alimentos"}
              </span>
            </div>
          </div>

          {/* Barras de Macronutrientes */}
          <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-white/10">
            <div className="p-2.5 rounded-xl bg-blue-500/15 border border-blue-500/20 text-center">
              <div className="text-[10px] font-bold text-blue-400 uppercase">Proteína</div>
              <div className="text-lg font-black text-white">{formatMacro(currentTotals.total_protein_g)}g</div>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/20 text-center">
              <div className="text-[10px] font-bold text-amber-400 uppercase">Carboidratos</div>
              <div className="text-lg font-black text-white">{formatMacro(currentTotals.total_carbs_g)}g</div>
            </div>

            <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/20 text-center">
              <div className="text-[10px] font-bold text-red-400 uppercase">Gordura</div>
              <div className="text-lg font-black text-white">{formatMacro(currentTotals.total_fat_g)}g</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Alimentos com Edição de Gramas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Alimentos Identificados
          </h2>
          <span className="text-xs text-zinc-400 font-medium">Toque para ajustar gramas</span>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 text-xs text-zinc-500">
            Nenhum alimento na refeição. Adicione abaixo.
          </div>
        ) : (
          items.map((item) => (
            <MealItemRow
              key={item.id}
              item={item}
              onUpdateGrams={handleUpdateGrams}
              onDeleteItem={handleDeleteItem}
            />
          ))
        )}
      </div>

      {/* Ações Rápidas: Ingredientes Invisíveis e Alimento Manual */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setIsInvisibleOpen(true)}
          className="h-12 rounded-2xl flex items-center justify-center gap-2 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold"
        >
          <Droplet className="h-4 w-4 text-amber-500" />
          <span>+ Azeite / Manteiga</span>
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setIsManualSearchOpen(true)}
          className="h-12 rounded-2xl flex items-center justify-center gap-2 border border-zinc-200/80 dark:border-zinc-800 text-xs font-semibold"
        >
          <Plus className="h-4 w-4 text-emerald-500" />
          <span>+ Alimento TACO</span>
        </Button>
      </div>

      {/* Feedback de Sucesso ou Erro */}
      {successMsg && (
        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Botão de Salvar Refeição */}
      <Button
        onClick={handleSaveMeal}
        disabled={isSaving || items.length === 0}
        className="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 font-bold text-base shadow-lg shadow-emerald-500/20"
      >
        {isSaving ? (
          <>
            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            Salvando Refeição...
          </>
        ) : (
          <>
            <Save className="h-5 w-5 mr-2" />
            Salvar Refeição no Diário
          </>
        )}
      </Button>

      {/* Modais */}
      <InvisibleIngredientsDialog
        isOpen={isInvisibleOpen}
        onClose={() => setIsInvisibleOpen(false)}
        onAddIngredient={handleAddCustomItem}
      />

      <ManualFoodSearchDialog
        isOpen={isManualSearchOpen}
        onClose={() => setIsManualSearchOpen(false)}
        onSelectFood={handleSelectTacoFood}
      />

      <RawAiAuditDialog
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        rawJson={meal?.ai_raw_json}
        confidence={meal?.ai_confidence || 0}
      />
    </div>
  );
}
