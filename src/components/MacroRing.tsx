"use client";

import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";
import { formatKcal, formatMacro } from "@/lib/utils";
import { Flame, Beef, Wheat, Droplets } from "lucide-react";

interface MacroRingProps {
  consumedKcal: number;
  goalKcal?: number;
  consumedProtein: number;
  goalProtein?: number;
  consumedCarbs: number;
  goalCarbs?: number;
  consumedFat: number;
  goalFat?: number;
}

export function MacroRing({
  consumedKcal = 0,
  goalKcal = 2000,
  consumedProtein = 0,
  goalProtein = 150,
  consumedCarbs = 0,
  goalCarbs = 200,
  consumedFat = 0,
  goalFat = 65,
}: MacroRingProps) {
  const remainingKcal = Math.max(0, goalKcal - consumedKcal);
  const kcalPercent = Math.min(100, Math.round((consumedKcal / goalKcal) * 100));

  return (
    <Card className="overflow-hidden border-emerald-500/20 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent">
      <CardContent className="p-5">
        {/* Cabeçalho de Calorias */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Energia do Dia
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                {formatKcal(consumedKcal)}
              </span>
              <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                / {goalKcal} kcal
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Restante</span>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {formatKcal(remainingKcal)} kcal
            </div>
          </div>
        </div>

        {/* Barra de Calorias */}
        <div className="space-y-1.5 mb-6">
          <Progress value={consumedKcal} max={goalKcal} indicatorColor="bg-emerald-500" className="h-3" />
          <div className="flex justify-between text-[11px] text-zinc-500 font-medium">
            <span>{kcalPercent}% atingido</span>
            <span>Meta: {goalKcal} kcal</span>
          </div>
        </div>

        {/* Grid dos 3 Macronutrientes */}
        <div className="grid grid-cols-3 gap-3">
          {/* Proteína */}
          <div className="rounded-xl bg-blue-500/10 dark:bg-blue-500/15 p-3 border border-blue-500/20">
            <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 mb-1">
              <Beef className="h-4 w-4" />
              <span className="text-xs font-bold">Proteína</span>
            </div>
            <div className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
              {formatMacro(consumedProtein)}g
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2">
              Meta: {goalProtein}g
            </div>
            <Progress
              value={consumedProtein}
              max={goalProtein}
              indicatorColor="bg-blue-500"
              className="h-1.5 bg-blue-200/50 dark:bg-blue-950/50"
            />
          </div>

          {/* Carboidratos */}
          <div className="rounded-xl bg-amber-500/10 dark:bg-amber-500/15 p-3 border border-amber-500/20">
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1">
              <Wheat className="h-4 w-4" />
              <span className="text-xs font-bold">Carbos</span>
            </div>
            <div className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
              {formatMacro(consumedCarbs)}g
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2">
              Meta: {goalCarbs}g
            </div>
            <Progress
              value={consumedCarbs}
              max={goalCarbs}
              indicatorColor="bg-amber-500"
              className="h-1.5 bg-amber-200/50 dark:bg-amber-950/50"
            />
          </div>

          {/* Gordura */}
          <div className="rounded-xl bg-red-500/10 dark:bg-red-500/15 p-3 border border-red-500/20">
            <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 mb-1">
              <Droplets className="h-4 w-4" />
              <span className="text-xs font-bold">Gordura</span>
            </div>
            <div className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
              {formatMacro(consumedFat)}g
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-2">
              Meta: {goalFat}g
            </div>
            <Progress
              value={consumedFat}
              max={goalFat}
              indicatorColor="bg-red-500"
              className="h-1.5 bg-red-200/50 dark:bg-red-950/50"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
