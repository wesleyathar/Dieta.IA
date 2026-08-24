"use client";

import { CameraCapture } from "@/components/CameraCapture";
import Link from "next/link";
import { ChevronLeft, Info, ShieldCheck } from "lucide-react";

export default function CapturePage() {
  return (
    <div className="max-w-lg mx-auto space-y-5">
      {/* Voltar */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Voltar ao Diário
        </Link>
      </div>

      <div className="text-center space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Análise de Refeição
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Posicione a câmera sobre o prato de modo a enquadrar todos os alimentos.
        </p>
      </div>

      {/* Componente Central de Captura */}
      <CameraCapture />

      {/* Box de Auditoria e Isenção de Responsabilidade */}
      <div className="p-4 rounded-2xl bg-zinc-100/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 space-y-2">
        <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-200">
          <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>Auditoria e Transparência Nutricional</span>
        </div>
        <p>
          A inteligência artificial do Gemini realiza apenas a estimativa visual de porções em gramas. O cálculo calórico e de macronutrientes é executado deterministicamente com base na Tabela Brasileira de Composição de Alimentos (TACO).
        </p>
        <p className="text-zinc-500">
          ⚠️ <em>Valores aproximados. Não substitui orientação médica ou de nutricionista.</em>
        </p>
      </div>
    </div>
  );
}
