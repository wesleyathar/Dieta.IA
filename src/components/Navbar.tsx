"use client";

import Link from "next/link";
import { UtensilsCrossed, Sparkles, User, Camera, History, PlusCircle } from "lucide-react";
import { Button } from "./ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
                Prato Macro
              </span>
              <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                TACO
              </span>
            </div>
          </div>
        </Link>

        <div className="flex items-center space-x-2">
          <Link href="/capture">
            <Button size="sm" className="hidden sm:inline-flex items-center gap-1.5 shadow-sm">
              <Camera className="h-4 w-4" />
              <span>Fotografar Prato</span>
            </Button>
          </Link>
          <Link href="/profile">
            <Button variant="ghost" size="icon" className="rounded-full">
              <User className="h-5 w-5 text-zinc-600 dark:text-zinc-400" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
