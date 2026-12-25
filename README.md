# Why do big bets get approved, or killed, on a single number?

**BetSizer** · a product case study in new-market investment decisions

🔗 **Try it:** https://mathangi-muralidharan.github.io/bet_sizer/ · 📄 **Docs:** [PRD](docs/PRD.md) · [My experience](docs/my-experience.md) · [Competitor teardown](docs/competitor-teardown.md) · [Back-tests](docs/backtests/) · [Validation](docs/validation.md)

![BetSizer "What must be true" view: break-even point for each assumption against its range](docs/img/what-must-be-true.png)

> **In one line:** BetSizer turns a new-market business case from "Is this NPV number correct?" into "What needs to be true for this investment to succeed?", showing each assumption's evidence, where it breaks even, and what should trigger a stop.

---

## 1. The problem

When a team proposes a new product line or market, leadership usually sees one NPV figure on a slide. Behind it sit dozens of assumptions with very different levels of evidence: some from industry reports, some from internal data, some from an expert's best guess, some simply hoped for. A spreadsheet presents them all with the same confidence.

So the approval conversation goes the wrong way. Leaders ask "Is this number right?" when the useful questions are:

- Which assumption could make this unviable?
- How sure are we about it, and where did it come from?
- What do we need to see before we commit the rest of the money?

## 2. Why I cared

I've been on the author's side of this. As a product manager, I built the business case for a new-market opportunity: a product line expansion that needed leadership approval. The hardest part wasn't the spreadsheet. It was that information was scattered across market reports, technical experts and internal teams, and every stakeholder conversation meant another round of revising assumptions, the model and the deck.

The assumptions I was least sure about (achievable market share, willingness to pay, speed of adoption, margins at volume) were exactly the ones history couldn't answer, because past products weren't representative of the new market. And leadership's questions were about those assumptions, not the final number: *How realistic is that share? What if adoption is slower? Which assumptions could make this unviable?*

As I wrote afterwards: *"The challenge was not simply justifying the financial outcome but demonstrating the reliability of the assumptions behind it."* I wanted to build the tool I wished I'd had.

*Based on my own experience, described without any confidential details: [my-experience.md](docs/my-experience.md).*

## 3. What I built

I drew on three sources of evidence instead of interviews, and kept every feature traceable to one of them.

| Source | What it told me |
|---|---|
| **My own experience** building an investment case | Assumptions vary in reliability; the riskiest ones can't be answered from history; leadership approves phased bets with clear milestones |
| **[Competitor and review teardown](docs/competitor-teardown.md)** | Planning tools (Anaplan, Pigment, Causal) are powerful but take months to set up and are built for recurring finance planning, not one new-market decision. Research finds errors in most business spreadsheets. |
| **[Back-tests on public bets](docs/backtests/)** | Quibi missed its demand forecast by more than 10×, Nintendo Switch beat a cautious forecast, and Juicero failed on an untested belief rather than a number |

**What the tool does, and why:**

| Feature | Why it exists |
|---|---|
| **Assumption register:** low/base/high, evidence type, confidence and source for every input | "Not every assumption had the same level of evidence or reliability" |
| **What must be true:** the break-even value of each input, drawn against your own range | Leadership's real question: "Which assumptions could make the opportunity financially unviable?" |
| **What matters most:** a tornado chart plus a "validate first" list (high impact × low confidence) | Focus the conversation on the 2–3 assumptions that decide the case |
| **Top-down vs. bottom-up check:** market × share compared with customers × spend | "How realistic is the projected market share?" |
| **Stage gates:** evidence needed to continue and funding released at each gate, with one suggested from the break-even path | "A phased investment approach, with defined milestones and opportunities to reassess" |
| **Must-be-true beliefs:** non-numeric assumptions with a test for each | Juicero: the packs sold; the belief that customers needed the press didn't hold |
| **Three scenarios and a cumulative cash chart** | "How quickly can we recover the investment?" |
| **One-page memo:** opens with what must be true, then the numbers | Stop rebuilding the deck after every meeting |

It's a free static web app (HTML, CSS and JavaScript, no login, no backend), vibe coded with AI assistance and tested in an automated browser run.

![Tornado chart and the "validate first" list](docs/img/what-matters-most.png)

