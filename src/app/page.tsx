"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Camera, Plus, Utensils, Sparkles, ChevronRight, Sun, Moon, Coffee, Apple } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MacroRing } from "@/components/MacroRing";
import { MealWithItems, Profile } from "@/types/database";
import { formatKcal, formatMacro, getMealTypeLabel } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

export default function HomePage() {
  const [meals, setMeals] = useState<MealWithItems[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          // Carregar perfil e metas
          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();

          if (profileData) setProfile(profileData);

          // Carregar refeições do dia
          const now = new Date();
          const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0).toISOString();

          const { data: mealsData } = await supabase
            .from("meals")
            .select("*, meal_items(*, food:foods(*))")
            .eq("profile_id", user.id)
            .gte("created_at", startOfDay)
            .order("created_at", { ascending: true });

          if (mealsData) setMeals(mealsData as MealWithItems[]);
        }
      } catch (err) {
        console.error("Erro ao carregar dados do diário:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Calcular somatório do dia
  const dayTotals = meals.reduce(
    (acc, m) => {
      acc.kcal += Number(m.total_kcal || 0);
      acc.protein += Number(m.total_protein_g || 0);
      acc.carbs += Number(m.total_carbs_g || 0);
      acc.fat += Number(m.total_fat_g || 0);
      return acc;
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const mealSlots = [
    { type: "breakfast", label: "Café da Manhã", icon: Coffee, desc: "Primeira refeição" },
    { type: "lunch", label: "Almoço", icon: Sun, desc: "Refeição principal" },
    { type: "snack", label: "Lanche da Tarde", icon: Apple, desc: "Frutas, lanches" },
    { type: "dinner", label: "Jantar", icon: Moon, desc: "Refeição noturna" },
  ];

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Dia */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
            Diário Nutricional
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {new Date().toLocaleDateString("pt-BR", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
        </div>

        <Link href="/capture">
          <Button className="shadow-lg bg-emerald-600 hover:bg-emerald-700 font-semibold gap-1.5 rounded-2xl">
            <Camera className="h-4 w-4" />
            <span className="hidden sm:inline">Fotografar</span> Prato
          </Button>
        </Link>
      </div>

      {/* Card de Metas e Macronutrientes */}
      <MacroRing
        consumedKcal={dayTotals.kcal}
        goalKcal={profile?.kcal_goal || 2000}
        consumedProtein={dayTotals.protein}
        goalProtein={profile?.protein_goal_g || 150}
        consumedCarbs={dayTotals.carbs}
        goalCarbs={profile?.carbs_goal_g || 200}
        consumedFat={dayTotals.fat}
        goalFat={profile?.fat_goal_g || 65}
      />

      {/* Linhas do Diário por Refeição */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Refeições do Dia
        </h2>

        {mealSlots.map((slot) => {
          const slotMeals = meals.filter((m) => m.meal_type === slot.type);
          const slotKcal = slotMeals.reduce((acc, m) => acc + Number(m.total_kcal || 0), 0);
          const Icon = slot.icon;

          return (
            <Card key={slot.type} className="overflow-hidden border-zinc-200/80 dark:border-zinc-800">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                        {slot.label}
                      </h3>
                      <span className="text-[11px] text-zinc-500">
                        {slotMeals.length > 0
                          ? `${slotMeals.length} refeição registrada`
                          : slot.desc}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {slotKcal > 0 && (
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {formatKcal(slotKcal)} kcal
                      </span>
                    )}

                    <Link href="/capture">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-emerald-600">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Lista de Pratos Cadastrados neste Horário */}
                {slotMeals.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
                    {slotMeals.map((meal) => (
                      <Link
                        key={meal.id}
                        href={`/meal/${meal.id}`}
                        className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-850 hover:bg-emerald-500/5 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between transition-all group block"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {meal.meal_items?.map((i) => `${i.detected_name} (${i.used_grams}g)`).join(", ") || "Refeição sem itens"}
                          </div>
                          <div className="text-[10px] text-zinc-500 flex gap-2">
                            <span>P: {formatMacro(meal.total_protein_g)}g</span>
                            <span>C: {formatMacro(meal.total_carbs_g)}g</span>
                            <span>G: {formatMacro(meal.total_fat_g)}g</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {formatKcal(meal.total_kcal)} kcal
                          </span>
                          <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-500 transition-colors" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
