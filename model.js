/* BetSizer model: pure functions, no DOM. Works in the browser (window.BetModel) and in Node (module.exports). */
(function (root) {
  "use strict";

  /* Each uncertain input. better: which end is good for the case. */
  const DEFS = [
    { key: "market", label: "Addressable market", unit: "units / year", kind: "count", better: "high",
      help: "Customers or units per year you could realistically sell into (the serviceable market, not the whole industry)." },
    { key: "growth", label: "Market growth", unit: "% / year", kind: "pct", better: "high",
      help: "How fast that addressable market grows each year." },
    { key: "share", label: "Peak market share", unit: "%", kind: "pct", better: "high",
      help: "The share you expect to hold once the product is fully ramped." },
    { key: "ramp", label: "Years to reach peak share", unit: "years", kind: "years", better: "low",
      help: "How long adoption takes. Share grows in a straight line until it reaches the peak." },
    { key: "price", label: "Price per unit", unit: "$", kind: "money", better: "high",
      help: "Average selling price per unit (what customers are willing to pay)." },
    { key: "gmLaunch", label: "Gross margin at launch", unit: "%", kind: "pct", better: "high",
      help: "Margin at low volume, in the first year." },
    { key: "gmScale", label: "Gross margin at scale", unit: "%", kind: "pct", better: "high",
      help: "Margin once you reach peak share. It moves from the launch margin to this as volume grows." },
    { key: "fixed", label: "Annual fixed costs", unit: "$M / year", kind: "musd", better: "low",
      help: "Sales, marketing, support and overhead that don't scale with volume." },
    { key: "invest", label: "Upfront investment", unit: "$M", kind: "musd", better: "low",
      help: "Capital and launch spend before the first sale (year 0)." },
  ];
  const DEF = Object.fromEntries(DEFS.map((d) => [d.key, d]));

  /* Pick one value per input for a scenario. */
  function valuesFor(inputs, scenario) {
    const v = {};
    for (const d of DEFS) {
      const a = inputs[d.key];
      if (scenario === "base") v[d.key] = a.base;
      else if (scenario === "cautious") v[d.key] = d.better === "high" ? a.low : a.high;
      else v[d.key] = d.better === "high" ? a.high : a.low;
    }
    return v;
  }

  /* Year-by-year projection. Percent inputs are stored as percentages (8 = 8%). Money: price in $, fixed/invest in $M. */
  function project(v, settings) {
    const H = Math.max(1, Math.round(settings.horizon));
    const ramp = Math.max(0.1, v.ramp);
    const years = [];
    for (let t = 1; t <= H; t++) {
      const progress = Math.min(1, t / ramp);
      const market = v.market * Math.pow(1 + v.growth / 100, t - 1);
      const share = (v.share / 100) * progress;
      const units = market * share;
      const revenue = (units * v.price) / 1e6;
      const gm = (v.gmLaunch + (v.gmScale - v.gmLaunch) * progress) / 100;
      const cash = revenue * gm - v.fixed;
      years.push({ t, market, share, units, revenue, gm, cash });
    }
    return { invest: v.invest, years };
  }

  function cashFlows(p) { return [-p.invest, ...p.years.map((y) => y.cash)]; }

  function npvOf(flows, ratePct) {
    const r = ratePct / 100;
    return flows.reduce((s, cf, t) => s + cf / Math.pow(1 + r, t), 0);
  }

  /* IRR by bisection; null when there is no sign change in [-99%, 1000%]. */
  function irrOf(flows) {
    const f = (r) => flows.reduce((s, cf, t) => s + cf / Math.pow(1 + r, t), 0);
    let lo = -0.99, hi = 10, flo = f(lo), fhi = f(hi);
    if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) return null;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2, fm = f(mid);
      if (Math.abs(fm) < 1e-10) return mid * 100;
      if (flo * fm < 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
    }
    return ((lo + hi) / 2) * 100;
  }

  /* Years until cumulative undiscounted cash turns positive (interpolated); null if never within horizon. */
  function paybackOf(flows) {
    let cum = flows[0];
    if (cum >= 0) return 0;
    for (let t = 1; t < flows.length; t++) {
      const prev = cum;
      cum += flows[t];
      if (cum >= 0) return t - 1 + (flows[t] ? -prev / flows[t] : 0);
    }
    return null;
  }

  function evaluate(v, settings) {
    const p = project(v, settings);
    const flows = cashFlows(p);
    let cum = 0;
    const cumulative = flows.map((cf) => (cum += cf));
    return {
      projection: p, flows, cumulative,
      npv: npvOf(flows, settings.discount),
      irr: irrOf(flows),
      payback: paybackOf(flows),
      peakRevenue: Math.max(...p.years.map((y) => y.revenue)),
      minCumulative: Math.min(...cumulative),
    };
  }

  /* NPV swing when each input moves across its range, others at base. Sorted by swing, largest first. */
  function tornado(inputs, settings) {
    const base = valuesFor(inputs, "base");
    const baseNpv = evaluate(base, settings).npv;
    const rows = DEFS.map((d) => {
      const a = inputs[d.key];
      const atLow = evaluate({ ...base, [d.key]: a.low }, settings).npv;
      const atHigh = evaluate({ ...base, [d.key]: a.high }, settings).npv;
      return { key: d.key, label: d.label, low: a.low, high: a.high, atLow, atHigh,
        swing: Math.abs(atHigh - atLow), worst: Math.min(atLow, atHigh), best: Math.max(atLow, atHigh) };
    }).filter((r) => r.swing > 1e-9);
    rows.sort((x, y) => y.swing - x.swing);
    return { baseNpv, rows };
  }

  /* Value of one input (others at base) where NPV = 0. */
  const BREAKEVEN_KEYS = ["share", "price", "market", "ramp", "gmScale", "fixed", "invest"];
  function breakeven(inputs, settings, key) {
    const base = valuesFor(inputs, "base");
    const d = DEF[key];
    const f = (x) => evaluate({ ...base, [key]: x }, settings).npv;
    const b = base[key];
    const range = inputs[key];
    let lo, hi;
    if (key === "ramp") { lo = 0.1; hi = Math.max(50, b * 20); }
    else if (d.kind === "pct") { lo = 0; hi = key === "share" ? 100 : 100; }
    else { lo = 0; hi = Math.max(Math.abs(b) * 50, 1e-6, range.high * 50); }
    const flo = f(lo), fhi = f(hi);
    let value = null, status;
    if (flo * fhi > 0) {
      // No root: either always positive or always negative across the search interval.
      status = flo > 0 ? "always" : "never";
    } else {
      let a = lo, c = hi, fa = flo;
      for (let i = 0; i < 200; i++) {
        const m = (a + c) / 2, fm = f(m);
        if (fa * fm <= 0) c = m; else { a = m; fa = fm; }
      }
      value = (a + c) / 2;
      // Where does break-even sit versus the user's range?
      const worse = d.better === "high" ? range.low : range.high;
      const better = d.better === "high" ? range.high : range.low;
      const beyondWorse = d.better === "high" ? value <= worse : value >= worse;
      const beyondBetter = d.better === "high" ? value > better : value < better;
      status = beyondWorse ? "safe" : beyondBetter ? "outside" : "inside";
    }
    return { key, label: d.label, base: b, low: range.low, high: range.high, value, status };
  }

  /* Rank assumptions to validate first: impact (swing share) x low confidence. */
  const CONF_WEIGHT = { Low: 3, Medium: 2, High: 1 };
  function validateFirst(inputs, settings) {
    const t = tornado(inputs, settings);
    const max = t.rows.length ? t.rows[0].swing : 1;
    return t.rows.map((r) => {
      const conf = inputs[r.key].confidence || "Medium";
      return { ...r, confidence: conf, evidence: inputs[r.key].evidence, impact: r.swing / max,
        score: (r.swing / max) * CONF_WEIGHT[conf] };
    }).sort((a, b) => b.score - a.score);
  }

  /* Top-down vs bottom-up revenue in a chosen year (base values). */
  function bottomUpCheck(inputs, settings, bu) {
    const base = valuesFor(inputs, "base");
    const p = project(base, { ...settings, horizon: Math.max(settings.horizon, bu.year) });
    const y = p.years[Math.min(p.years.length, Math.max(1, bu.year)) - 1];
    const topDown = y.revenue;
    const bottomUp = (bu.customers * bu.spend) / 1e6;
    const ratio = bottomUp > 0 ? topDown / bottomUp : null;
    return { year: y.t, topDown, bottomUp, ratio, flag: ratio !== null && (ratio > 2 || ratio < 0.5) };
  }

  const api = { DEFS, DEF, BREAKEVEN_KEYS, valuesFor, project, cashFlows, npvOf, irrOf, paybackOf, evaluate,
    tornado, breakeven, validateFirst, bottomUpCheck };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.BetModel = api;
})(typeof window !== "undefined" ? window : globalThis);
