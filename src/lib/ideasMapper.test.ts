import { describe, it, expect } from "vitest";
import { mapIdeaToRow, mapRowToIdea, SupabaseIdeaRow } from "./ideasMapper";
import { StartupIdea } from "./types";

describe("Supabase Idea Mapper", () => {
  it("maps StartupIdea to Supabase row and back cleanly", () => {
    const idea: StartupIdea = {
      id: "idea-123",
      track: "vision",
      title: "Construction Material Delays",
      pitch: "Builders lose weeks waiting on steel and cement quotes.",
      targetCustomer: "Mid-size civil contractors in Tier 2 cities",
      currentWorkaround: "Phone calls and WhatsApp PDFs",
      monetization: "Not specified yet",
      problemStatement: "Builders lose weeks waiting on steel and cement quotes.",
      whyNow: "Digital GST invoicing adoption",
      status: "under_review",
      isPublic: true,
      createdAt: "2026-12-16T00:00:00.000Z",
      updatedAt: "2026-12-16T00:00:00.000Z",
    };

    const row = mapIdeaToRow(idea, "user-abc") as SupabaseIdeaRow;
    expect(row.user_id).toBe("user-abc");
    expect(row.is_public).toBe(true);
    expect(row.problem_statement).toBe("Builders lose weeks waiting on steel and cement quotes.");

    const roundTrip = mapRowToIdea(row);
    expect(roundTrip.id).toBe("idea-123");
    expect(roundTrip.track).toBe("vision");
    expect(roundTrip.userId).toBe("user-abc");
    expect(roundTrip.isPublic).toBe(true);
    expect(roundTrip.whyNow).toBe("Digital GST invoicing adoption");
  });
});
