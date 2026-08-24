import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "").trim();

    const supabase = await createServerSupabaseClient();

    let queryBuilder = supabase
      .from("foods")
      .select("*")
      .order("source", { ascending: true }) // TACO prioritária
      .limit(20);

    if (query) {
      // Busca em canonical_name ou aliases
      queryBuilder = queryBuilder.or(`canonical_name.ilike.%${query}%,aliases.cs.{${query.toLowerCase()}}`);
    }

    const { data: foods, error } = await queryBuilder;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ foods: foods || [] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
