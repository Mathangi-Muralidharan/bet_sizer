# Back-test: Quibi (2020)

*Reconstructed from public reporting. Not Quibi's real business case.*

## The bet

A mobile-first streaming service of short, premium "quick bite" episodes, backed by Hollywood talent. Raised $1.75 billion, launched in April 2020, and shut down in December 2020 after falling short of its subscriber projections. ([Wikipedia](https://en.wikipedia.org/wiki/Quibi))

## Key assumptions (as publicly reported)

| Assumption | Value | Known before launch? | Source |
|---|---|---|---|
| Paid subscribers, end of year 1 | 7.4 million | Yes | [Tubefilter](https://www.tubefilter.com/tag/quibi/page/2/), [Yahoo / WSJ](https://ca.news.yahoo.com/quibi-confirms-shutting-down-world-215819623.html) |
| Subscribers after year 3 | 16 million | Reported | [Yahoo](https://ca.news.yahoo.com/quibi-hollywood-streaming-darling-burned-230610826.html) |
| Price | $4.99/month with ads, $7.99 without | Yes | [Tubefilter](https://www.tubefilter.com/?p=147062) |
| Year-1 subscriber revenue trajectory | ~$250 million | Reported | [TechCrunch](https://techcrunch.com/?p=2064273) |
| Year-1 content spend | $1.1 billion on 175 shows | Reported | [Yahoo](https://ca.news.yahoo.com/quibi-hollywood-streaming-darling-burned-230610826.html) |
| Year-1 advertising sold upfront | $150 million | Yes (late 2019) | [Wikipedia](https://en.wikipedia.org/wiki/Quibi), [Digiday](https://digiday.com/media/marketing-myopia-quibis-flameout-is-a-cautionary-tale-for-advertisers-keen-to-latch-on-to-the-next-big-thing-in-media) |
| Free trial at launch | 90 days | Yes | [Tubefilter](https://www.tubefilter.com/?p=147062) |

## What happened

- Of 910,000 people who downloaded the app in its first three days, 72,000 converted to paying subscribers (Sensor Tower estimate). ([TheWrap](https://www.thewrap.com/quibi-early-users-stick-around-after-free-trial))
- At shutdown it had about 450,000 paid subscribers, far off the 7.4 million goal. ([Next TV / WSJ](https://www.nexttv.com/news/quibi-autopsy-service-had-only-450000-paid-users-when-katzenberg-shut-it-down))
- Contributing factors cited: content that didn't generate buzz, weak subscriber growth, COVID-19, and a crowded streaming market. ([NBC News](https://www.nbcnews.com/business/business-news/look-why-quibi-failed-so-soon-after-launching-n1244312))

## Questions BetSizer should raise

- **Top-down vs. bottom-up:** 7.4M paid subscribers in year 1 implies what download volume and trial-to-paid conversion? Do comparable apps convert at that rate?
- **Sensitivity:** with $1.1B of content cost locked in, how far can subscribers fall before the case breaks?
- **What you'd have to believe:** the subscriber count needed to cover year-1 content spend at $4.99–$7.99/month.
- **Kill criterion:** a trial-to-paid conversion threshold at day 90 that would trigger a pivot.

## Inputs I added to complete the model

The reported figures don't cover everything a model needs, so I added these myself. They're labeled "my assumption" in the app:

- Addressable market: 100M US and Canada adult smartphone viewers (range 80–120M)
- Gross margin before content: 85% at launch, 90% at scale
- Content spend continues at the reported year-1 level of $1.1B a year (range $0.7–1.4B)
- $300M upfront for technology and launch marketing (range $200–400M)
- 12% discount rate, 5-year horizon
- Low end of the subscriber range: 2% of the market (2M subscribers)

Load the case from the app's case picker to see or change any of them.

## Result

| BetSizer view | What it showed | Would it have helped before launch? |
|---|---|---|
| **Validate first** | Peak market share ranked #1: the biggest NPV swing, with low confidence | **Yes.** Subscriber demand is what failed. Note that I rated it low confidence myself, because the only source was the company's own target with no outside comparison. |
| **What you'd have to believe** | Even at the reported targets (7.4M subscribers in year 1, 16M by year 3), the reconstructed case loses money: about **−$991M NPV**. Breaking even needs a peak share of about **21% (21M subscribers)**, above the optimistic end of the range, or content spend at or below about **$825M a year**, or a price of about **$94 a year** instead of $72. | **Yes, with a caveat.** It turns "will we hit 7.4M?" into "even 16M isn't enough unless content costs fall." That depends on my assumption that content spend continued at year-1 levels. |
| **Stage gate** | On the break-even path, year 1 would need about **9.5M subscribers** (21% peak × 1 ÷ 2.2-year ramp). A day-90 gate tied to trial-to-paid conversion would have shown the gap early: Sensor Tower estimated 72,000 paying subscribers from the first 910,000 downloads. | **Yes.** A gate would have limited how much was spent before the demand evidence came in. |
| **Top-down vs. bottom-up** | Year-1 top-down revenue of $524M vs. a bottom-up $144M (2M subscribers × $72): a 3.6× gap, flagged | **Not a fair pre-launch test.** The 2M figure is a mid-2020, post-launch estimate. It shows how the check works, not that it would have caught the problem in advance. |

**At the subscriber count Quibi actually reached** (about 450,000, or 0.45% share), the reconstructed NPV is about −$4.2B.

**Honest summary:** BetSizer would have pointed at the right assumption and turned it into a concrete gate. It would not have *proven* the plan wrong before launch, because demand was the unknown. That's the job of the gate, not the model.
