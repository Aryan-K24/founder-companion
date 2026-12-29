import { describe, it, expect } from "vitest";
import { detectProductCategory, generateFallbackReport } from "./ai";

describe("AI Engine Resilience & Fallback (FE-07)", () => {
  it("accurately classifies construction, marketplace, hardware, and SaaS without forcing SaaS on everything", () => {
    expect(
      detectProductCategory(
        "SiteTrack Construction Supply: Small residential construction contractors waste hours tracking cement and steel deliveries"
      )
    ).toBe("construction_real_estate");

    expect(
      detectProductCategory(
        "StreetWear Resale India: Peer-to-peer sneaker marketplace with escrow verification"
      )
    ).toBe("marketplace_service");

    expect(
      detectProductCategory(
        "Smart Modular Cooler with All-Terrain Wheels and insulated cooler chest"
      )
    ).toBe("physical_hardware");

    expect(
      detectProductCategory(
        "Solo Video SaaS: Automatic caption generator web app for creators"
      )
    ).toBe("software_saas");
  });

  it("generates a structured report matching the required schema even when offline", () => {
    const report = generateFallbackReport({
      title: "Solo Video SaaS",
      pitch: "Automatic caption generator for reels",
      targetCustomer: "Content Creators",
      currentWorkaround: "CapCut manual typing",
      monetization: "$15/month",
    });

    expect(report).toBeDefined();
    expect(report.verdict).toBeDefined();
    expect(["DEAD_ON_ARRIVAL", "HIGH_RISK", "VIABLE_WITH_PIVOT", "COMPELLING_WEDGE"]).toContain(
      report.verdict
    );
    expect(report.dealbreakerFlags.length).toBeGreaterThan(0);
    expect(report.activeCompetitors.length).toBeGreaterThan(0);
    expect(report.graveyardStartups.length).toBeGreaterThan(0);
    expect(report.survivalWedge.unfairWedge).toBeDefined();
    expect(report.momTestQuestions.length).toBeGreaterThan(0);
    expect(report.isMockFallback).toBe(true);
  });

  it("returns marketplace_service and commerce_retail fallback reports without forcing SaaS or leaking 'Not specified'", () => {
    const marketplaceReport = generateFallbackReport({
      title: "StreetWear Resale India",
      pitch: "Peer-to-peer sneaker resale marketplace with escrow authentication",
      targetCustomer: "Not specified",
      currentWorkaround: "Not specified",
      monetization: "Not specified yet",
    });

    expect(marketplaceReport.productCategory).toBe("marketplace_service");
    expect(marketplaceReport.survivalWedge.proposedPricingModel).toContain("Global Rate:");
    expect(marketplaceReport.survivalWedge.proposedPricingModel).toContain("India Rate:");
    expect(marketplaceReport.survivalWedge.unfairWedge).not.toContain("Not specified");
    expect(marketplaceReport.executiveSummary).not.toContain("undefined");

    const retailReport = generateFallbackReport({
      title: "PureRoast D2C",
      pitch: "D2C specialty coffee brand with online ecommerce drops",
      targetCustomer: "Office coffee drinkers",
      currentWorkaround: "Not specified",
      monetization: "Not specified yet",
    });

    expect(retailReport.productCategory).toBe("commerce_retail");
    expect(retailReport.survivalWedge.unfairWedge).not.toContain("Not specified");
    expect(retailReport.survivalWedge.proposedPricingModel).toContain("AOV");

    const defaultSaasReport = generateFallbackReport({
      title: "WorkflowPilot AI",
      pitch: "Internal automation dashboard for small accounting offices",
      targetCustomer: "Small accounting offices",
      currentWorkaround: "Not specified",
      monetization: "Not specified yet",
    });

    expect(defaultSaasReport.productCategory).toBe("software_saas");
    expect(defaultSaasReport.survivalWedge.unfairWedge).not.toContain("Not specified");
  });
});
