# Validation

How I checked that BetSizer's numbers and features work.

## 1. Financial math vs. spreadsheet formulas

For six scenarios (the sample case and the Quibi back-test, each in cautious, base and optimistic), I exported BetSizer's yearly cash flows and recalculated them two independent ways:

- **Spreadsheet:** `=CF0 + NPV(rate, CF1:CFn)` and `=IRR(CF0:CFn)` in a workbook recalculated by LibreOffice Calc, which follows Excel's definitions
- **Python:** the `numpy-financial` library (`npv`, `irr`)

| Case | Scenario | NPV, BetSizer | NPV, spreadsheet | IRR, BetSizer | IRR, spreadsheet |
|---|---|---|---|---|---|
| Sample | Cautious | −$56.74M | −$56.74M | none | none |
| Sample | Base | $6.66M | $6.66M | 13.59% | 13.59% |
| Sample | Optimistic | $129.70M | $129.70M | 61.54% | 61.54% |
| Quibi | Cautious | −$5,256.63M | −$5,256.63M | none | none |
| Quibi | Base | −$990.85M | −$990.85M | −63.87% | −63.87%* |
| Quibi | Optimistic | $4,840.84M | $4,840.84M | 428.94% | 428.94% |

All NPVs match to six decimal places. All IRRs match `numpy-financial` exactly.

\* **One finding worth noting.** For the Quibi base case, the spreadsheet's `IRR()` returned an error from its default starting guess of 10%. With a starting guess of −50% it found −290.66%, a mathematically valid but meaningless answer below −100%. With −60% it returned −63.87%, matching BetSizer. These cash flows are negative in almost every year, so the IRR equation has more than one solution. BetSizer only searches between −99% and 1,000%, so it always returns the meaningful one, or "none" if there isn't one.

## 2. Model rules checked

- **Cautious and optimistic** put each input at its worse or better end, using each input's direction (higher share is better; higher cost is worse).
- **Break-even** values were checked by plugging them back in: NPV returns to zero.
- **Range order:** the app flags any row where low > base or base > high.

## 3. Interface tests (automated browser run)

| Check | Result |
|---|---|
| Sample case loads with headline results and no script errors | Pass |
| Editing an input updates every view (base share 7% → 5% turns NPV negative) | Pass |
| Invalid range (low above base) is highlighted | Pass |
| Edits survive a page reload; "Reset this case" restores the original | Pass |
| "Suggest a gate" adds a gate from the break-even share | Pass |
| Switching to the Quibi back-test, new blank case, export and re-import | Pass |
| Print view shows only the memo | Pass |
| Phone-width screen (390px) in dark mode: no sideways scrolling | Pass (after fixing an overflowing case picker) |

## 4. Not yet validated

- **Real users.** No one outside my own testing has used it yet. Tester results will go in [feedback.md](feedback.md).
- **Model simplicity.** No tax, working capital or depreciation, by design (see the [PRD](PRD.md)). Results are for comparing assumptions, not for final financial approval.
