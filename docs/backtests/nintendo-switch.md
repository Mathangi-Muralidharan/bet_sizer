# Back-test: Nintendo Switch (2017)

*Reconstructed from public reporting. Not Nintendo's internal business case.*

## The bet

A hybrid home/portable console launched March 3, 2017, following the Wii U, which sold only 13.6 million units over its life. ([IBTimes / WSJ](https://ibtimes.com/nintendo-switch-sales-numbers-nintendo-wants-sell-10-million-switch-consoles-year-2531433))

## Key assumptions (as publicly reported)

| Assumption | Value | Known before launch? | Source |
|---|---|---|---|
| Units shipped by March 31, 2017 | 2 million (initial plan) | Yes | [Nintendo Life](https://www.nintendolife.com/news/2017/04/nintendo_switch_smashes_target_with_2_74_million_hardware_sales_in_march), [Ubergizmo](https://www.ubergizmo.com/2017/07/switch-demand-exceed-nintendo-estimates) |
| Units in fiscal year to March 2018 | 10 million | No, announced April 2017, after launch | [Game Informer](https://gameinformer.com/b/news/archive/2017/04/27/nintendo-reports-that-switch-is-off-to-a-great-start.aspx) |
| Reference class: Wii U lifetime | 13.6 million units | Yes | [IBTimes](https://ibtimes.com/nintendo-switch-sales-numbers-nintendo-wants-sell-10-million-switch-consoles-year-2531433) |
| Reference class: Wii first year | ~20 million units | Yes | [IBTimes](https://ibtimes.com/nintendo-switch-sales-numbers-nintendo-wants-sell-10-million-switch-consoles-year-2531433) |

## What happened

- Switch sold 2.74 million units in its first month, beating the 2 million plan. ([Destructoid](https://www.destructoid.com/?p=219137))
- Nintendo said actual demand surpassed its estimates globally and it increased production. ([Ubergizmo](https://www.ubergizmo.com/2017/07/switch-demand-exceed-nintendo-estimates))
- By the end of March 2018 it had sold 17.8 million units, which Statista describes as exceeding Nintendo's forecast by 40%. ([Statista](https://www.statista.com/chart/amp/34585/nintendo-switch-2-launch-sales-forecast))

## Why it's in the set

Most business-case advice is about avoiding over-optimism. Switch shows the opposite risk: a cautious plan, anchored on the Wii U flop, meant supply couldn't keep up with demand at launch.

## Questions BetSizer should raise

- **Range, not a point:** the reference class spans the Wii U (weak) to the Wii (very strong). A single base case hides that spread.
- **Upside planning:** if demand lands at the high end, what capacity is needed, and what does a stock-out cost?

## Result

**Not run in the app.** Nintendo's public forecasts cover units, not price, cost or investment, so a full financial case would rest mostly on my own guesses. Instead I tested the part of BetSizer that applies: ranges.

| | Units | Source |
|---|---|---|
| Reference class, weak end: Wii U, whole life | 13.6M | IBTimes / WSJ |
| Reference class, strong end: Wii, first year | ~20M | IBTimes / WSJ |
| Nintendo's forecast for its first full fiscal year (announced after launch) | 10M | Game Informer |
| Actual sales by end of March 2018 | 17.8M | Statista |

The 10M forecast sat at the **cautious end** of its own reference class, and the actual result landed near the strong end. A single base case anchored on the Wii U hid that spread. Entered as a range (low near the Wii U pace, high near the Wii), the actual outcome falls **inside the range**, and the tornado chart would have made demand the top question.

**Takeaway for the product:** BetSizer's cautious and optimistic scenarios aren't only for spotting downside. Planning capacity for the optimistic end is part of the decision too. That's now a roadmap item: show the capacity needed at the optimistic end, next to the cash at risk at the cautious end.
