# PRD: BetSizer

**Author:** Mathangi Muralidharan · **Status:** MVP in build · **Last updated:** December 2026

---

## 1. Problem

New-market investment cases are approved, or killed, on a single number. The assumptions behind that number have very different levels of evidence, yet a spreadsheet presents them all with the same confidence. Leaders end up asking "Is this NPV right?" when the useful question is "Which assumption could break this, and how sure are we about it?"

> "The challenge was not simply justifying the financial outcome but demonstrating the reliability of the assumptions behind it."
> — my experience building an investment case ([my-experience.md](my-experience.md))

**Problem statement:** PMs and strategy leads need a way to build a new-market case where every assumption shows its evidence and range, the assumptions that decide the outcome stand out, and leadership can agree on what must be true, and when to stop, before committing the full investment.

## 2. Evidence

| Source | What it showed |
|---|---|
| [My experience](my-experience.md) | Assumptions vary in reliability (P1); the riskiest inputs are share, price, adoption speed, margins at volume (P2); leadership asks which assumption could break the case (P3); repeated spreadsheet and slide rework (P4); phased funding builds confidence (P5) |
| [Competitor teardown](competitor-teardown.md) | Planning tools are powerful but take months to implement and are hard to learn; they're built for recurring finance planning, not one new-market decision. Research finds errors in most business spreadsheets. |
| [Back-tests](backtests/) | Quibi missed its demand forecast by more than 10×; Switch beat a cautious forecast; Juicero failed on an untested value assumption |

## 3. Users

**Primary: "Priya, the PM making the case."** Owns a new product line or market proposal. Pulls numbers from reports, internal data and experts. Rebuilds the deck after every stakeholder meeting.

**Secondary: "The approver."** A leader who has five minutes per case and wants to know what could go wrong, how much is at risk, and when they get to decide again.

## 4. Goals and success metrics

| Goal | Metric | Target |
|---|---|---|
| Fast first case | Time to build a complete case from scratch | Under 15 minutes |
| Evidence is visible | Share of inputs with a source and confidence filled in | 80%+ |
| Focus on what matters | Testers who can name the top 2 riskiest assumptions after 5 minutes | 80%+ |
| Better than a spreadsheet | "Easier to explain to leadership than my spreadsheet" (1–5) | Average 4+ |

## 5. Requirements, traced to evidence

| # | Feature | Pain point / source |
|---|---|---|
| F1 | **Assumption register:** each input has low/base/high values, an evidence type (secondary research, internal data, expert input, business assumption), a confidence level and a source | P1, P2 |
| F2 | **Three scenarios:** cautious, base, optimistic, with NPV, IRR, payback year and a cumulative cash chart | P6, "How quickly can we recover the investment?" |
| F3 | **Tornado chart:** which inputs swing NPV the most | P3, "Which assumptions could make the opportunity unviable?" |
| F4 | **Validate first:** ranks assumptions by impact × low confidence | P1 + P3 combined |
| F5 | **What you'd have to believe:** break-even value of each key input, compared with your range | My Q8: "What needs to be true?" |
| F6 | **Top-down vs. bottom-up check:** warns when market × share disagrees with customers × spend | "How realistic is the projected market share?"; Quibi back-test |
| F7 | **Stage gates and kill criteria:** milestones, the evidence needed to continue, and funding released at each gate | P5 |
| F8 | **Must-be-true assumptions:** non-numeric beliefs with confidence and how to test them | Juicero back-test |
| F9 | **One-page memo:** printable summary for leadership | P4 |
| F10 | **Case library:** a fictional sample case and the Quibi back-test, loadable in one click | Back-tests |
| F11 | **Save, export and import** a case as a file; no account | Competitor teardown: setup cost |

## 6. Out of scope (and why)

| Item | Reason |
|---|---|
| Accounts, collaboration, comments | Test the single-author workflow first |
| Detailed P&L, tax, working capital, depreciation | Keeps the case readable; this is a first-pass decision tool, not a finance model |
| Monte Carlo simulation | Ranges and a tornado chart answer the leadership questions with less explanation |
| AI-generated assumptions | Would hide where numbers came from, the opposite of the product's point |
| Integrations with Excel models or ERP data | Import/export covers the need for now |

## 7. Model definition

For each year *t* = 1…H:

- Market(t) = Addressable market × (1 + growth)^(t−1)
- Share(t) = Peak share × min(1, t ÷ years to peak)
- Revenue(t) = Market(t) × Share(t) × Price
- Gross margin(t) moves linearly from launch margin to scale margin as share ramps up
- Cash flow(t) = Revenue(t) × Gross margin(t) − Annual fixed costs
- Cash flow(0) = −Upfront investment

**NPV** = Σ Cash flow(t) ÷ (1 + discount rate)^t, from t = 0. Cash flows are treated as end-of-year, which matches `Cash flow(0) + NPV(rate, years 1…H)` in Excel.
**IRR** = the rate where NPV = 0 (Excel `IRR`). **Payback** = first year cumulative undiscounted cash turns positive, interpolated within the year.

**Scenarios:** *cautious* puts every input at its worse end, *optimistic* at its better end. This deliberately stress-tests the case; it is not a probability-weighted forecast.

## 8. Key product decision

**Lead with "what you'd have to believe," not the NPV.** Approvers ask for one number, but one number hides which assumption it depends on. The results screen shows the NPV range across scenarios and the break-even conditions side by side, and the memo opens with the riskiest assumptions. The base-case NPV is still shown, so the tool doesn't fight how leaders actually work.

## 9. Risks

- **False precision:** a polished tool can make weak numbers look credible. *Mitigation:* confidence and evidence type are shown next to every number, including in the memo.
- **Simplified model:** some cases need more detail. *Mitigation:* stated clearly; the tool is for the first decision, before the full finance model.
- **Back-tests use reconstructed inputs.** *Mitigation:* every assumption I added is labeled as mine.

## 10. Release plan

| Milestone | Contents |
|---|---|
| **MVP** | F1–F11 |
| **v1.1** | Changes from tester feedback |
| **v2** | Shareable read-only link, reference-class ranges (e.g., typical share for a new entrant), Monte Carlo view if testers ask for it |
