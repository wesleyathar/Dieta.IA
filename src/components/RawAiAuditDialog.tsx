"use client";

import { Sparkles, Code, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";

interface RawAiAuditDialogProps {
  isOpen: boolean;
  onClose: () => void;
  rawJson: any;
  confidence: number | null;
}

export function RawAiAuditDialog({
  isOpen,
  onClose,
  rawJson,
  confidence,
}: RawAiAuditDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Code className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-white">
                Auditoria da IA (Gemini Vision)
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Confiança global: {Math.round((confidence || 0) * 100)}%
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

        <div className="rounded-2xl bg-zinc-950 p-4 font-mono text-xs text-emerald-400 overflow-y-auto max-h-[350px] border border-zinc-800">
          <pre>{JSON.stringify(rawJson, null, 2)}</pre>
        </div>

        <div className="text-[11px] text-zinc-500 dark:text-zinc-400 space-y-1 bg-zinc-100 dark:bg-zinc-800/50 p-3 rounded-xl border border-zinc-200 dark:border-zinc-700/50">
          <p>
            ℹ️ <strong>Transparência do Sistema:</strong> O Gemini identifica exclusivamente os alimentos visíveis e estima o peso em gramas. Os macronutrientes são calculados localmente via PostgreSQL com base na tabela TACO.
          </p>
        </div>

        <Button onClick={onClose} className="w-full">
          Fechar Auditoria
        </Button>
      </div>
    </div>
  );
}
