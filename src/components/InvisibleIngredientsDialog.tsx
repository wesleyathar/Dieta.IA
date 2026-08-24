"use client";

import { useState } from "react";
import { Droplet, Plus, Sparkles, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

interface InvisibleOption {
  name: string;
  defaultGrams: number;
  kcal_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  description: string;
}

const INVISIBLE_OPTIONS: InvisibleOption[] = [
  {
    name: "Azeite de oliva extra virgem",
    defaultGrams: 13,
    kcal_per_100g: 884,
    protein_per_100g: 0,
    carbs_per_100g: 0,
    fat_per_100g: 100,
    description: "1 colher de sopa (~13g)",
  },
  {
    name: "Azeite de oliva extra virgem",
    defaultGrams: 6,
    kcal_per_100g: 884,
    protein_per_100g: 0,
    carbs_per_100g: 0,
    fat_per_100g: 100,
    description: "1 fio de azeite (~6g)",
  },
  {
    name: "Manteiga sem sal",
    defaultGrams: 10,
    kcal_per_100g: 726,
    protein_per_100g: 0.4,
    carbs_per_100g: 0.1,
    fat_per_100g: 82.4,
    description: "1 ponta de faca (~10g)",
  },
  {
    name: "Manteiga sem sal",
    defaultGrams: 15,
    kcal_per_100g: 726,
    protein_per_100g: 0.4,
    carbs_per_100g: 0.1,
    fat_per_100g: 82.4,
    description: "1 colher de sopa (~15g)",
  },
  {
    name: "Açúcar refinado",
    defaultGrams: 10,
    kcal_per_100g: 387,
    protein_per_100g: 0,
    carbs_per_100g: 99.5,
    fat_per_100g: 0,
    description: "1 colher de sopa rasa (~10g)",
  },
  {
    name: "Farofa de mandioca temperada",
    defaultGrams: 20,
    kcal_per_100g: 406,
    protein_per_100g: 2.1,
    carbs_per_100g: 80.3,
    fat_per_100g: 9.1,
    description: "1 colher de sopa cheia (~20g)",
  },
];

interface InvisibleIngredientsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddIngredient: (item: {
    detected_name: string;
    estimated_grams: number;
    corrected_grams: number;
    confidence: number;
    notes: string;
    food: any;
  }) => void;
}

export function InvisibleIngredientsDialog({
  isOpen,
  onClose,
  onAddIngredient,
}: InvisibleIngredientsDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Droplet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                Ingredientes Não Visíveis
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                A IA não inventa óleos ou temperos. Adicione se usou no preparo:
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-sm font-semibold"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2.5 pt-2">
          {INVISIBLE_OPTIONS.map((opt, idx) => {
            const kcal = Math.round((opt.kcal_per_100g * opt.defaultGrams) / 100);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onAddIngredient({
                    detected_name: opt.name,
                    estimated_grams: opt.defaultGrams,
                    corrected_grams: opt.defaultGrams,
                    confidence: 1.0,
                    notes: `Adicionado manualmente (${opt.description})`,
                    food: {
                      canonical_name: opt.name,
                      source: "TACO",
                      kcal_per_100g: opt.kcal_per_100g,
                      protein_per_100g: opt.protein_per_100g,
                      carbs_per_100g: opt.carbs_per_100g,
                      fat_per_100g: opt.fat_per_100g,
                    },
                  });
                  onClose();
                }}
                className="w-full text-left p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/40 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-emerald-500/5 transition-all flex items-center justify-between group active:scale-[0.98]"
              >
                <div>
                  <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 block">
                    {opt.name}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {opt.description}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    +{kcal} kcal
                  </span>
                  <div className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <Plus className="h-4 w-4" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <Button variant="outline" onClick={onClose} className="w-full mt-2">
          Fechar
        </Button>
      </div>
    </div>
  );
}
