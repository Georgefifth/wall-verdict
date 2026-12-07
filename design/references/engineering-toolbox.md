# The Engineering ToolBox — thermal conductivity table

**URL:** https://www.engineeringtoolbox.com/thermal-conductivity-d_429.html
**Captured:** 2026-12-07 (HTTP 200, title "Thermal Conductivity of Common Materials - Solids, Liquids and Gases"; final URL carries `#gsc.tab=0` from their site-search widget)
**Screenshots:** `engineering-toolbox.png` (page top, 1366x800), `engineering-toolbox-table.png` (the data table, scrolled). Both succeeded.
**Role:** not a product — this is where a building-physics person currently goes to look up λ and μ by hand, so it is both the *layout archetype* for a dense numeric table and the *competitive baseline for our material library*.

## Layout

Nothing is designed. Browser-default Times/Arial, blue underlined links, a red logo, a yellow "print view" box, a left index of ~25 subject categories, a Google "ENHANCED BY" search box, and a full-width display ad between the heading and the content. The table is the only thing that works.

## What we borrow

1. **One row per material, 1px horizontal rules, zero vertical rules, zero cards.** Measured from the live DOM: the data table has **319 rows**, cell borders are `0px none` on all sides except `border-bottom: 1px rgb(204, 204, 204)` on body rows and `1px rgb(192, 192, 192)` under the header; the table is 652px wide; there is no card, no radius, no shadow, no zebra striping beyond a flat yellow header fill. That is the exact structure our material table wants — thin rules instead of boxes, and the whole 15–25 row λ/μ library visible at once without any expansion.
2. **Uncertainty carried in the cell, not in a tooltip.** Values appear as ranges in the number column itself ("0.43 - 0.48" for lean beef at 78.9 % moisture, "36 / 26" for alumina at two temperatures), and an empty cell means "no data here" rather than a dash or a zero. Our table should show a sourced single value with the range available as the cited spread, and never invent a number for an empty cell.
3. **Superscript source markers on the material name.** Rows read `Asbestos-cement board1)`, `Asbestos-cement sheets1)`, `Asbestos, loosely packed1)` — a footnote index attached to the *row label*, so the reader knows which figures are softer than others. This is the mechanism we need anyway for the truth rule, and it costs nothing: a small superscript on each layer that resolves to a source line under the table. Their marker is a bare `1)`; ours should resolve to something re-usable ("BS EN ISO 10456", "manufacturer datasheet X, rev. Y", "Open Government Licence publication").
4. **Alphabetical order as the default sort, with the unit in the column header, not repeated per cell.** Header is `Material/Substance` then `Thermal Conductivity - k - W/(m K)` with the temperature of each column stated above it (`25 °C (77 °F)`). One unit per column. Our layer table should do the same: `mm` and `λ` and `μ` and `s_d` as column headers, values bare and right-aligned.

## What we reject

- **The whole visual skin.** Ad blocks, yellow fills, blue underlined links, 12.8px Arial, centred numbers. Measured: every data cell is `textAlign: center` at `font-size: 12.8px`. Centred digits cannot be scanned for magnitude — our numbers are **right-aligned tabular numerals at 16px minimum**, which is both more readable and a direct improvement a user will notice.
- **No provenance at all on most rows, and no temperature/ageing caveat attached to the figure.** The page's own framing is "Essential data for engineers" with no licence and no standard named. Our differentiator is the opposite: every row cites its source, and the report repeats the citation next to the verdict.
- **A lookup table as the product.** Here the user copies a number into Excel or another tab. We make the number the input to an answer, in the same screen.
