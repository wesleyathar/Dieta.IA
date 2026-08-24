"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { History, ChevronRight, Calendar, Trash2, Clock, Utensils } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MealWithItems } from "@/types/database";
import { formatKcal, formatMacro, formatDateBR, getMealTypeLabel } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

export default function HistoryPage() {
  const [meals, setMeals] = useState<MealWithItems[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function loadHistory() {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { data } = await supabase
            .from("meals")
            .select("*, meal_items(*, food:foods(*))")
            .eq("profile_id", user.id)
            .order("eaten_at", { ascending: false })
            .limit(50);

          if (data) setMeals(data as MealWithItems[]);
        }
      } catch (err) {
        console.error("Erro ao carregar histórico:", err);
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm("Deseja realmente excluir esta refeição do histórico?")) return;

    try {
      const res = await fetch(`/api/meals/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMeals((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      console.error("Erro ao excluir refeição:", err);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Histórico de Refeições
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Registro detalhado de todas as refeições analisadas
          </p>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-zinc-500">
          Carregando histórico...
        </div>
      ) : meals.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
            <Utensils className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            Nenhuma refeição registrada ainda
          </p>
          <p className="text-xs text-zinc-500">
            Fotografe sua primeira refeição para começar o acompanhamento nutricional.
          </p>
          <Link href="/capture">
            <Button size="sm" className="mt-2">
              Fotografar Prato
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {meals.map((meal) => (
            <Link
              key={meal.id}
              href={`/meal/${meal.id}`}
              className="block group"
            >
              <Card className="hover:border-emerald-500/40 transition-all border-zinc-200/80 dark:border-zinc-800">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="space-y-1.5 flex-1 pr-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                        {getMealTypeLabel(meal.meal_type)}
                      </span>
                      <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDateBR(meal.eaten_at)}
                      </span>
                      <Badge variant="secondary" className="text-[10px] py-0 px-1.5">
                        {meal.source}
                      </Badge>
                    </div>

                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 line-clamp-1">
                      {meal.meal_items?.map((i) => i.detected_name).join(", ") || "Sem alimentos"}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                      <span><strong>{formatKcal(meal.total_kcal)}</strong> kcal</span>
                      <span>P: {formatMacro(meal.total_protein_g)}g</span>
                      <span>C: {formatMacro(meal.total_carbs_g)}g</span>
                      <span>G: {formatMacro(meal.total_fat_g)}g</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => handleDelete(meal.id, e)}
                      className="p-2 text-zinc-400 hover:text-red-500 rounded-lg transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <ChevronRight className="h-5 w-5 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
