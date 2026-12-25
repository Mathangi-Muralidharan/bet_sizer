# Back-tests: would BetSizer have caught it?

I reconstructed three public new-market bets with known outcomes, to test whether BetSizer's views (assumption ranges, sensitivity, "what you'd have to believe") would have flagged the risk before launch.

**These are reconstructions from public reporting, not the companies' real business cases.** Every input has a source link. Where a figure was published after launch, it's marked.

| Case | Outcome | Why it's in the set |
|---|---|---|
| [Quibi](quibi.md) | Failure: shut down about 8 months after launch | Clear public demand forecast, missed by more than 10× |
| [Nintendo Switch](nintendo-switch.md) | Success: beat its own forecast | Shows that *under*-forecasting is also costly |
| [Juicero](juicero.md) | Failure: shut down 16 months after launch | Failure came from a value assumption, not a number, so it tests the tool's limits |

## Rules I followed

1. Prefer information available **before launch**. Anything published later is labeled.
2. Record a source for every input.
3. Report what the tool **misses**, not only what it catches.

## Results

| Case | What BetSizer caught | What it missed or couldn't test |
|---|---|---|
| **Quibi** | Ranked subscriber share as the #1 assumption to validate. Showed that, under my added cost assumptions, even the reported 16M-subscriber target didn't break even (≈21M needed). Produced a year-1 gate (≈9.5M subscribers) that would have exposed the gap within months. | Couldn't prove the plan wrong before launch, because demand was the unknown. The bottom-up check used post-launch data, so it doesn't count as a pre-launch catch. |
| **Nintendo Switch** | Shows the value of ranges: the 10M forecast sat at the cautious end of its reference class (Wii U to Wii), and the actual 17.8M fell inside a range built from it. | Not run as a full financial case: only unit forecasts are public. |
| **Juicero** | The must-be-true register captures the belief that failed ("customers need the press"), with an obvious test. | Numbers alone would not have flagged it. The tool only surfaces beliefs someone writes down. |

**Overall:** BetSizer is good at pointing to *which* assumption decides a case and turning it into a gate. It isn't a crystal ball: it can't confirm demand that hasn't been tested, and it can't spot a belief nobody records.
