"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IdeaTrack, StartupIdea } from "@/lib/types";
import { saveIdeaHybrid, loadIdeaByIdHybrid } from "@/lib/cloudStorage";
import { Lightbulb, Compass, Loader2, AlertCircle, ArrowRight } from "lucide-react";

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
    targetCustomer: "Mobile pop-up bartenders, festival caterers, and weekend campers hauling 30kg of ice.",
    currentWorkaround: "Dragging heavy plastic ice boxes by hand or using broken folding carts.",
    monetization: "$299 (~₹24,999) one-time retail SKU or B2B fleet bundles",
  },
  creator: {
    track: "idea",
    title: "AI Invoicing for Freelance Creators",
    pitch:
      "Automated invoice auditing and international payout collection built for creators with foreign brand sponsors.",
    targetCustomer: "Digital creators and YouTube channels earning over $5,000/mo (~₹4L/mo) from international sponsors.",
    currentWorkaround: "Manual PayPal invoices with 4.5% cross-border fees and delayed wire transfers.",
    monetization: "Flat $19/mo (~₹999/mo in India) plus 0.5% FX fee",
  },
  clinic: {
    track: "idea",
    title: "MicroClinic Patient Queue & Billing",
    pitch:
      "Lightweight WhatsApp appointment confirmation, queue updates, and automated patient billing for independent solo doctors.",
    targetCustomer: "Independent dental and medical clinics seeing 20-50 walk-in patients daily.",
    currentWorkaround: "Paper registers and receptionists calling or texting patients manually on personal WhatsApp.",
    monetization: "$29/mo globally (~₹999/mo in India) per clinic",
  },
};

