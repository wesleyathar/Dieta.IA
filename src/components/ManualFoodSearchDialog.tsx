"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Utensils, Loader2 } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Food } from "@/types/database";
import { Badge } from "./ui/badge";

interface ManualFoodSearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFood: (food: Food, grams: number) => void;
}

export function ManualFoodSearchDialog({
  isOpen,
  onClose,
  onSelectFood,
}: ManualFoodSearchDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [grams, setGrams] = useState<number>(100);

  useEffect(() => {
    if (!isOpen) return;

    const fetchFoods = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/foods/search?q=${encodeURIComponent(searchTerm)}`);
        const data = await res.json();
        if (data.foods) {
          setFoods(data.foods);
        }
      } catch (err) {
        console.error("Erro ao buscar alimentos:", err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchFoods, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (selectedFood) {
      onSelectFood(selectedFood, grams);
      setSelectedFood(null);
      setGrams(100);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Utensils className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                Adicionar Alimento TACO
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Busque na tabela nutricional brasileira oficial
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

        {/* Input de Busca */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Ex: arroz, frango, batata..."
            className="pl-10"
            autoFocus
          />
        </div>

        {/* Lista de Alimentos */}
        <div className="flex-1 overflow-y-auto space-y-2 max-h-[260px] pr-1">
          {loading ? (
            <div className="py-8 flex flex-col items-center justify-center text-zinc-400 gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
              <span className="text-xs">Buscando alimentos na TACO...</span>
            </div>
          ) : foods.length === 0 ? (
            <div className="py-8 text-center text-zinc-400 text-xs">
              Nenhum alimento encontrado para "{searchTerm}".
            </div>
          ) : (
            foods.map((f) => {
              const isSelected = selectedFood?.id === f.id;
              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedFood(f)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500/10 text-emerald-950 dark:text-emerald-50"
                      : "border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/30 bg-zinc-50 dark:bg-zinc-800/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm">{f.canonical_name}</span>
                      <Badge variant="default" className="text-[9px] py-0 px-1">
                        {f.source}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {f.kcal_per_100g} kcal / 100g (P: {f.protein_per_100g}g | C: {f.carbs_per_100g}g | G: {f.fat_per_100g}g)
                    </div>
                  </div>

                  {isSelected && (
                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">
                      ✓
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Seletor de Gramas quando Alimento é Escolhido */}
        {selectedFood && (
          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                Porção para adicionar:
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={grams}
                  onChange={(e) => setGrams(Math.max(1, Number(e.target.value)))}
                  className="w-20 h-9 text-center font-bold text-sm bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl"
                  min={1}
                  max={2000}
                />
                <span className="text-xs font-bold text-zinc-500">gramas</span>
              </div>
            </div>

            <Button onClick={handleConfirm} className="w-full">
              <Plus className="h-4 w-4 mr-1.5" />
              Adicionar {grams}g de {selectedFood.canonical_name}
            </Button>
          </div>
        )}

        {!selectedFood && (
          <Button variant="outline" onClick={onClose} className="w-full">
            Cancelar
          </Button>
        )}
      </div>
    </div>
  );
}
