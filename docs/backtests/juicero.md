# Back-test: Juicero (2016–2017)

*Reconstructed from public reporting. Not Juicero's real business case.*

## The bet

A Wi-Fi-connected countertop juice press plus a subscription for single-serving produce packs, modeled on recurring-revenue businesses. Raised about $120 million from investors including Google Ventures and Kleiner Perkins. ([NPR](https://www.npr.org/sections/thetwo-way/2017/04/21/525055713/juicero-ceo-says-luxury-juicer-is-much-more-than-juice-internet-is-unimpressed), [Axios](https://www.axios.com/wi-fi-juice-maker-juicero-is-shutting-down-2480399093.html))

## Key assumptions (as publicly reported)

| Assumption | Value | Source |
|---|---|---|
| Press price at launch | $699, later cut to $400 | [Harvard Digital Initiative](https://d3.harvard.edu/platform-digit/?p=6124), [CBS News](https://www.cbsnews.com/philadelphia/news/400-juicer-shuts-down) |
| Produce pack price | $5–8 each | [Harvard Digital Initiative](https://d3.harvard.edu/platform-digit/?p=6124) |
| Business model | Hardware plus recurring pack subscription | [NPR](https://www.npr.org/sections/thetwo-way/2017/04/21/525055713/juicero-ceo-says-luxury-juicer-is-much-more-than-juice-internet-is-unimpressed) |
| **Unstated core assumption** | Customers need the $400+ press to get the juice | — |

## What happened

- In April 2017, Bloomberg showed the packs could be squeezed by hand with nearly the same results as the press. ([Wikipedia](https://www.wikipedia.org/wiki/Juicero))
- The company was trying to bring the price down to about $200. ([CBS News](https://www.cbsnews.com/philadelphia/news/400-juicer-shuts-down))
- It shut down in September 2017, about 16 months after launch, after selling over a million produce packs. ([TechCrunch](https://techcrunch.com/2017/09/01/rip-juicero-the-400-venture-backed-juice-machine), [TechCrunch](https://techcrunch.com/2017/09/01/rip-juicero-the-400-venture-backed-juice-machine/amp))

## Why it's in the set: testing the tool's limits

Juicero's packs did sell. The failure was a **value assumption** ("you need the press") rather than a market-size number. A financial model can look healthy while resting on a belief nobody tested.

## Questions BetSizer should raise

- **Assumption register:** does the tool let you record non-numeric "must be true" assumptions, and flag ones with low confidence and no evidence?
- **Kill criterion:** "If customers can get most of the value without our hardware, stop."

## Result

**Not run as a financial case**, because the public record has no market-size or volume forecast to reconstruct.

What the test showed about BetSizer:

- **The numbers alone would not have flagged it.** A model with a reasonable press price, pack volume and margins can look healthy while the business rests on an untested belief.
- **The must-be-true register is the part that applies.** Recorded honestly, the belief "customers need the press to get the value" would sit at low confidence with an obvious test: compare juice from the press with juice squeezed by hand. That's essentially the test Bloomberg ran.
- **This is why the must-be-true beliefs appear in the memo** under "What must be true," next to the numeric break-even conditions, instead of being hidden in a notes field.

**Limitation I'm keeping visible:** BetSizer can only surface beliefs that someone writes down. It can't find a blind spot for you.
