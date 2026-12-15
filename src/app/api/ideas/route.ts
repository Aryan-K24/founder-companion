import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mapIdeaToRow, mapRowToIdea, SupabaseIdeaRow } from "@/lib/ideasMapper";
import { StartupIdea } from "@/lib/types";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      authenticated: false,
      ideas: [],
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({
      configured: true,
      authenticated: false,
      ideas: [],
    });
  }

  const { data, error } = await supabase
    .from("ideas")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const ideas = ((data ?? []) as SupabaseIdeaRow[]).map(mapRowToIdea);

  return NextResponse.json({
    configured: true,
    authenticated: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.user_metadata?.full_name ?? null,
    },
    ideas,
  });
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Cloud database is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const incomingList: StartupIdea[] = Array.isArray(body?.ideas)
    ? body.ideas
    : body?.idea
      ? [body.idea]
      : [];

  if (incomingList.length === 0) {
    return NextResponse.json(
      { error: "At least one idea payload is required." },
      { status: 400 }
    );
  }

  const rows = incomingList.map((item) => mapIdeaToRow(item, user.id));
  const { data, error } = await supabase
    .from("ideas")
    .upsert(rows, { onConflict: "id" })
    .select("*");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const savedIdeas = ((data ?? []) as SupabaseIdeaRow[]).map(mapRowToIdea);
  return NextResponse.json({
    idea: savedIdeas[0] ?? null,
    ideas: savedIdeas,
  });
}
