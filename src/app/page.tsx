"use client";
import { useState } from "react";
import Field from "@/components/home/Field";
import Container from "@/components/layout/Container";
import Link from "next/link";
import Orbit from "@/components/home/Orbit";

import ProductPreview from "@/components/home/ProductPreview";
import {
  Lightbulb,
  Compass,
  ArrowRight,
  History,
  HelpCircle,
  Globe2,
  Target,
  FileText,
  Zap,
} from "lucide-react";

export default function HomePage() {
  const [tab, select] = useState("verdict");
  return (
    <div className="homeMotion">
      <section className="original">
        <Field />
        <div className="world" id="world">
          <div className="intro">
            <span>Sample report</span>
            <h2>
              See your market
              <br />
              from a wider angle.
            </h2>
          </div>
          <div className="field">
            <Orbit />
          </div>
        </div>
        <Container className="flex flex-col items-center text-center">
          <div className="reportShell" id="sample" tabIndex={-1}>
            <ProductPreview activeTab={tab} setActiveTab={select} />
          </div>
        </Container>
      </section>

      {/* BENTO GRID FEATURE SHOWCASE */}
      <section className="relative border-y border-slate-200 bg-white py-16 sm:py-24">
        <Container>
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Research method
            </span>
            <h2 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              What your report covers
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Compare alternatives, study past failures, and plan the first
              customer interviews.
            </p>
          </div>

          {/* 4-Box Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bento Box 1: Dual Market Radar (Span 2) */}
            <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/50 p-7 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                    <Globe2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Competitors in India and abroad
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Parallel search across domestic and international
                      ecosystems
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                  Global + India
                </span>
              </div>

              <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-600">
                Most tools only search Silicon Valley startups. Founder
                Companion maps both international market leaders (like Yeti,
                Stripe, Deel) and Indian domestic incumbents (like Milton,
                Razorpay, Practo) to evaluate real unit economics and local
                distribution moats.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <span className="font-bold text-slate-900 block">
                    🌐 Global Incumbents
                  </span>
                  <span className="text-slate-600 text-[11px] mt-0.5 block">
                    Distribution moats, enterprise compliance & global pricing
                    scale.
                  </span>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
                  <span className="font-bold text-amber-950 block">
                    🇮🇳 Indian Market Leaders
                  </span>
                  <span className="text-amber-900/90 text-[11px] mt-0.5 block">
                    Tier 1–3 retail density, price sensitivity & domestic supply
                    chains.
                  </span>
                </div>
              </div>
            </div>

            {/* Bento Box 2: Why similar startups failed (Span 1) */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs mb-4">
                  <History className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Why similar startups failed
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                  Scours archives of failed venture-backed startups and
                  crowdfunded projects. Uncovers exact capital burned, customer
                  churn metrics, and fatal traps.
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-[11px] text-rose-950 font-medium">
                Example: Coolest Cooler burned $13M (~₹108 Cr) on custom
                electric motors and mold tooling before bankruptcy.
              </div>
            </div>

            {/* Bento Box 3: The Mom Test Behavioral Discovery (Span 1) */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-7 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs mb-4">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Customer interviews
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
                  Formulates non-leading interview questions based on Rob
                  Fitzpatrick&apos;s customer discovery framework. Never ask
                  &ldquo;Would you buy?&rdquo;—interrogate past actions.
                </p>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200 bg-white p-3 text-[11px] text-slate-800 font-medium">
                Generates verbatim prompts to ask customers tomorrow morning
                without revealing your solution.
              </div>
            </div>

            {/* Bento Box 4: Asymmetric Wedge Synthesizer (Span 2) */}
            <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/50 p-7 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Underserved customers
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    How newcomers bypass entrenched incumbents
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs sm:text-sm leading-relaxed text-slate-600">
                You cannot out-spend market leaders on paid ads or out-scale
                them on Day 1. Founder Companion pinpoints underserved customer
                niches where incumbents are too bulky or slow to compete, giving
                you a defensible beachhead.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-800">
                  Targeted Customer Micro-Niches
                </span>
                <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-800">
                  Sustainable Unit Economics & Pricing
                </span>
                <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-800">
                  Defensible Beachhead Wedge
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* TWO STARTING PATHWAYS */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-24">
        <Container>
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Two Ways to Begin
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Whether you already have a product solution in mind or you
              observed an acute industry problem.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Link
              href="/idea/new"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 p-8 transition-all hover:border-slate-900 hover:bg-white hover:shadow-md"
            >
              <div>
                <div className="mb-4 inline-flex rounded-xl bg-slate-200 p-3 text-slate-900">
                  <Lightbulb className="h-6 w-6" aria-hidden="true" />
                </div>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Solution-Driven Track
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  &ldquo;I have a concrete Idea&rdquo;
                </h3>
                <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                  You already know what you plan to build. Input your target
                  audience, current customer workarounds, and monetization model
                  to discover blind spots and competitive moats.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:underline">
                Stress-test concrete idea &rarr;
              </span>
            </Link>

            <Link
              href="/idea/new?track=vision"
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 p-8 transition-all hover:border-slate-900 hover:bg-white hover:shadow-md"
            >
              <div>
                <div className="mb-4 inline-flex rounded-xl bg-slate-200 p-3 text-slate-900">
                  <Compass className="h-6 w-6" aria-hidden="true" />
                </div>
                <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Problem-Driven Track
                </span>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  &ldquo;I have an observed Problem&rdquo;
                </h3>
                <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                  You spotted an acute industry friction point but don&apos;t
                  know the software shape yet. Explore market gaps and discover
                  viable business model pathways.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 group-hover:underline">
                Explore problem space &rarr;
              </span>
            </Link>
          </div>
        </Container>
      </section>

      {/* HIGH TRUST FAQ SECTION */}
      <section className="py-16 sm:py-24">
        <Container className="max-w-4xl">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Questions & Transparency
            </span>
            <h2 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Everything you need to know about our research methodology and
              data verification.
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <h4 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-slate-500 shrink-0" />
                How does Founder Companion avoid AI hallucinations in competitor
                research?
              </h4>
              <p className="mt-2 pl-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                The full app searches for competitors and published case
                studies. Check the linked sources before relying on a finding.
                This preview uses a built-in example.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <h4 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-slate-500 shrink-0" />
                Why is dual Global and Indian market intelligence important?
              </h4>
              <p className="mt-2 pl-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                Early-stage founders often benchmark only against US-based
                unicorns (like Stripe or Yeti) while ignoring local market
                dynamics and domestic giants (like Razorpay, Milton, or Practo).
                Founder Companion analyzes both global market leaders and
                regional incumbents to provide realistic unit economics and
                distribution channels.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <h4 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <Target className="h-4 w-4 text-slate-500 shrink-0" />
                What is &ldquo;The Mom Test&rdquo; and why is it included in
                every report?
              </h4>
              <p className="mt-2 pl-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                Created by Rob Fitzpatrick, <em>The Mom Test</em> is the gold
                standard for startup customer discovery. Most founders ask
                &ldquo;Would you buy this?&rdquo; which produces false positives
                because people are polite. Founder Companion generates questions
                that interrogate past behavioral commitments, financial
                spending, and actual headaches.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <h4 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-500 shrink-0" />
                Does this work for physical hardware and consumer products?
              </h4>
              <p className="mt-2 pl-6 text-xs sm:text-sm leading-relaxed text-slate-600">
                Yes. Founder Companion includes specialized domain intelligence
                for physical hardware, consumer gear, and manufacturing
                concepts. It audits tooling mold costs, dimensional freight
                weight penalties, minimum order quantities (MOQs), and consumer
                replacement cycles alongside software metrics.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* FINAL CALL TO ACTION (Obsidian Card) */}
      <section className="pb-20">
        <Container>
          <div className="closingCard rounded-2xl border p-8 sm:p-14 text-center">
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Stop guessing. <em>Validate your concept.</em>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-xs sm:text-base text-slate-300 leading-relaxed">
              Compare your idea with existing products and decide which
              assumptions to test first.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/idea/new"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-md transition-all hover:bg-slate-100"
              >
                <span>Start Free Analysis</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/workspace"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
              >
                <span>Explore Workspace</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>
      <p className="pb-6 text-center text-xs text-slate-500">
        Globe adapted from Natural Earth and{" "}
        <a href="https://www.geonames.org/" className="underline">
          GeoNames
        </a>{" "}
        ·{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          className="underline"
        >
          CC BY 4.0
        </a>
      </p>
    </div>
  );
}
