import { AnalysisReport, IdeaStatus, IdeaTrack, StartupIdea } from "./types";

export interface SupabaseIdeaRow {
  id: string;
  user_id: string;
  parent_idea_id: string | null;
  track: string;
  title: string;
  pitch: string;
  target_customer: string;
  current_workaround: string;
  monetization: string;
  problem_statement: string | null;
  why_now: string | null;
  status: string;
  report: AnalysisReport | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export function mapRowToIdea(row: SupabaseIdeaRow): StartupIdea {
  return {
    id: row.id,
    userId: row.user_id,
    parentIdeaId: row.parent_idea_id ?? undefined,
    track: (row.track === "vision" ? "vision" : "idea") as IdeaTrack,
    title: row.title,
    pitch: row.pitch,
    targetCustomer: row.target_customer,
    currentWorkaround: row.current_workaround,
    monetization: row.monetization,
    problemStatement: row.problem_statement ?? undefined,
    whyNow: row.why_now ?? undefined,
    status: (
      row.status === "active_pursuit" || row.status === "killed"
        ? row.status
        : "under_review"
    ) as IdeaStatus,
    report: row.report ?? undefined,
    isPublic: row.is_public,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapIdeaToRow(idea: StartupIdea, userId: string): Omit<SupabaseIdeaRow, "created_at" | "updated_at"> & {
  created_at?: string;
  updated_at: string;
} {
  return {
    id: idea.id,
    user_id: userId,
    parent_idea_id: idea.parentIdeaId ?? null,
    track: idea.track,
    title: idea.title,
    pitch: idea.pitch,
    target_customer: idea.targetCustomer,
    current_workaround: idea.currentWorkaround,
    monetization: idea.monetization,
    problem_statement: idea.problemStatement ?? null,
    why_now: idea.whyNow ?? null,
    status: idea.status,
    report: idea.report ?? null,
    is_public: Boolean(idea.isPublic),
    created_at: idea.createdAt || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}
