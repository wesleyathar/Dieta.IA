import { SupabaseClient } from "@supabase/supabase-js";

export const DAILY_ANALYSIS_LIMIT = 5;

export interface RateLimitResult {
  allowed: boolean;
  count: number;
  remaining: number;
  resetTime: string;
}

/**
 * Valida se o usuário não ultrapassou o limite de 5 análises no dia atual (fuso de Brasília).
 */
export async function checkUserDailyRateLimit(
  supabase: SupabaseClient,
  profileId: string
): Promise<RateLimitResult> {
  // Início do dia no fuso de São Paulo (UTC-3)
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  try {
    const { count, error } = await supabase
      .from("meals")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", profileId)
      .gte("created_at", startOfDay.toISOString());

    if (error) {
      console.warn("Erro ao consultar rate limit no banco, permitindo por resiliência:", error);
      return {
        allowed: true,
        count: 0,
        remaining: DAILY_ANALYSIS_LIMIT,
        resetTime: endOfDay.toISOString(),
      };
    }

    const currentCount = count || 0;
    const remaining = Math.max(0, DAILY_ANALYSIS_LIMIT - currentCount);

    return {
      allowed: currentCount < DAILY_ANALYSIS_LIMIT,
      count: currentCount,
      remaining,
      resetTime: endOfDay.toISOString(),
    };
  } catch (err) {
    console.error("Exceção na checagem de rate limit:", err);
    return {
      allowed: true,
      count: 0,
      remaining: DAILY_ANALYSIS_LIMIT,
      resetTime: endOfDay.toISOString(),
    };
  }
}
