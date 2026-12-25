/* Case library. The sample is fictional. The Quibi case is reconstructed from public reporting (see docs/backtests/quibi.md). */
(function (root) {
  "use strict";
  const I = (low, base, high, evidence, confidence, source) => ({ low, base, high, evidence, confidence, source });

  const SAMPLE = {
    id: "sample",
    name: "Northwind Materials: recycled-content packaging film",
    tag: "Fictional sample",
    summary: "A fictional manufacturer considers a new product line: food-grade packaging film with 50% recycled content, sold to mid-size food brands facing recycled-content targets.",
    settings: { horizon: 10, discount: 10 },
    inputs: {
      market:   I(120000, 150000, 170000, "Secondary research", "Medium", "Industry report on flexible packaging volumes for mid-size food brands (fictional)"),
      growth:   I(3, 6, 9, "Secondary research", "Medium", "Report forecast range; regulation could push the high end"),
      share:    I(3, 7, 11, "Business assumption", "Low", "New entrant; no history in this channel"),
      ramp:     I(3, 4, 6, "Expert input", "Low", "Sales team view: qualification cycles of 12–18 months per brand"),
      price:    I(2700, 3200, 3500, "Expert input", "Medium", "Customer conversations suggest a 5–15% premium over virgin film"),
      gmLaunch: I(10, 18, 24, "Internal data", "Medium", "Pilot line yields"),
      gmScale:  I(24, 30, 35, "Internal data", "Medium", "Cost model at full line utilization"),
      fixed:    I(4, 5, 6, "Internal data", "High", "Dedicated sales team, technical service, certification"),
      invest:   I(22, 25, 30, "Internal data", "High", "Line conversion quote plus launch budget"),
    },
    bottomUp: { year: 3, customers: 40, spend: 650000, note: "Sales can realistically win about 40 brands by year 3, each buying about $650K a year." },
    mustBeTrue: [
      { text: "Food brands will pay a premium for recycled content rather than wait for regulation to force it", confidence: "Low", test: "Signed letters of intent from 3 pilot customers at the target price" },
      { text: "Recycled-content film passes food-contact certification without extra processing steps", confidence: "Medium", test: "Certification test results on pilot-line samples" },
    ],
    gates: [
      { when: "Month 6", evidence: "3 signed pilot customers at ≥ $3,000 per tonne", funding: 4 },
      { when: "Month 12", evidence: "Certification passed; pilot gross margin ≥ 15%", funding: 9 },
      { when: "Month 24", evidence: "Share ≥ 2% and 15+ repeat customers", funding: 12 },
    ],
  };

  const QUIBI = {
    id: "quibi",
    name: "Quibi: short-form premium mobile streaming (back-test)",
    tag: "Back-test · reconstructed",
    summary: "Reconstructed from public reporting before and after the April 2020 launch. Not Quibi's real business case. Inputs marked as my assumption are estimates I added to complete the model; see docs/backtests/quibi.md.",
    settings: { horizon: 5, discount: 12 },
    inputs: {
      market:   I(80000000, 100000000, 120000000, "Business assumption", "Low", "My assumption: US and Canada adult smartphone viewers who could subscribe"),
      growth:   I(0, 2, 4, "Business assumption", "Low", "My assumption"),
      share:    I(2, 16, 20, "Secondary research", "Low", "Reported target: 7.4M paid subscribers in year 1, 16M after year 3 (base = 16M ÷ 100M). Low end is my assumption."),
      ramp:     I(1.5, 2.2, 4, "Secondary research", "Low", "Base of 2.2 years reproduces the reported 7.4M year-1 target on a straight-line ramp"),
      price:    I(60, 72, 96, "Secondary research", "Medium", "Reported price $4.99/month with ads, $7.99 without; base assumes a $6 blend × 12 months"),
      gmLaunch: I(80, 85, 90, "Business assumption", "Low", "My assumption for a subscription app before content costs"),
      gmScale:  I(85, 90, 92, "Business assumption", "Low", "My assumption"),
      fixed:    I(700, 1100, 1400, "Secondary research", "Medium", "Reported year-1 content spend: $1.1B on 175 shows. Assumed to continue; range is my assumption."),
      invest:   I(200, 300, 400, "Business assumption", "Low", "My assumption for technology and launch marketing before revenue"),
    },
    bottomUp: { year: 1, customers: 2000000, spend: 72, note: "Hindsight check: uses a mid-2020 (post-launch) estimate of about 2 million paying subscribers by end of year 1, at $72 a year." },
    mustBeTrue: [
      { text: "People will pay for short premium episodes watched on the go, when free short video already exists", confidence: "Low", test: "Trial-to-paid conversion after the 90-day free trial" },
      { text: "Viewers want this content on phones rather than TVs", confidence: "Low", test: "Share of viewing requests for TV casting in beta" },
    ],
    gates: [
      { when: "Day 90 (end of free trial)", evidence: "Trial-to-paid conversion on track for 7.4M subscribers by year end", funding: 300 },
      { when: "Month 6", evidence: "Paid subscribers ≥ 3.7M (half the year-1 target)", funding: 550 },
    ],
  };

  const BLANK = {
    id: "blank",
    name: "Untitled case",
    tag: "Your case",
    summary: "Describe the opportunity: who the customer is, what you'd sell, and why now.",
    settings: { horizon: 10, discount: 10 },
    inputs: {
      market:   I(80000, 100000, 120000, "Business assumption", "Low", ""),
      growth:   I(2, 5, 8, "Business assumption", "Low", ""),
      share:    I(2, 5, 8, "Business assumption", "Low", ""),
      ramp:     I(3, 4, 5, "Business assumption", "Low", ""),
      price:    I(400, 500, 600, "Business assumption", "Low", ""),
      gmLaunch: I(20, 30, 40, "Business assumption", "Low", ""),
      gmScale:  I(30, 40, 50, "Business assumption", "Low", ""),
      fixed:    I(0.4, 0.5, 0.6, "Business assumption", "Low", ""),
      invest:   I(1.6, 2, 2.4, "Business assumption", "Low", ""),
    },
    bottomUp: { year: 3, customers: 100, spend: 3000, note: "" },
    mustBeTrue: [],
    gates: [],
  };

  const api = { SAMPLE, QUIBI, BLANK, ALL: [SAMPLE, QUIBI] };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BetCases = api;
})(typeof window !== "undefined" ? window : globalThis);
