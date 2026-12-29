"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IdeaTrack, StartupIdea } from "@/lib/types";
import { saveIdeaHybrid, loadIdeaByIdHybrid } from "@/lib/cloudStorage";
import {
  Lightbulb,
  Compass,
  Loader2,
  AlertCircle,
  ArrowRight,
  Check,
  CircleDashed,
} from "lucide-react";

const SAMPLE_PRESETS: Record<
  string,
  {
    track: IdeaTrack;
    title: string;
    pitch: string;
    targetCustomer: string;
    currentWorkaround: string;
    monetization: string;
  }
> = {
  cooler: {
    track: "idea",
    title: "Smart Modular Cooler with All-Terrain Wheels",
    pitch:
      "Heavy-duty insulated rolling ice chest with puncture-proof wheels and lockable beverage taps built for outdoor event vendors.",
    targetCustomer:
      "Mobile pop-up bartenders, festival caterers, and weekend campers hauling 30kg of ice.",
    currentWorkaround:
      "Dragging heavy plastic ice boxes by hand or using broken folding carts.",
    monetization: "$299 (~₹24,999) one-time retail SKU or B2B fleet bundles",
  },
  creator: {
    track: "idea",
    title: "AI Invoicing for Freelance Creators",
    pitch:
      "Automated billing audits and international payout collection built for creators with foreign brand sponsors.",
    targetCustomer:
      "Digital creators and YouTube channels earning over $5,000/mo (~₹4L/mo) from international sponsors.",
    currentWorkaround:
      "Manual PayPal billing with 4.5% cross-border fees and delayed wire transfers.",
    monetization: "Flat $19/mo (~₹999/mo in India) plus 0.5% FX fee",
  },
  clinic: {
    track: "idea",
    title: "MicroClinic Patient Queue & Billing",
    pitch:
      "WhatsApp appointment confirmation, queue updates, and automated patient billing for independent solo doctors.",
    targetCustomer:
      "Independent dental and medical clinics seeing 20-50 walk-in patients daily.",
    currentWorkaround:
      "Paper registers and receptionists calling or texting patients manually on personal WhatsApp.",
    monetization: "$29/mo globally (~₹999/mo in India) per clinic",
  },
};

function stripDefaultPlaceholder(value?: string): string {
  const trimmed = value?.trim() || "";
  const lower = trimmed.toLowerCase();
  if (lower === "not specified" || lower === "not specified yet") {
    return "";
  }
  return value || "";
}

