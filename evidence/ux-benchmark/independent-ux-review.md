# Independent UX review: Wall Verdict against the Mosart condensation checker

Reviewed by the evaluator (GLM-5.4) on 2026-12-08, from screenshots and traces only; no product code was read
for this note. Viewport 1366x625 for both products.

| | Ours | Competitor (Mosart) |
|---|---|---|
| First screen | `ours-first.png` (same capture as `evidence/eval/slice-r1/laptop-fold.png`) | `competitor-first.png` |
| Outcome | `ours-outcome.png` | `competitor-outcome.png` |
| Trace | `ours-trace.md`, re-run independently in `evidence/eval/slice-r1/laptop-case-results.json` | `competitor-trace.md` |

Both captures are "observed": real pages, real input, no account.

## Task

Compare 215 mm brick + 60 mm PIR + 12.5 mm plasterboard with a wood-fibre/lime build-up and an
un-insulated baseline at 20 °C / 55 % RH, find the wet months and whether the wall dries, copy a sourced report.

## First screen

- **Ours:** the tool is the page. A headline in the user's question ("Will your wall get wet inside?"), one
  sentence, a wall already drawn to scale with an "example" label, and one dark button above the fold.
  144 words above the fold; the button sits at y=560 in a 625 px fold.
- **Competitor:** a marketing header (navigation, "Start a project"), a cookie banner over the content, and
  a title with method jargon ("Condensation & dew-point checker", "Glaser method", "fRsi"). No calculator
  field is visible in the first screen capture; the builder's trace needed a cookie choice, scrolling and
  about 16 edits before a result appeared.
- **Verdict:** ours reaches a result in one click; the competitor needs a cookie choice, scrolling and
  about 16 edits before any number appears.

## Outcome

- **Ours:** one plain sentence first ("November to March: water forms between the solid brick and the
  internal wood-fibre board, and it dries out again within the year."), then twelve months, a chart with
  the wet boundary hatched, a limitation line, and a next step.
- **Competitor:** four labelled numbers ("Internal surface temperature 19.0 °C", "Surface factor fRsi 0.93",
  "Worst-case margin −167 Pa") and a status line ("Interstitial condensation predicted in the build-up"),
  with a green "Get it checked in WUFI" button and an email form next to it. It answers one winter
  condition, not twelve months, and cannot say whether the wall dries.
- **Agreement on the numbers:** for the same three build-ups the two tools give the same surface results:
  PIR 19.4 °C / fRsi 0.96 in both; wood-fibre 19.0 °C in both (fRsi 0.93 there, 0.94 here); baseline
  16.1 °C / 0.74 there, 16.2 °C / 0.749 here. Neither product's solver was inspected; this is an
  observation from the screen, and the materials are not identical named products.

## Where ours is better

1. Time to a real result: one click against roughly 16 actions.
2. The answer is a sentence that names months, the boundary and drying, not a status code.
3. Month-by-month result and a side-by-side comparison of up to three build-ups; neither exists there.
4. Copy report without an email address; the competitor offers "Email me this result".
5. Plain labels. The competitor shows "fRsi", "Glaser", "sd", "vapour control layer" without explanation.

## Where the competitor is better

1. **Bigger, calmer form.** Layer rows are taller, the unit is printed inside the field ("60 mm"), and the
   material names are short and never cut off. Ours truncates three of the three default material names
   in the closed picker ("Solid brick — Wier", "Wood-fibre insula", "Gypsum plasterbo").
2. **Fewer actions on screen.** Ours shows five buttons in one row under the form; the competitor shows
   two. Ours risks a wrong click before the first result.
3. **Own weather.** The competitor lets the user type an outside temperature and humidity. Ours offers
   named presets only (London, Edinburgh, ...), so a user with a project-specific climate cannot enter it.
4. **Text size.** The competitor keeps each block to one or two short lines; ours packs 12 px captions and
   14 px clauses into the result, so the key explanation ("What this means for you") is smaller than the
   17 px supporting text around it.
5. **Whitespace.** The competitor's result column has one idea per block. Ours puts four checks, each with
   two gauges and two captions, under the verdict, which reads as dense.

## What to take from the competitor

Print the unit inside the thickness field, widen the material picker or shorten the names, and move the
three secondary form actions ("Same wall, insulation outside", "Change these layers", "Add a layer") out
of the first row until a result exists. Do not copy its dark header, teal accent or "Get it checked in
WUFI" lead form.