## 4. One hard decision: lead with the NPV, or with what must be true?

**The case for leading with NPV:** it's what leaders ask for. One number is easy to compare across proposals and easy to approve. A tool that hides it fights how decisions actually get made.

**The case against:** one number hides which assumption it depends on. A positive NPV built on a 7% market share that breaks even at 6.3% isn't the same as one with lots of headroom, but on a slide they look identical. And in my experience, the NPV was never what leadership questioned. The assumptions were.

**What I chose:** the first thing on screen is **"To break even, you need…"**: the one or two assumptions closest to their break-even point. The NPV comes second, and always as a **range** (cautious → optimistic), with the base case in smaller type. The memo follows the same order: decision requested, then what must be true, then what to validate first, then the numbers.

**What I gave up:** a familiar layout. Someone expecting a standard financial summary has to read one extra line first. I kept the base-case NPV visible so the tool doesn't force anyone to abandon how they work.

**Smaller decisions:**
- **Scenarios put every input at its worse or better end at once.** That's harsher than a probability-weighted forecast, but it's a stress test anyone can understand without statistics. Monte Carlo simulation is on the roadmap only if testers ask for it.
- **A deliberately simple model:** market × share × price, margin, fixed costs, investment; no tax or working capital. This is a first-decision tool, before the full finance model.
- **No AI-suggested assumptions.** It would hide where the numbers came from, which is exactly what the product exists to expose.

![Quibi back-test in BetSizer](docs/img/quibi-backtest.png)

## 5. The result

**What exists today**
- A working, free tool with a fictional sample case and a Quibi back-test, loadable in one click.
- Financial math checked against spreadsheet `NPV()` and `IRR()` formulas and the `numpy-financial` library: all six test scenarios match ([validation.md](docs/validation.md)).

**What the back-tests showed** ([details](docs/backtests/))

| Case | What BetSizer caught | What it couldn't |
|---|---|---|
| **Quibi** | Ranked subscriber share as the #1 assumption to validate. Under my added cost assumptions, even the reported 16M-subscriber target didn't break even (about 21M was needed). It suggested a year-1 gate (about 9.5M subscribers) that would have exposed the gap within months. | Prove the plan wrong before launch: demand was the unknown. |
| **Nintendo Switch** | The 10M forecast sat at the cautious end of its reference class; the actual 17.8M fell inside a range built from it. Ranges matter for upside too. | Not run as a full financial case: only unit forecasts are public. |
| **Juicero** | The must-be-true register captures the belief that failed, with an obvious test. | Numbers alone wouldn't have flagged it. |

**What I learned**
- **The value is in the question, not the answer.** The most useful output isn't the NPV. It's "you need at least X, and your evidence for X is weak."
- **A tool can't find a blind spot nobody writes down.** Juicero made that limit concrete, so the memo puts non-numeric beliefs right next to the numbers.
- **Under-forecasting is a risk too.** Switch changed how I think about the optimistic scenario: it's for capacity planning, not just upside.

**What's not proven yet (honestly)**
- No outside testers yet. Results will go in [feedback.md](docs/feedback.md).
- The Quibi reconstruction relies partly on my own assumptions, labeled in the app and in the [case file](docs/backtests/quibi.md).

**What's next**
- **v1.1:** changes from tester feedback.
- **v2:** a shareable read-only link, reference-class ranges (for example, typical first-year share for a new entrant), and capacity needed at the optimistic end.

| Goal | How I'll measure it | Target |
|---|---|---|
| Fast first case | Time to build a complete case | Under 15 minutes |
| Focus on what matters | Testers who can name their top 2 assumptions after 5 minutes | 80%+ |
| Better than a spreadsheet | "Easier to explain to leadership than my spreadsheet" (1–5) | Average 4+ |

---

<details>
<summary><strong>Run it yourself</strong></summary>

No install needed: download the repo and open `index.html` in a browser. It works on any static host. Cases are saved in your browser; use Export to keep a copy.

</details>

**Note on sources:** This project uses no proprietary information from any employer. The sample company is fictional. Back-test cases are reconstructed from public reporting and are not the companies' real business cases.

Built by **Mathangi Muralidharan** as a product management portfolio project.
