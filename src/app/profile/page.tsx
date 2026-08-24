"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Target, Phone, Save, LogOut, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types/database";

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Partial<Profile>>({
    display_name: "",
    phone: "",
    kcal_goal: 2000,
    protein_goal_g: 150,
    carbs_goal_g: 200,
    fat_goal_g: 65,
  });

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push("/auth");
          return;
        }

        setUserEmail(user.email || null);

        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();

        if (data) {
          setProfile(data);
        }
      } catch (err: any) {
        console.error("Erro ao carregar perfil:", err);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado.");

      const { error: updateError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: profile.display_name,
          phone: profile.phone?.trim() || null,
          kcal_goal: Number(profile.kcal_goal) || 2000,
          protein_goal_g: Number(profile.protein_goal_g) || 150,
          carbs_goal_g: Number(profile.carbs_goal_g) || 200,
          fat_goal_g: Number(profile.fat_goal_g) || 65,
        });

      if (updateError) throw updateError;

      setSuccess("Metas e perfil atualizados com sucesso!");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center text-zinc-500 text-xs">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Meu Perfil & Metas
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Configure suas metas nutricionais diárias e integração com WhatsApp
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Card de Dados Pessoais & WhatsApp */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-500" />
              Identificação
            </CardTitle>
            <CardDescription>
              {userEmail ? `Conectado como ${userEmail}` : "Dados da conta"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                Nome de Exibição
              </label>
              <Input
                value={profile.display_name || ""}
                onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                placeholder="Seu nome"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                Telefone WhatsApp (com DDI e DDD)
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                <Input
                  value={profile.phone || ""}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  placeholder="5511999999999"
                  className="pl-10"
                />
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">
                Necessário para analisar refeições enviando fotos direto pelo WhatsApp.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Card de Metas Diárias */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-500" />
              Metas Diárias de Macronutrientes
            </CardTitle>
            <CardDescription>
              Valores de referência para o seu diário
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">
                Meta de Calorias (kcal/dia)
              </label>
              <Input
                type="number"
                value={profile.kcal_goal || ""}
                onChange={(e) => setProfile({ ...profile, kcal_goal: Number(e.target.value) })}
                placeholder="2000"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="text-xs font-semibold text-blue-500 block mb-1">
                  Proteína (g)
                </label>
                <Input
                  type="number"
                  value={profile.protein_goal_g || ""}
                  onChange={(e) => setProfile({ ...profile, protein_goal_g: Number(e.target.value) })}
                  placeholder="150"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-amber-500 block mb-1">
                  Carbos (g)
                </label>
                <Input
                  type="number"
                  value={profile.carbs_goal_g || ""}
                  onChange={(e) => setProfile({ ...profile, carbs_goal_g: Number(e.target.value) })}
                  placeholder="200"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-red-500 block mb-1">
                  Gordura (g)
                </label>
                <Input
                  type="number"
                  value={profile.fat_goal_g || ""}
                  onChange={(e) => setProfile({ ...profile, fat_goal_g: Number(e.target.value) })}
                  placeholder="65"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {success && (
          <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          disabled={saving}
          className="w-full h-12 rounded-2xl font-bold bg-emerald-600 hover:bg-emerald-700"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Salvar Metas
            </>
          )}
        </Button>
      </form>

      <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <Button
          variant="outline"
          onClick={handleLogout}
          className="w-full text-red-500 hover:text-red-600 hover:bg-red-500/10 border-red-500/20"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sair da Conta
        </Button>
      </div>
    </div>
  );
}