export default function NewIdeaForm() {
  const router = useRouter();
  const [track, setTrack] = useState<IdeaTrack>("idea");
  const [loading, setLoading] = useState(false);
  const [progressStep, setProgressStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingIdeaId, setEditingIdeaId] = useState<string | null>(null);
  const [parentIdeaId, setParentIdeaId] = useState<string | undefined>(
    undefined,
  );

  // Form Fields
  const [title, setTitle] = useState("");
  const [pitch, setPitch] = useState("");
  const [targetCustomer, setTargetCustomer] = useState("");
  const [currentWorkaround, setCurrentWorkaround] = useState("");
  const [monetization, setMonetization] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [whyNow, setWhyNow] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;

    const loadInitialParams = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const ideaId = params.get("ideaId");
        const sampleKey = params.get("sample");
        const queryTitle = params.get("title");
        const queryTrack = params.get("track");

        if (queryTrack === "vision" && active) {
          setTrack("vision");
        }

        if (ideaId) {
          const { idea: existing } = await loadIdeaByIdHybrid(ideaId);
          if (existing && active) {
            setEditingIdeaId(existing.id);
            setParentIdeaId(existing.parentIdeaId);
            setTrack(existing.track || "idea");
            setTitle(existing.title || "");
            if (existing.track === "vision") {
              setProblemStatement(
                existing.problemStatement || existing.pitch || "",
              );
              setWhyNow(existing.whyNow || "");
            } else {
              setPitch(existing.pitch || "");
            }
            setTargetCustomer(stripDefaultPlaceholder(existing.targetCustomer));
            setCurrentWorkaround(stripDefaultPlaceholder(existing.currentWorkaround));
            setMonetization(stripDefaultPlaceholder(existing.monetization));
            return;
          }
        }

        if (sampleKey && SAMPLE_PRESETS[sampleKey] && active) {
          const preset = SAMPLE_PRESETS[sampleKey];
          setTrack(preset.track);
          setTitle(preset.title);
          setPitch(preset.pitch);
          setTargetCustomer(preset.targetCustomer);
          setCurrentWorkaround(preset.currentWorkaround);
          setMonetization(preset.monetization);
          return;
        }

        if (queryTitle && active) {
          setTitle(queryTitle);
        }
      } catch {
        // Fallback gracefully
      }
    };

    loadInitialParams();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const effectivePitch =
      track === "vision"
        ? problemStatement.trim() || pitch.trim()
        : pitch.trim();

    // Validation
    if (!title.trim() || !effectivePitch) {
      setError("Please provide a title and core description of your concept.");
      return;
    }
    if (!targetCustomer.trim()) {
      setError("Please specify who the target customer or audience is.");
      return;
    }

    setLoading(true);
    setProgressStep("Gathering verified competitor signals and market data...");

    const id = editingIdeaId || "idea-" + Date.now();
    const nowIso = new Date().toISOString();
    const newIdeaPayload: StartupIdea = {
      id,
      parentIdeaId,
      track,
      title: title.trim(),
      pitch: effectivePitch,
      targetCustomer: targetCustomer.trim(),
      currentWorkaround:
        currentWorkaround.trim() || "Not specified",
      monetization: monetization.trim() || "Not specified yet",
      problemStatement:
        track === "vision" ? problemStatement.trim() : undefined,
      whyNow: track === "vision" ? whyNow.trim() : undefined,
      status: "under_review",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const timer1 = setTimeout(() => {
        setProgressStep(
          "Mapping active market incumbents in Global and Indian regions...",
        );
      }, 1200);

      const timer2 = setTimeout(() => {
        setProgressStep(
          "Cross-referencing historical post-mortems and case studies...",
        );
      }, 2400);

      const timer3 = setTimeout(() => {
        setProgressStep(
          "Synthesizing strategic wedge, unit economics, and customer discovery...",
        );
      }, 3800);

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: newIdeaPayload }),
      });

      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        throw new Error(
          errBody?.error ||
            "Analysis failed. Please check your network or try again.",
        );
      }

      const data = await res.json();
      if (!data.report) {
        throw new Error("Unable to parse analysis report.");
      }

      newIdeaPayload.report = data.report;
      await saveIdeaHybrid(newIdeaPayload);

      router.push(`/idea/${id}/report`);
    } catch (err: unknown) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred.",
      );
      setLoading(false);
    }
  };

  const vision = track === "vision";
  const requiredFields = [
    ["title", "Project name", title],
    vision
      ? ["problemStatement", "Problem", problemStatement]
      : ["pitch", "Pitch", pitch],
    ["targetCustomer", "Audience", targetCustomer],
  ];
  const complete = requiredFields.filter(([, , value]) => value.trim()).length;

  return (
    <div className="concept">
      <aside className="outlook">
        <div className="outlookIntro">
          <span className="eyebrow">New analysis</span>
          <h1>
            {vision ? (
              <>
                What needs <em>to change?</em>
              </>
            ) : (
              <>
                What are you <em>building?</em>
              </>
            )}
          </h1>
          <p>
            {vision
              ? "Start with a problem you’ve seen. You don’t need a solution yet."
              : "Describe your idea to explore competitors, spot risks, and plan your first customer interviews."}
          </p>
        </div>
        <div className="completion">
          <div className="count" role="status">
            Required fields <span>{complete} of 3</span>
          </div>
          <div className="meter" aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <i key={n} className={complete > n ? "done" : ""} />
            ))}
          </div>
          <div className="shortcuts">
            {requiredFields.map(([id, label, value]) => (
              <button
                key={id}
                type="button"
                disabled={loading}
                onClick={() => document.getElementById(id)?.focus()}
                className={value.trim() ? "done" : ""}
              >
                {value.trim() ? (
                  <Check size={14} />
                ) : (
                  <CircleDashed size={13} />
                )}
                {label}
              </button>
            ))}
          </div>
        </div>
      </aside>
      <section className="ideaSheet">
        <div
          className="trackChoice"
          role="group"
          aria-label="Choose a starting point"
        >
          <button
            type="button"
            aria-pressed={!vision}
            disabled={loading}
            onClick={() => setTrack("idea")}
          >
            <Lightbulb size={18} />I have an idea
          </button>
          <button
            type="button"
            aria-pressed={vision}
            disabled={loading}
            onClick={() => setTrack("vision")}
          >
            <Compass size={18} />I have a vision
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="title">Project name</label>
            <input
              id="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CreatorFlow"
              disabled={loading}
            />
          </div>
          <div key={track} className="trackQuestion">
            {vision ? (
              <>
                <label htmlFor="problemStatement">
                  What problem have you noticed?
                </label>
                <textarea
                  id="problemStatement"
                  required
                  rows={3}
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  placeholder="Creators spend hours chasing overdue payments from sponsors."
                  disabled={loading}
                />
              </>
            ) : (
              <>
                <label htmlFor="pitch">One-line pitch</label>
                <textarea
                  id="pitch"
                  required
                  rows={3}
                  value={pitch}
                  onChange={(e) => setPitch(e.target.value)}
                  placeholder="A billing app that reminds sponsors to pay creators on time."
                  disabled={loading}
                />
              </>
            )}
          </div>
          <div>
            <label htmlFor="targetCustomer">
              {vision ? "Who experiences this problem?" : "Who is it for?"}
            </label>
            <input
              id="targetCustomer"
              required
              value={targetCustomer}
              onChange={(e) => setTargetCustomer(e.target.value)}
              placeholder="e.g. Independent creators with brand deals"
              disabled={loading}
            />
          </div>
          <fieldset>
            <legend>
              More context <span>Optional</span>
            </legend>
            <div className="extraFields">
              <div>
                <label htmlFor="currentWorkaround">Current workaround</label>
                <input
                  id="currentWorkaround"
                  value={currentWorkaround}
                  onChange={(e) => setCurrentWorkaround(e.target.value)}
                  placeholder="Spreadsheets and email"
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="monetization">Revenue model</label>
                <input
                  id="monetization"
                  value={monetization}
                  onChange={(e) => setMonetization(e.target.value)}
                  placeholder={
                    vision
                      ? "Optional — e.g. project fee, % cut, or leave blank"
                      : "e.g. One-time sale, 10% commission, project fee, or subscription"
                  }
                  disabled={loading}
                />
              </div>
              {vision && (
                <div className="timing">
                  <label htmlFor="whyNow">Why now?</label>
                  <input
                    id="whyNow"
                    value={whyNow}
                    onChange={(e) => setWhyNow(e.target.value)}
                    placeholder="What makes this a good time to solve it?"
                    disabled={loading}
                  />
                </div>
              )}
            </div>
          </fieldset>
          {error && (
            <div role="alert">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="runConcept bg-zinc-900"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={17} />
                Analyzing…
              </>
            ) : (
              <>
                {vision ? "Analyze vision" : "Analyze idea"}
                <ArrowRight size={18} />
              </>
            )}
          </button>
          {loading && <div aria-live="polite">{progressStep}</div>}
        </form>
      </section>
    </div>
  );
}