export default function NewIdeaForm() {
  const router = useRouter();
  const [track, setTrack] = useState<IdeaTrack>("idea");
  const [loading, setLoading] = useState(false);
  const [progressStep, setProgressStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingIdeaId, setEditingIdeaId] = useState<string | null>(null);
  const [parentIdeaId, setParentIdeaId] = useState<string | undefined>(undefined);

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

        if (ideaId) {
          const { idea: existing } = await loadIdeaByIdHybrid(ideaId);
          if (existing && active) {
            setEditingIdeaId(existing.id);
            setParentIdeaId(existing.parentIdeaId);
            setTrack(existing.track || "idea");
            setTitle(existing.title || "");
            if (existing.track === "vision") {
              setProblemStatement(existing.problemStatement || existing.pitch || "");
              setWhyNow(existing.whyNow || "");
            } else {
              setPitch(existing.pitch || "");
            }
            setTargetCustomer(existing.targetCustomer || "");
            setCurrentWorkaround(existing.currentWorkaround || "");
            setMonetization(existing.monetization || "");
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
      track === "vision" ? (problemStatement.trim() || pitch.trim()) : pitch.trim();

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
      currentWorkaround: currentWorkaround.trim() || "Manual effort / Excel spreadsheets",
      monetization: monetization.trim() || "Not specified yet",
      problemStatement: track === "vision" ? problemStatement.trim() : undefined,
      whyNow: track === "vision" ? whyNow.trim() : undefined,
      status: "under_review",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      const timer1 = setTimeout(() => {
        setProgressStep("Mapping active market incumbents in Global and Indian regions...");
      }, 1200);

      const timer2 = setTimeout(() => {
        setProgressStep("Cross-referencing historical post-mortems and case studies...");
      }, 2400);

      const timer3 = setTimeout(() => {
        setProgressStep("Synthesizing strategic wedge, unit economics, and customer discovery...");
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
          errBody?.error || "Analysis failed. Please check your network or try again."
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
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Track Selection Switcher */}
      <div
        role="tablist"
        aria-label="Select starting point"
        className="mb-8 grid grid-cols-2 gap-3 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={track === "idea"}
          aria-controls="track-panel"
          onClick={() => setTrack("idea")}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all ${
            track === "idea"
              ? "bg-zinc-900 text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
          }`}
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          <span>I have an Idea</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={track === "vision"}
          aria-controls="track-panel"
          onClick={() => setTrack("vision")}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all ${
            track === "vision"
              ? "bg-zinc-900 text-white shadow-2xs"
              : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
          }`}
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>I have a Vision</span>
        </button>
      </div>

      {/* Form Container */}
      <div
        id="track-panel"
        role="tabpanel"
        className="rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-xs sm:p-9"
      >
        <div className="mb-7 pb-6 border-b border-zinc-100">
          <h2 className="font-display text-xl font-bold text-zinc-950">
            {track === "idea"
              ? "Stress-Test a Specific Product Concept"
              : "Explore an Observed Industry Headache"}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-zinc-600">
            {track === "idea"
              ? "Detail your product vision. We will cross-reference live competitors across Global and Indian markets, audit past post-mortems, and identify market entry wedges."
              : "Describe the observed friction point. We will analyze why existing workarounds fall short and synthesize viable beachhead entry angles."}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Concept Name */}
          <div>
            <label
              htmlFor="title"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Working Title or Project Name *
            </label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Modern Cooler with Built-in Wheels, DogPals Community, CreatorFlow"
              disabled={loading}
              className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
            />
          </div>

          {/* Track-Specific Questions */}
          {track === "vision" ? (
            <>
              <div>
                <label
                  htmlFor="problemStatement"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
                >
                  The Observed Headache *
                </label>
                <textarea
                  id="problemStatement"
                  required
                  rows={3}
                  value={problemStatement}
                  onChange={(e) => setProblemStatement(e.target.value)}
                  placeholder="What is broken, frustratingly slow, or unnecessarily expensive today?"
                  disabled={loading}
                  className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>

              <div>
                <label
                  htmlFor="whyNow"
                  className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
                >
                  Why Now? What has changed?
                </label>
                <input
                  id="whyNow"
                  type="text"
                  value={whyNow}
                  onChange={(e) => setWhyNow(e.target.value)}
                  placeholder="e.g. Advancements in roto-molded insulation, new regulatory shifts, remote work expansion"
                  disabled={loading}
                  className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
            </>
          ) : (
            <div>
              <label
                htmlFor="pitch"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                The Pitch (One-liner) *
              </label>
              <textarea
                id="pitch"
                required
                rows={3}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="What does the product do in plain English, and what is its primary benefit?"
                disabled={loading}
                className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
              />
            </div>
          )}

          {/* Target Customer */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="targetCustomer"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
              >
                Target Customer (Who buys?) *
              </label>
              <span className="text-[11px] text-zinc-500 font-medium">Avoid generic answers like &ldquo;Everyone&rdquo;</span>
            </div>
            <input
              id="targetCustomer"
              type="text"
              required
              value={targetCustomer}
              onChange={(e) => setTargetCustomer(e.target.value)}
              placeholder="e.g. Weekend campers carrying 20kg gear, Solo boutique design agencies"
              disabled={loading}
              className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
            />
          </div>

          {/* Current Workaround */}
          <div>
            <label
              htmlFor="currentWorkaround"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Current Workaround (How is it handled today?)
            </label>
            <input
              id="currentWorkaround"
              type="text"
              value={currentWorkaround}
              onChange={(e) => setCurrentWorkaround(e.target.value)}
              placeholder="e.g. Dragging heavy boxes, multiple trips with cheap bags, Excel sheets"
              disabled={loading}
              className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
            />
          </div>

          {/* Monetization Model */}
          <div>
            <label
              htmlFor="monetization"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-700"
            >
              Planned Revenue Model
            </label>
            <input
              id="monetization"
              type="text"
              value={monetization}
              onChange={(e) => setMonetization(e.target.value)}
              placeholder="e.g. Direct-to-consumer at $199 / ₹16,500 with 55% margin, $49/mo (~₹3,999/mo) subscription"
              disabled={loading}
              className="mt-2 block w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 shadow-2xs placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-zinc-900"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Market Landscape...</span>
                </>
              ) : (
                <>
                  <span>Validate Concept & Run Intelligence Report</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>

          {/* Live Progress Stage Announcement (ARIA live region) */}
          {loading && (
            <div
              aria-live="polite"
              className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-center text-xs font-semibold text-zinc-900 shadow-2xs"
            >
              <div className="flex items-center justify-center gap-2.5">
                <span className="h-2 w-2 animate-ping rounded-full bg-emerald-600" />
                <span>{progressStep}</span>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
