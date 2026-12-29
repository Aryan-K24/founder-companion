import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mapRowToIdea, SupabaseIdeaRow } from "@/lib/ideasMapper";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, idea: null }, { status: 404 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("ideas")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (error.code === "42501") {
      return NextResponse.json({ idea: null }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ idea: null }, { status: 404 });
  }

  const row = data as SupabaseIdeaRow;
  const isOwner = Boolean(user && row.user_id === user.id);

  if (!isOwner && !row.is_public) {
    return NextResponse.json({ idea: null }, { status: 404 });
  }

  return NextResponse.json({
    idea: mapRowToIdea(row),
    isOwner,
  });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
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
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.status === "under_review" || body.status === "active_pursuit" || body.status === "killed") {
    updates.status = body.status;
  }
  if (typeof body.isPublic === "boolean") {
    updates.is_public = body.isPublic;
  }
  if (typeof body.title === "string") {
    updates.title = body.title.trim();
  }
  if (typeof body.pitch === "string") {
    updates.pitch = body.pitch.trim();
  }
  if (body.report !== undefined) {
    updates.report = body.report;
  }

  const { data, error } = await supabase
    .from("ideas")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    if (error.code === "42501") {
      return NextResponse.json({ idea: null }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Idea not found or unauthorized." }, { status: 404 });
  }

  return NextResponse.json({ idea: mapRowToIdea(data as SupabaseIdeaRow) });
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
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
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { error } = await supabase
    .from("ideas")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    if (error.code === "42501") {
      return NextResponse.json({ idea: null }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
