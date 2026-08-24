"use client";

import { useState, useEffect } from "react";
import { MealItem } from "@/types/database";
import { formatKcal, formatMacro } from "@/lib/utils";
import { calculatePortionNutrients } from "@/lib/nutrition/calculator";
import { Badge } from "./ui/badge";
import { Trash2, Edit3, Check, AlertTriangle, Sparkles, Plus, Minus } from "lucide-react";
import { Input } from "./ui/input";

interface MealItemRowProps {
  item: MealItem;
  onUpdateGrams: (itemId: string, newGrams: number) => void;
  onDeleteItem: (itemId: string) => void;
}

export function MealItemRow({ item, onUpdateGrams, onDeleteItem }: MealItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [currentGrams, setCurrentGrams] = useState<number>(item.used_grams || item.estimated_grams || 100);

  useEffect(() => {
    setCurrentGrams(item.used_grams || item.estimated_grams || 100);
  }, [item.used_grams, item.estimated_grams]);

  // Recálculo local responsivo enquanto edita
  const nutrients = calculatePortionNutrients(
    item.food || {
      kcal_per_100g: item.used_grams > 0 ? (item.kcal / item.used_grams) * 100 : 0,
      protein_per_100g: item.used_grams > 0 ? (item.protein_g / item.used_grams) * 100 : 0,
      carbs_per_100g: item.used_grams > 0 ? (item.carbs_g / item.used_grams) * 100 : 0,
      fat_per_100g: item.used_grams > 0 ? (item.fat_g / item.used_grams) * 100 : 0,
    },
    item.estimated_grams,
    currentGrams
  );

  const handleGramsChange = (newVal: number) => {
    const valid = Math.max(1, Math.min(2000, newVal));
    setCurrentGrams(valid);
    onUpdateGrams(item.id, valid);
  };

  const confidenceValue = item.confidence ?? 0.8;
  const isHighConfidence = confidenceValue >= 0.8;
  const isMidConfidence = confidenceValue >= 0.5 && confidenceValue < 0.8;

  return (
    <div className="p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-sm space-y-3 transition-all hover:border-emerald-500/30">
      {/* Linha Superior: Nome, Badge e Deletar */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
              {item.detected_name}
            </span>
            {item.food ? (
              <Badge variant="default" className="text-[10px] py-0 px-1.5 font-medium">
                TACO
              </Badge>
            ) : (
              <Badge variant="warning" className="text-[10px] py-0 px-1.5 font-medium">
                Manual / Sem match
              </Badge>
            )}
          </div>

          {item.notes && (
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {item.notes}
            </p>
          )}
        </div>

        {/* Nível de Confiança da IA e Exclusão */}
        <div className="flex items-center gap-2">
          {isHighConfidence && (
            <Badge variant="success" className="text-[10px]">
              Alta Confiança
            </Badge>
          )}
          {isMidConfidence && (
            <Badge variant="warning" className="text-[10px] flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Revisar Porção
            </Badge>
          )}
          {!isHighConfidence && !isMidConfidence && (
            <Badge variant="destructive" className="text-[10px] flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              Incerteza
            </Badge>
          )}

          <button
            type="button"
            onClick={() => onDeleteItem(item.id)}
            className="text-zinc-400 hover:text-red-500 p-1 rounded-lg transition-colors"
            title="Excluir alimento"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Linha Central: Controle de Gramagem */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleGramsChange(currentGrams - 10)}
            className="h-8 w-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 font-bold active:scale-95"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-1">
            <input
              type="number"
              value={currentGrams}
              onChange={(e) => handleGramsChange(Number(e.target.value))}
              className="w-16 h-8 text-center font-bold text-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              min={1}
              max={2000}
            />
            <span className="text-xs font-semibold text-zinc-500">g</span>
          </div>

          <button
            type="button"
            onClick={() => handleGramsChange(currentGrams + 10)}
            className="h-8 w-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 font-bold active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Calorias deste item */}
        <div className="text-right">
          <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
            {formatKcal(nutrients.kcal)}
          </span>
          <span className="text-xs text-zinc-500 font-medium ml-1">kcal</span>
        </div>
      </div>

      {/* Linha Inferior: Macronutrientes por porção */}
      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-zinc-100 dark:border-zinc-800/60 text-zinc-600 dark:text-zinc-400">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-blue-500 inline-block" />
          Prot: <strong className="text-zinc-900 dark:text-zinc-200">{formatMacro(nutrients.protein_g)}g</strong>
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-500 inline-block" />
          Carbos: <strong className="text-zinc-900 dark:text-zinc-200">{formatMacro(nutrients.carbs_g)}g</strong>
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500 inline-block" />
          Gord: <strong className="text-zinc-900 dark:text-zinc-200">{formatMacro(nutrients.fat_g)}g</strong>
        </span>
      </div>
    </div>
  );
}
