/* BetSizer UI. Plain JavaScript, no build step. Depends on model.js (BetModel) and cases.js (BetCases). */
(() => {
  "use strict";
  const M = window.BetModel, C = window.BetCases;
  const STORAGE_KEY = "betsizer.v1";
  const EVIDENCE = ["Secondary research", "Internal data", "Expert input", "Business assumption"];
  const CONFIDENCE = ["High", "Medium", "Low"];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- State ---------- */
  let store = load();
  let caseData = store.cases[store.current];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (s && s.cases && s.cases[s.current]) return s;
      }
    } catch (_) { /* storage unavailable */ }
    const cases = {};
    C.ALL.forEach((c) => { cases[c.id] = clone(c); });
    return { current: "sample", cases, tab: "assumptions" };
  }
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (_) { /* ignore */ } }

  /* ---------- Formatting ---------- */
  const nf = (n, d = 0) => Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  function money(m) { // m in $M
    if (m === null || !isFinite(m)) return "–";
    const a = Math.abs(m), sign = m < 0 ? "−" : "";
    if (a >= 1000) return `${sign}$${nf(a / 1000, 2)}B`;
    if (a >= 100) return `${sign}$${nf(a, 0)}M`;
    return `${sign}$${nf(a, 1)}M`;
  }
  function fmtInput(key, v) {
    if (v === null || v === undefined || !isFinite(v)) return "–";
    const k = M.DEF[key].kind;
    if (k === "pct") return `${nf(v, v < 10 ? 1 : 0)}%`;
    if (k === "money") return `$${nf(v, v < 100 ? 2 : 0)}`;
    if (k === "musd") return money(v);
    if (k === "years") return `${nf(v, 1)} yrs`;
    if (v >= 1e6) return `${nf(v / 1e6, 1)}M`;
    return nf(v, 0);
  }
  const pct = (v) => (v === null || !isFinite(v) ? "–" : `${nf(v, 1)}%`);
  const yrs = (v) => (v === null ? "Not within horizon" : `${nf(v, 1)} years`);
  const cls = (n) => (n >= 0 ? "pos" : "neg");

  /* ---------- Calculations for the current case ---------- */
  function compute() {
    const c = caseData;
    const scen = {};
    for (const s of ["cautious", "base", "optimistic"]) scen[s] = M.evaluate(M.valuesFor(c.inputs, s), c.settings);
    const tor = M.tornado(c.inputs, c.settings);
    const be = M.BREAKEVEN_KEYS.map((k) => M.breakeven(c.inputs, c.settings, k));
    const vf = M.validateFirst(c.inputs, c.settings);
    const bu = M.bottomUpCheck(c.inputs, c.settings, c.bottomUp);
    return { scen, tor, be, vf, bu };
  }

  /* ---------- Render: static parts per case ---------- */
  function renderCase() {
    const c = caseData;
    $("#casePicker").innerHTML = Object.values(store.cases).map((k) =>
      `<option value="${esc(k.id)}" ${k.id === c.id ? "selected" : ""}>${esc(k.name)}</option>`).join("") +
      `<option value="__new">+ New blank case</option>`;
    const tag = $("#caseTag");
    tag.textContent = c.tag; tag.className = "pill" + (/back-test/i.test(c.tag) ? " backtest" : "");
    $("#caseName").value = c.name;
    $("#caseSummary").value = c.summary;
    $("#horizon").value = c.settings.horizon;
    $("#discount").value = c.settings.discount;
    $("#buYear").value = c.bottomUp.year;
    $("#buCustomers").value = c.bottomUp.customers;
    $("#buSpend").value = c.bottomUp.spend;
    $("#buNote").value = c.bottomUp.note || "";
    renderRegister(); renderBeliefs(); renderGates();
    setTab(store.tab || "assumptions");
    update();
  }

  function renderRegister() {
    const c = caseData;
    const opt = (list, v) => list.map((x) => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("");
    $("#registerBody").innerHTML = M.DEFS.map((d) => {
      const a = c.inputs[d.key];
      const step = d.kind === "count" ? "any" : d.kind === "money" ? "any" : "any";
      const num = (f) => `<input type="number" step="${step}" data-key="${d.key}" data-f="${f}" value="${a[f]}" aria-label="${esc(d.label)} ${f}">`;
      return `<tr data-row="${d.key}">
        <td><div class="a-label">${esc(d.label)} <span class="a-unit">(${esc(d.unit)})</span></div><div class="a-help">${esc(d.help)}</div><div class="range-msg" data-msg="${d.key}"></div></td>
        <td class="num">${num("low")}</td><td class="num">${num("base")}</td><td class="num">${num("high")}</td>
        <td><select data-key="${d.key}" data-f="evidence" aria-label="${esc(d.label)} evidence">${opt(EVIDENCE, a.evidence)}</select></td>
        <td><select data-key="${d.key}" data-f="confidence" class="conf-${a.confidence}" aria-label="${esc(d.label)} confidence">${opt(CONFIDENCE, a.confidence)}</select></td>
        <td><input class="src" data-key="${d.key}" data-f="source" value="${esc(a.source)}" placeholder="Report, data, expert, or your reasoning" aria-label="${esc(d.label)} source"></td>
      </tr>`;
    }).join("");
  }

  function renderBeliefs() {
    const list = caseData.mustBeTrue;
    const opt = (v) => CONFIDENCE.map((x) => `<option ${x === v ? "selected" : ""}>${x}</option>`).join("");
    $("#beliefs").innerHTML = list.length ? list.map((b, i) => `
      <div class="belief" data-i="${i}">
        <textarea rows="2" data-bf="text" placeholder="What must be true?" aria-label="Belief">${esc(b.text)}</textarea>
        <select data-bf="confidence" class="conf-${b.confidence}" aria-label="Confidence">${opt(b.confidence)}</select>
        <input class="test" data-bf="test" value="${esc(b.test)}" placeholder="How would you test it?" aria-label="How to test">
        <button class="icon-btn" data-del-belief="${i}" aria-label="Remove belief">✕</button>
      </div>`).join("") : `<p class="empty-note">No beliefs recorded yet. What has to be true about customers or the product that no number captures?</p>`;
  }

  function renderGates() {
    const g = caseData.gates;
    $("#gateBody").innerHTML = g.length ? g.map((x, i) => `
      <tr data-i="${i}">
        <td><input data-gf="when" value="${esc(x.when)}" placeholder="e.g. Month 6" aria-label="When"></td>
        <td><input data-gf="evidence" value="${esc(x.evidence)}" placeholder="What must you have shown?" aria-label="Evidence"></td>
        <td class="num"><input type="number" min="0" step="any" data-gf="funding" value="${x.funding}" aria-label="Funding released"></td>
        <td><button class="icon-btn" data-del-gate="${i}" aria-label="Remove gate">✕</button></td>
      </tr>`).join("") : `<tr><td colspan="4"><p class="empty-note">No gates yet. Add one, or let BetSizer suggest one from the break-even analysis.</p></td></tr>`;
  }

  /* ---------- Render: computed parts ---------- */
  function update() {
    const r = compute();
    renderKpis(r); renderBelieve(r); renderSensitivity(r); renderScenarios(r); renderGateSummary(r); renderMemo(r);
    validateRanges();
    save();
  }

  function headlineBeliefs(r, n = 2) {
    // The break-even conditions that are closest to biting: inside the range first, then outside.
    const order = { outside: 0, never: 1, inside: 2, safe: 3, always: 4 };
    return r.be.filter((b) => b.status !== "always").sort((a, b) => order[a.status] - order[b.status] || rankOf(r, a.key) - rankOf(r, b.key)).slice(0, n);
  }
  const rankOf = (r, key) => { const i = r.tor.rows.findIndex((x) => x.key === key); return i < 0 ? 99 : i; };

  function beSentence(b, short = false) {
    const d = M.DEF[b.key];
    if (b.status === "never") return `Changing ${d.label.toLowerCase()} alone can't make the case pay off`;
    if (b.status === "always") return `${d.label} doesn't decide the case: it pays off at any value`;
    const dir = d.better === "high" ? "at least" : "at most";
    return `${d.label} ${dir} ${short ? "" : ""}${fmtInput(b.key, b.value)}`;
  }

  function renderKpis(r) {
    const b = r.scen.base, c = caseData;
    const filled = M.DEFS.filter((d) => (c.inputs[d.key].source || "").trim()).length;
    const lead = headlineBeliefs(r, 2).map((x) => beSentence(x)).join("; ");
    $("#kpis").innerHTML = `
      <div class="kpi lead"><div class="label">To break even, you need</div><div class="value">${esc(lead || "–")}</div><div class="sub">Everything else at base</div></div>
      <div class="kpi range"><div class="label">NPV range</div><div class="value"><span class="${cls(r.scen.cautious.npv)}">${money(r.scen.cautious.npv)}</span> → <span class="${cls(r.scen.optimistic.npv)}">${money(r.scen.optimistic.npv)}</span></div><div class="sub">Base <span class="${cls(b.npv)}">${money(b.npv)}</span> at ${nf(c.settings.discount, 1)}%</div></div>
      <div class="kpi"><div class="label">Payback (base)</div><div class="value">${b.payback === null ? "None" : nf(b.payback, 1) + " yrs"}</div><div class="sub">IRR ${pct(b.irr)}</div></div>
      <div class="kpi"><div class="label">Max cash at risk</div><div class="value neg">${money(Math.min(0, b.minCumulative))}</div><div class="sub">Lowest cumulative cash, base</div></div>
      <div class="kpi"><div class="label">Evidence recorded</div><div class="value">${filled}/${M.DEFS.length}</div><div class="sub">${M.DEFS.filter((d) => c.inputs[d.key].confidence === "Low").length} inputs at low confidence</div></div>`;
  }

  const STATUS_TEXT = {
    safe: "Holds even at your cautious end",
    inside: "Break-even is inside your range: could go either way",
    outside: "Needs more than your optimistic end",
    never: "Can't rescue the case alone",
    always: "Positive at any value",
  };

  function rangeBar(b) {
    // A small number line: range band, base tick, break-even marker.
    const vals = [b.low, b.high, b.base]; if (b.value !== null) vals.push(b.value);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.12 || Math.abs(hi) * 0.1 || 1; lo -= pad; hi += pad;
    const W = 300, x = (v) => 8 + ((v - lo) / (hi - lo)) * (W - 16);
    const bx = b.value !== null ? Math.min(W - 40, Math.max(40, x(b.value))) : 0;
    const be = b.value !== null ? `<line x1="${x(b.value)}" x2="${x(b.value)}" y1="16" y2="38" stroke="var(--bad)" stroke-width="2.5"/><text x="${bx}" y="11" text-anchor="middle" style="fill:var(--bad);font-weight:700">break-even</text>` : "";
    return `<svg viewBox="0 0 ${W} 58" role="img" aria-label="Range ${fmtInput(b.key, b.low)} to ${fmtInput(b.key, b.high)}, base ${fmtInput(b.key, b.base)}${b.value !== null ? ", break-even " + fmtInput(b.key, b.value) : ""}">
      <line x1="8" x2="${W - 8}" y1="27" y2="27" stroke="var(--line-strong)"/>
      <rect x="${x(b.low)}" y="21" width="${Math.max(2, x(b.high) - x(b.low))}" height="12" rx="3" fill="var(--accent)" opacity=".22"/>
      <line x1="${x(b.base)}" x2="${x(b.base)}" y1="18" y2="36" stroke="var(--accent)" stroke-width="3"/>
      <text x="${Math.max(24, x(b.low))}" y="53" text-anchor="middle">${esc(fmtInput(b.key, b.low))}</text>
      <text x="${Math.min(W - 24, x(b.high))}" y="53" text-anchor="middle">${esc(fmtInput(b.key, b.high))}</text>
      ${be}
    </svg>`;
  }

  function renderBelieve(r) {
    const order0 = { outside: 0, inside: 1 };
    const crit = r.be.filter((b) => b.status in order0).sort((a, b) => order0[a.status] - order0[b.status] || rankOf(r, a.key) - rankOf(r, b.key));
    const base = r.scen.base.npv;
    $("#believeHeadline").innerHTML = crit.length
      ? `${base >= 0 ? "The base case pays off, but" : "The base case doesn't pay off, and"} <strong>${crit.length} assumption${crit.length > 1 ? "s" : ""}</strong> ${crit.length > 1 ? "have" : "has"} a break-even point inside or beyond your own range${crit.length > 3 ? ", led by" : ":"} ${crit.slice(0, 3).map((b) => esc(M.DEF[b.key].label.toLowerCase())).join(", ")}. These are the conversation to have with leadership.`
      : `Every break-even point sits outside your range on the safe side. The case holds unless your ranges themselves are wrong.`;
    const order = { outside: 0, never: 1, inside: 2, safe: 3, always: 4 };
    const list = [...r.be].sort((a, b) => order[a.status] - order[b.status] || rankOf(r, a.key) - rankOf(r, b.key));
    $("#believeList").innerHTML = list.map((b) => `
      <div class="believe">
        <div>
          <div class="what">${b.value !== null ? `${esc(M.DEF[b.key].label)} must be ${M.DEF[b.key].better === "high" ? "at least" : "at most"} <b>${esc(fmtInput(b.key, b.value))}</b>` : esc(beSentence(b))}</div>
          <div class="sub">Your base ${esc(fmtInput(b.key, b.base))}, range ${esc(fmtInput(b.key, b.low))} – ${esc(fmtInput(b.key, b.high))} · ${esc(caseData.inputs[b.key].confidence)} confidence</div>
          <span class="status ${b.status}">${STATUS_TEXT[b.status]}</span>
        </div>
        <div class="rangebar">${rangeBar(b)}</div>
      </div>`).join("");

    const bu = r.bu;
    const el = $("#buResult");
    el.className = "bu-result " + (bu.ratio === null ? "" : bu.flag ? "flag" : "ok");
    el.innerHTML = bu.ratio === null ? "Enter customers and revenue per customer to compare."
      : `Year ${bu.year}: top-down revenue <b class="mono">${money(bu.topDown)}</b> vs. bottom-up <b class="mono">${money(bu.bottomUp)}</b> (${nf(bu.ratio, 1)}×). ` +
        (bu.flag ? (bu.ratio > 1 ? "Your market-share assumption implies far more customers than you can name a path to winning." : "Your sales plan implies more revenue than your market-share assumption. One of them is off.") : "The two views roughly agree.");
  }

  function renderSensitivity(r) {
    const rows = r.tor.rows, base = r.tor.baseNpv;
    if (!rows.length) { $("#tornado").innerHTML = `<p class="empty-note">Give inputs a range to see what matters.</p>`; return; }
    const W = 860, rowH = 34, L = 230, R = 24, top = 26, H = top + rows.length * rowH + 26;
    const all = rows.flatMap((x) => [x.atLow, x.atHigh]).concat(base, 0);
    const lo = Math.min(...all), hi = Math.max(...all), span = hi - lo || 1;
    const PADV = 74; const x = (v) => L + PADV + ((v - lo) / span) * (W - L - R - 2 * PADV);
    const bars = rows.map((row, i) => {
      const y = top + i * rowH;
      const a = x(Math.min(row.atLow, row.atHigh)), b = x(Math.max(row.atLow, row.atHigh));
      const lowIsWorse = row.atLow < row.atHigh;
      const xb = x(base);
      return `<g>
        <text class="lbl" x="${L - 10}" y="${y + 20}" text-anchor="end">${esc(row.label)}</text>
        <rect x="${a}" y="${y + 6}" width="${Math.max(1, xb - a)}" height="20" fill="var(--bad)" opacity=".75" rx="2"/>
        <rect x="${xb}" y="${y + 6}" width="${Math.max(1, b - xb)}" height="20" fill="var(--good)" opacity=".75" rx="2"/>
        <text class="val" x="${a - 4}" y="${y + 20}" text-anchor="end">${esc(fmtInput(row.key, lowIsWorse ? row.low : row.high))}</text>
        <text class="val" x="${b + 4}" y="${y + 20}">${esc(fmtInput(row.key, lowIsWorse ? row.high : row.low))}</text>
      </g>`;
    }).join("");
    $("#tornado").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tornado chart of NPV sensitivity">
      <line x1="${x(0)}" x2="${x(0)}" y1="${top - 6}" y2="${H - 20}" stroke="var(--ink)" stroke-dasharray="3 3" opacity=".5"/>
      <text x="${x(0)}" y="${top - 10}" text-anchor="middle">NPV = 0</text>
      <line x1="${x(base)}" x2="${x(base)}" y1="${top - 2}" y2="${H - 20}" stroke="var(--accent)" stroke-width="2"/>
      <text x="${x(base)}" y="${H - 6}" text-anchor="middle" style="fill:var(--accent);font-weight:700">Base NPV ${esc(money(base))}</text>
      ${bars}
    </svg>
    <div class="legend"><span><i style="background:var(--bad)"></i>Worse end of the range</span><span><i style="background:var(--good)"></i>Better end of the range</span><span>Labels show the input value at each end</span></div>`;

    $("#validateList").innerHTML = r.vf.slice(0, 4).map((v) => `
      <li><strong>${esc(v.label)}</strong> · <span class="conf-${v.confidence}">${v.confidence} confidence</span>, ${esc(v.evidence.toLowerCase())}
        <div class="why">Impact <span class="meter"><i style="width:${Math.round(v.impact * 100)}%"></i></span> NPV swings from ${money(v.worst)} to ${money(v.best)} across your range.${caseData.inputs[v.key].source ? ` Source: ${esc(caseData.inputs[v.key].source)}` : " No source recorded."}</div></li>`).join("");
  }

  function renderScenarios(r) {
    const S = [["cautious", "Cautious", "var(--s-cautious)"], ["base", "Base", "var(--s-base)"], ["optimistic", "Optimistic", "var(--s-optimistic)"]];
    const row = (label, f) => `<tr><td>${label}</td>${S.map(([k]) => `<td class="num">${f(r.scen[k])}</td>`).join("")}</tr>`;
    $("#scenarioTable").innerHTML = `<div class="table-wrap"><table class="scen">
      <thead><tr><th></th>${S.map(([, l, col]) => `<th class="sc"><span class="dot" style="background:${col}"></span>${l}</th>`).join("")}</tr></thead>
      <tbody>
        ${row("NPV", (e) => `<span class="${cls(e.npv)}">${money(e.npv)}</span>`)}
        ${row("IRR", (e) => pct(e.irr))}
        ${row("Payback", (e) => (e.payback === null ? "None" : nf(e.payback, 1) + " yrs"))}
        ${row("Peak annual revenue", (e) => money(e.peakRevenue))}
        ${row("Max cash at risk", (e) => money(Math.min(0, e.minCumulative)))}
      </tbody></table></div>`;

    // Cumulative cash chart
    const H0 = caseData.settings.horizon, W = 860, H = 300, P = { l: 70, r: 20, t: 16, b: 36 };
    const series = S.map(([k, l, col]) => ({ l, col, pts: r.scen[k].cumulative }));
    const all = series.flatMap((s) => s.pts).concat(0);
    let lo = Math.min(...all), hi = Math.max(...all); if (hi === lo) hi = lo + 1;
    const x = (t) => P.l + (t / H0) * (W - P.l - P.r), y = (v) => P.t + (1 - (v - lo) / (hi - lo)) * (H - P.t - P.b);
    const ticks = 4, grid = Array.from({ length: ticks + 1 }, (_, i) => lo + (i * (hi - lo)) / ticks);
    $("#cashChart").innerHTML = `<h3 style="margin:18px 0 6px">Cumulative cash</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cumulative cash by year for three scenarios">
      ${grid.map((g) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(g)}" y2="${y(g)}" stroke="var(--line)"/><text x="${P.l - 8}" y="${y(g) + 4}" text-anchor="end" class="val">${esc(money(g))}</text>`).join("")}
      <line x1="${P.l}" x2="${W - P.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" opacity=".6"/>
      ${Array.from({ length: H0 + 1 }, (_, t) => `<text x="${x(t)}" y="${H - 12}" text-anchor="middle">${t}</text>`).join("")}
      <text x="${(P.l + W - P.r) / 2}" y="${H}" text-anchor="middle">Year</text>
      ${series.map((s) => `<polyline fill="none" stroke="${s.col}" stroke-width="2.5" points="${s.pts.map((v, t) => `${x(t)},${y(v)}`).join(" ")}"/>`).join("")}
    </svg><div class="legend">${series.map((s) => `<span><i style="background:${s.col}"></i>${s.l}</span>`).join("")}</div>`;

    const yrsB = r.scen.base.projection.years;
    $("#yearTable").innerHTML = `<table class="yt"><thead><tr><th>Year</th><th>Market</th><th>Share</th><th>Units</th><th>Revenue</th><th>Gross margin</th><th>Cash flow</th></tr></thead><tbody>
      <tr><td>0</td><td></td><td></td><td></td><td></td><td></td><td class="neg">${money(-r.scen.base.projection.invest)}</td></tr>
      ${yrsB.map((yy) => `<tr><td>${yy.t}</td><td>${esc(fmtInput("market", yy.market))}</td><td>${nf(yy.share * 100, 2)}%</td><td>${esc(fmtInput("market", yy.units))}</td><td>${money(yy.revenue)}</td><td>${nf(yy.gm * 100, 1)}%</td><td class="${cls(yy.cash)}">${money(yy.cash)}</td></tr>`).join("")}
    </tbody></table>`;
  }

  function gateStats() {
    const g = caseData.gates, invest = caseData.inputs.invest.base;
    const total = g.reduce((s, x) => s + (Number(x.funding) || 0), 0);
    const first = g.length ? Number(g[0].funding) || 0 : invest;
    return { total, first, invest };
  }

  function renderGateSummary() {
    const { total, first, invest } = gateStats();
    const g = caseData.gates;
    $("#gateSummary").innerHTML = g.length
      ? `Before the first decision point (${esc(g[0].when || "gate 1")}), <strong>${money(first)}</strong> is at risk instead of the full <strong>${money(invest)}</strong>. Gates release ${money(total)} in total${Math.abs(total - invest) > 0.01 ? ` <span class="neg">(${total > invest ? "more" : "less"} than the ${money(invest)} upfront investment: check the plan)</span>` : ", matching the upfront investment"}.`
      : `With no gates, the full <strong>${money(invest)}</strong> is committed on day one.`;
  }

  function suggestGate() {
    const share = M.breakeven(caseData.inputs, caseData.settings, "share");
    const ramp = caseData.inputs.ramp.base;
    if (share.value === null) { toast("No break-even share to anchor a gate on"); return; }
    const yr = Math.min(2, Math.ceil(ramp));
    const need = share.value * Math.min(1, yr / ramp);
    caseData.gates.push({ when: `End of year ${yr}`, evidence: `Market share ≥ ${nf(need, 2)}% (the break-even path to a ${nf(share.value, 1)}% peak)`, funding: 0 });
    renderGates(); update(); toast("Gate added from break-even share");
  }

  /* ---------- Memo ---------- */
  function renderMemo(r) {
    const c = caseData, b = r.scen.base, g = c.gates, { first, invest } = gateStats();
    const crit = r.be.filter((x) => ["inside", "outside"].includes(x.status));
    const evid = EVIDENCE.map((e) => [e, M.DEFS.filter((d) => c.inputs[d.key].evidence === e).length]).filter(([, n]) => n);
    const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    $("#memo").innerHTML = `
      <h1>${esc(c.name)}</h1>
      <p class="meta">Investment memo · ${today} · ${esc(c.tag)}</p>
      <p>${esc(c.summary)}</p>
      <p class="ask"><strong>Decision requested:</strong> ${g.length ? `approve ${money(first)} to reach the first gate (${esc(g[0].when)}), with ${money(invest)} in total released in phases.` : `approve an upfront investment of ${money(invest)}.`}</p>

      <h2>What must be true</h2>
      <ul>${(crit.length ? crit : headlineBeliefs(r, 3)).map((x) => `<li>${esc(beSentence(x))} <em>(base ${esc(fmtInput(x.key, x.base))}, range ${esc(fmtInput(x.key, x.low))}–${esc(fmtInput(x.key, x.high))}; ${STATUS_TEXT[x.status].toLowerCase()})</em></li>`).join("")}
      ${c.mustBeTrue.map((m) => `<li>${esc(m.text)} <em>(${esc(m.confidence.toLowerCase())} confidence; test: ${esc(m.test || "not defined")})</em></li>`).join("")}</ul>

      <h2>Validate first</h2>
      <ul>${r.vf.slice(0, 3).map((v) => `<li><strong>${esc(v.label)}</strong>: ${esc(v.confidence.toLowerCase())} confidence (${esc(v.evidence.toLowerCase())}); NPV ranges ${money(v.worst)} to ${money(v.best)} across its range.</li>`).join("")}</ul>

      <h2>Numbers</h2>
      <table><thead><tr><th></th><th class="num">Cautious</th><th class="num">Base</th><th class="num">Optimistic</th></tr></thead><tbody>
        <tr><td>NPV at ${nf(c.settings.discount, 1)}%</td>${["cautious", "base", "optimistic"].map((k) => `<td class="num">${money(r.scen[k].npv)}</td>`).join("")}</tr>
        <tr><td>IRR</td>${["cautious", "base", "optimistic"].map((k) => `<td class="num">${pct(r.scen[k].irr)}</td>`).join("")}</tr>
        <tr><td>Payback</td>${["cautious", "base", "optimistic"].map((k) => `<td class="num">${r.scen[k].payback === null ? "None" : nf(r.scen[k].payback, 1) + " yrs"}</td>`).join("")}</tr>
        <tr><td>Peak annual revenue</td>${["cautious", "base", "optimistic"].map((k) => `<td class="num">${money(r.scen[k].peakRevenue)}</td>`).join("")}</tr>
      </tbody></table>
      <p style="margin:6px 0 0;font-size:12.5px;color:var(--muted)">Cautious and optimistic set every input to the worse or better end of its range at once. ${c.settings.horizon}-year horizon. Max cash at risk in the base case: ${money(Math.min(0, b.minCumulative))}.</p>

      ${g.length ? `<h2>Stage gates</h2><table><thead><tr><th>When</th><th>Evidence to continue</th><th class="num">Funding</th></tr></thead><tbody>
        ${g.map((x) => `<tr><td>${esc(x.when)}</td><td>${esc(x.evidence)}</td><td class="num">${money(Number(x.funding) || 0)}</td></tr>`).join("")}</tbody></table>` : ""}

      <h2>Evidence quality</h2>
      <p>${evid.map(([e, n]) => `${n} from ${esc(e.toLowerCase())}`).join(" · ")}. ${M.DEFS.filter((d) => c.inputs[d.key].confidence === "Low").length} of ${M.DEFS.length} inputs at low confidence.${r.bu.flag ? ` Top-down and bottom-up revenue differ by ${nf(r.bu.ratio, 1)}× in year ${r.bu.year}.` : ""}</p>
      <p class="note">Prepared with BetSizer. Simplified model: revenue from market × share × price, gross margin, fixed costs and upfront investment; no tax or working capital.</p>`;
  }

  /* ---------- Validation ---------- */
  function validateRanges() {
    for (const d of M.DEFS) {
      const a = caseData.inputs[d.key];
      const bad = !(a.low <= a.base && a.base <= a.high);
      document.querySelector(`tr[data-row="${d.key}"]`)?.classList.toggle("bad-range", bad);
      const m = document.querySelector(`[data-msg="${d.key}"]`);
      if (m) m.textContent = bad ? "Low should be ≤ base ≤ high" : "";
    }
  }

  /* ---------- Tabs ---------- */
  function setTab(t) {
    store.tab = t;
    document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
    document.querySelectorAll(".tabpanel").forEach((p) => { p.hidden = p.dataset.panel !== t; });
    save();
  }
  document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));

  /* ---------- Events ---------- */
  $("#registerBody").addEventListener("input", (e) => {
    const el = e.target, key = el.dataset.key, f = el.dataset.f;
    if (!key) return;
    if (["low", "base", "high"].includes(f)) {
      const v = parseFloat(el.value);
      if (!isFinite(v)) return;
      caseData.inputs[key][f] = v;
    } else {
      caseData.inputs[key][f] = el.value;
      if (f === "confidence") el.className = `conf-${el.value}`;
    }
    update();
  });

  $("#beliefs").addEventListener("input", (e) => {
    const box = e.target.closest(".belief"); if (!box) return;
    const b = caseData.mustBeTrue[+box.dataset.i];
    b[e.target.dataset.bf] = e.target.value;
    if (e.target.dataset.bf === "confidence") e.target.className = `conf-${e.target.value}`;
    update();
  });
  $("#beliefs").addEventListener("click", (e) => {
    const i = e.target.closest("[data-del-belief]")?.dataset.delBelief;
    if (i === undefined) return;
    caseData.mustBeTrue.splice(+i, 1); renderBeliefs(); update();
  });
  $("#addBelief").addEventListener("click", () => {
    caseData.mustBeTrue.push({ text: "", confidence: "Low", test: "" }); renderBeliefs(); update();
    document.querySelector(".belief:last-child textarea")?.focus();
  });

  $("#gateBody").addEventListener("input", (e) => {
    const tr = e.target.closest("tr[data-i]"); if (!tr) return;
    const g = caseData.gates[+tr.dataset.i], f = e.target.dataset.gf;
    g[f] = f === "funding" ? (parseFloat(e.target.value) || 0) : e.target.value;
    update();
  });
  $("#gateBody").addEventListener("click", (e) => {
    const i = e.target.closest("[data-del-gate]")?.dataset.delGate;
    if (i === undefined) return;
    caseData.gates.splice(+i, 1); renderGates(); update();
  });
  $("#addGate").addEventListener("click", () => { caseData.gates.push({ when: "", evidence: "", funding: 0 }); renderGates(); update(); });
  $("#suggestGate").addEventListener("click", suggestGate);

  $("#caseName").addEventListener("input", (e) => {
    caseData.name = e.target.value;
    const o = document.querySelector(`#casePicker option[value="${CSS.escape(caseData.id)}"]`); if (o) o.textContent = caseData.name || "Untitled case";
    update();
  });
  $("#caseSummary").addEventListener("input", (e) => { caseData.summary = e.target.value; update(); });
  $("#horizon").addEventListener("input", (e) => { const v = parseInt(e.target.value, 10); if (v >= 1 && v <= 20) { caseData.settings.horizon = v; update(); } });
  $("#discount").addEventListener("input", (e) => { const v = parseFloat(e.target.value); if (isFinite(v) && v >= 0) { caseData.settings.discount = v; update(); } });
  [["buYear", "year", parseInt], ["buCustomers", "customers", parseFloat], ["buSpend", "spend", parseFloat]].forEach(([id, f, p]) =>
    $("#" + id).addEventListener("input", (e) => { const v = p(e.target.value); if (isFinite(v) && v >= 0) { caseData.bottomUp[f] = f === "year" ? Math.max(1, v) : v; update(); } }));
  $("#buNote").addEventListener("input", (e) => { caseData.bottomUp.note = e.target.value; save(); });

  function switchTo(id) { store.current = id; caseData = store.cases[id]; renderCase(); }
  function newCase() {
    const c = clone(C.BLANK); c.id = "case-" + Date.now().toString(36);
    store.cases[c.id] = c; switchTo(c.id); setTab("assumptions"); toast("New case created");
    $("#caseName").select();
  }
  $("#casePicker").addEventListener("change", (e) => { e.target.value === "__new" ? newCase() : switchTo(e.target.value); });
  $("#newCase").addEventListener("click", newCase);
  $("#resetCase").addEventListener("click", () => {
    const orig = C.ALL.find((x) => x.id === caseData.id) || null;
    if (!confirm(orig ? "Reset this case to its original values?" : "Delete this case? Export it first if you want a copy.")) return;
    if (orig) { store.cases[orig.id] = clone(orig); switchTo(orig.id); toast("Case reset"); }
    else { delete store.cases[caseData.id]; switchTo("sample"); toast("Case deleted"); }
  });

  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(caseData, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(caseData.name || "case").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "case"}.betsizer.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Case downloaded");
  });
  $("#importInput").addEventListener("change", async (e) => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    try {
      const c = JSON.parse(await file.text());
      if (!c || !c.inputs || !M.DEFS.every((d) => c.inputs[d.key] && ["low", "base", "high"].every((f) => isFinite(c.inputs[d.key][f])))) throw new Error("bad");
      c.id = "case-" + Date.now().toString(36);
      c.settings = { horizon: 10, discount: 10, ...(c.settings || {}) };
      c.bottomUp = { year: 3, customers: 0, spend: 0, note: "", ...(c.bottomUp || {}) };
      c.mustBeTrue = Array.isArray(c.mustBeTrue) ? c.mustBeTrue : [];
      c.gates = Array.isArray(c.gates) ? c.gates : [];
      c.name = c.name || "Imported case"; c.tag = c.tag || "Imported"; c.summary = c.summary || "";
      for (const d of M.DEFS) { const a = c.inputs[d.key]; a.evidence = EVIDENCE.includes(a.evidence) ? a.evidence : "Business assumption"; a.confidence = CONFIDENCE.includes(a.confidence) ? a.confidence : "Low"; a.source = a.source || ""; }
      store.cases[c.id] = c; switchTo(c.id); toast("Case imported");
    } catch (_) { toast("That file isn't a BetSizer case"); }
  });
  $("#printBtn").addEventListener("click", () => window.print());

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  renderCase();
})();
