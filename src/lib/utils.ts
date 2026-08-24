import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMacro(value: number, decimals: number = 1): string {
  return Number(value || 0).toFixed(decimals);
}

export function formatKcal(value: number): string {
  return Math.round(value || 0).toString();
}

export function formatDateBR(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatTimeBR(dateString: string): string {
  const d = new Date(dateString);
  return d.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getMealTypeLabel(mealType: string): string {
  const map: Record<string, string> = {
    breakfast: 'Café da Manhã',
    lunch: 'Almoço',
    dinner: 'Jantar',
    snack: 'Lanche',
  };
  return map[mealType] || 'Refeição';
}
