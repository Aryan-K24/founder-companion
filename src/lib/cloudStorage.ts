import { StartupIdea, IdeaStatus } from "./types";
import {
  SEED_IDEAS,
  getStoredIdeas,
  saveIdea,
  getIdeaById,
  deleteIdea,
  updateIdeaStatus,
  getCustomLocalIdeas,
  clearCustomLocalIdeas,
} from "./storage";
import { isSupabaseConfigured } from "./supabase/config";
import { createBrowserSupabaseClient } from "./supabase/client";

export interface WorkspaceLoadResult {
  ideas: StartupIdea[];
  mode: "cloud" | "guest";
  userEmail?: string;
}

export interface SingleIdeaLoadResult {
  idea: StartupIdea | null;
  isOwner: boolean;
  mode: "cloud" | "guest";
}

async function hasActiveSession(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = createBrowserSupabaseClient();
  if (!supabase) return false;
  try {
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session);
  } catch {
    return false;
  }
}

export async function loadWorkspaceIdeas(): Promise<WorkspaceLoadResult> {
  if (!(await hasActiveSession())) {
    return { ideas: getStoredIdeas(), mode: "guest" };
  }

  try {
    const res = await fetch("/api/ideas", { cache: "no-store" });
    if (!res.ok) {
      return { ideas: getStoredIdeas(), mode: "guest" };
    }
    const data = await res.json();
    if (!data.authenticated) {
      return { ideas: getStoredIdeas(), mode: "guest" };
    }

    let cloudIdeas: StartupIdea[] = Array.isArray(data.ideas) ? data.ideas : [];

    // Automatically migrate any guest ideas created before login
    const guestCustoms = getCustomLocalIdeas();
    if (guestCustoms.length > 0) {
      const migrateRes = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideas: guestCustoms }),
      });
      if (migrateRes.ok) {
        clearCustomLocalIdeas();
        const refreshed = await fetch("/api/ideas", { cache: "no-store" });
        if (refreshed.ok) {
          const refreshedData = await refreshed.json();
          cloudIdeas = Array.isArray(refreshedData.ideas) ? refreshedData.ideas : cloudIdeas;
        }
      }
    }

    return {
      ideas: cloudIdeas,
      mode: "cloud",
      userEmail: data.user?.email,
    };
  } catch {
    return { ideas: getStoredIdeas(), mode: "guest" };
  }
}

export async function loadIdeaByIdHybrid(id: string): Promise<SingleIdeaLoadResult> {
  const local = getIdeaById(id) || null;
  if (!isSupabaseConfigured()) {
    return { idea: local, isOwner: true, mode: "guest" };
  }

  const signedIn = await hasActiveSession();
  // Avoid unnecessary network call for local-only guest items when signed out
  if (!signedIn && local) {
    return { idea: local, isOwner: true, mode: "guest" };
  }

  try {
    const res = await fetch(`/api/ideas/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data.idea) {
        return {
          idea: data.idea,
          isOwner: Boolean(data.isOwner),
          mode: "cloud",
        };
      }
    }
  } catch {
    // Fall back to local storage lookup below
  }

  return { idea: local, isOwner: true, mode: "guest" };
}

export async function saveIdeaHybrid(idea: StartupIdea): Promise<"cloud" | "guest"> {
  if (!(await hasActiveSession())) {
    saveIdea(idea);
    return "guest";
  }

  try {
    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea }),
    });
    if (res.ok) {
      return "cloud";
    }
  } catch {
    // Fallback to local guest cache
  }

  saveIdea(idea);
  return "guest";
}

export async function updateIdeaStatusHybrid(id: string, status: IdeaStatus): Promise<void> {
  updateIdeaStatus(id, status);
  if (!(await hasActiveSession())) return;

  try {
    await fetch(`/api/ideas/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  } catch {
    // Non-blocking fallback
  }
}

export async function updateIdeaShareHybrid(id: string, isPublic: boolean): Promise<boolean> {
  if (!(await hasActiveSession())) return false;

  try {
    const res = await fetch(`/api/ideas/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteIdeaHybrid(id: string): Promise<void> {
  deleteIdea(id);
  if (!(await hasActiveSession())) return;

  try {
    await fetch(`/api/ideas/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  } catch {
    // Non-blocking fallback
  }
}

export async function seedCloudSamples(): Promise<StartupIdea[]> {
  if (!(await hasActiveSession())) return [];

  const cloned = SEED_IDEAS.map((sample) => ({
    ...sample,
    id: `${sample.id}-${Date.now()}`,
  }));

  try {
    const res = await fetch("/api/ideas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ideas: cloned }),
    });
    if (res.ok) {
      const data = await res.json();
      return Array.isArray(data.ideas) ? data.ideas : cloned;
    }
  } catch {
    // Ignore
  }
  return [];
}
