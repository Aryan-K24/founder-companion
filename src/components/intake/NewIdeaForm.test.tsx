import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import NewIdeaForm from "./NewIdeaForm";
import { saveIdea } from "@/lib/storage";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe("NewIdeaForm Component", () => {
  it("keeps the pitch and counts only the active track’s answers", () => {
    render(<NewIdeaForm />);
    fireEvent.change(screen.getByLabelText("Project name"), {
      target: { value: "CreatorFlow" },
    });
    fireEvent.change(screen.getByLabelText("One-line pitch"), {
      target: { value: "Track creator payments" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("2 of 3");
    fireEvent.click(screen.getByRole("button", { name: /I have a vision/i }));
    expect(screen.getByRole("status")).toHaveTextContent("1 of 3");
    fireEvent.click(screen.getByRole("button", { name: /I have an idea/i }));
    expect(screen.getByLabelText("One-line pitch")).toHaveValue(
      "Track creator payments",
    );
  });
  it("renders both track options and defaults to 'I have an Idea'", () => {
    render(<NewIdeaForm />);
    expect(
      screen.getByRole("button", { name: /I have an Idea/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /I have a Vision/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Project name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/One-line pitch/i)).toBeInTheDocument();
  });

  it("switches to 'I have a Vision' track when clicked and displays problem fields", () => {
    render(<NewIdeaForm />);
    const visionTab = screen.getByRole("button", { name: /I have a Vision/i });
    fireEvent.click(visionTab);

    expect(
      screen.getByLabelText(/What problem have you noticed/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Why now/i)).toBeInTheDocument();
  });

  it("shows an error alert if submitted with whitespace-only required fields", async () => {
    render(<NewIdeaForm />);
    const titleInput = screen.getByLabelText(/Project name/i);
    fireEvent.change(titleInput, { target: { value: "   " } });

    const form = titleInput.closest("form");
    if (form) {
      fireEvent.submit(form);
    }

    expect(
      await screen.findByText(/Please provide a title and core description/i),
    ).toBeInTheDocument();
  });

  it("sends full problemStatement text as pitch when Vision track is submitted", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        report: {
          verdict: "VIABLE_WITH_PIVOT",
          verdictHeadline: "Headline",
          executiveSummary: "Summary",
          dealbreakerFlags: [],
          activeCompetitors: [],
          graveyardStartups: [],
          survivalWedge: {
            strategy: "Strat",
            unfairWedge: "Wedge",
            deadlyMistakeToAvoid: "Trap",
            proposedPricingModel: "Free pilot",
          },
          momTestQuestions: [],
          generatedAt: new Date().toISOString(),
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<NewIdeaForm />);
    fireEvent.click(screen.getByRole("button", { name: /I have a Vision/i }));

    fireEvent.change(screen.getByLabelText(/Project name/i), {
      target: { value: "SiteTrack" },
    });
    fireEvent.change(screen.getByLabelText(/What problem have you noticed/i), {
      target: {
        value:
          "Construction contractors waste hours tracking cement deliveries",
      },
    });
    fireEvent.change(screen.getByLabelText(/Who experiences this problem/i), {
      target: { value: "Mid-sized civil contractors" },
    });

    const form = screen.getByLabelText(/Project name/i).closest("form");
    if (form) fireEvent.submit(form);

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const sentBody = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(sentBody.idea.pitch).toBe(
      "Construction contractors waste hours tracking cement deliveries",
    );

    vi.unstubAllGlobals();
  });

  it("clears 'Not specified' placeholder defaults when loading a saved pivot idea", async () => {
    saveIdea({
      id: "pivot-test-123",
      track: "idea",
      title: "StreetWear Resale (Pivot)",
      pitch: "Verified sneaker resale marketplace",
      targetCustomer: "Sneaker collectors",
      currentWorkaround: "Not specified",
      monetization: "Not specified yet",
      status: "under_review",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    window.history.replaceState({}, "", "/idea/new?ideaId=pivot-test-123");
    render(<NewIdeaForm />);

    expect(await screen.findByDisplayValue("StreetWear Resale (Pivot)")).toBeInTheDocument();
    expect(screen.getByLabelText(/Current workaround/i)).toHaveValue("");
    expect(screen.getByLabelText(/Revenue model/i)).toHaveValue("");

    window.history.replaceState({}, "", "/");
  });
});
