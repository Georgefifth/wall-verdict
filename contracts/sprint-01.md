# Contract: sprint-01

Written by the builder, reviewed by the evaluator BEFORE any code is written. Agree on what "done" means.
Each line is a behaviour the evaluator can check in a real browser or with a command. Use Given / When / Then.
Tick a box only when the evaluator's report says the behaviour passed.

## Scope

One sprint covering three things on the existing Wall Verdict page: (1) fixes for the three open
P2/P3 defects from slice Round 2 (`evaluation/bugs.md` §round 2 — the wet-boundary flag overprinting
"Outside", the clipped "Wood-fibre board — STEICOinternal" picker label, and the condensation gauge
that pins every failing total ≥ 100 g/m² at the same 82.8 % of the rule); (2) a custom outdoor monthly
climate editor, closing the #3 competitor gap in `evidence/ux-benchmark/independent-ux-review.md`
("Own weather — a user with a project-specific climate cannot enter it"); (3) an expandable
"Show worked equations" panel that prints the substituted formulas behind the active build-up's
solver output. Everything re-solves offline in the browser; no new network dependency, no new screen.

## Checks

### Defect fixes

- [x] Given the live page at 1366x625, when the visitor clicks "Check this wall, month by month" on
  the bundled example and the section drawing shows the red wet boundary, then the "gets wet here —
  <Month>" label and its leader line do not intersect the bounding boxes of the "Outside" or "Room"
  labels (measured with `getBoundingClientRect`, 0 px overlap, checked stable at 250 ms and 1.5 s
  after the click), the label's bounding box lies inside the drawing's SVG box, overlaps no other
  text element in the drawing, is not clipped, and its colour against the drawing fill measures at
  least 4.5:1; and the same holds at 1440x900 and at 390x760. Removes Round-2 defect 1 (`evidence/eval/slice-r2/wet-label-laptop-2x.png`).
- [x] Given the live page at 1366x625 with the default example build-up, when the visitor reads the
  closed material pickers, then the second row shows "Wood-fibre board — STEICOinternal" complete —
  no mid-word truncation, no ellipsis inside the visible label (measured as in
  `evidence/eval/slice-r2/fix-checks.json`: the label's text width in the picker's computed font,
  via `canvas measureText`, is ≤ the picker's `clientWidth` minus the 28 px dropdown arrow; and a
  2x screenshot shows the whole string) — and selecting each of the other 16 picker options one by
  one shows its full `pickerLabel` the same way at 1366x625. Removes Round-2 defect 2
  (`evidence/eval/slice-r2/form-row-2x.png`, `fix-checks.json` `pickerFit[1]`).
- [x] Given a solved build-up whose failing condensed total is ≥ 100 g/m², when the condensation
  gauge is drawn, then the rule is one linear scale whose two endpoints are printed on screen, and
  the value pill's centre lies within 1 percentage point of (total − lower endpoint) / (upper
  endpoint − lower endpoint) of the rule, measured with `getBoundingClientRect`. On that scale the
  three anchor stacks — 763.2 g/m² (215 mm brick, 60 mm wood-fibre board, 12.5 mm lime plaster,
  20 °C / 55 % RH, London), 3334.7 g/m² (275 mm brick, 50 mm wood-fibre board, 12.5 mm lime
  plaster, 20 °C / 70 % RH, London — the bundled example with its plasterboard row changed to lime
  plaster) and 5901.6 g/m² (the bundled example, 80 % RH, London) — land at three
  positions at least 10 percentage points apart. If a total exceeds the printed upper endpoint,
  the scale moves up to the next printed range and the endpoints change with it; a value below the
  printed maximum is never clamped at the end of the rule. Every failing value carries the word
  "Fail" and every passing value "Pass", whatever its position. The Round-1 invariants are
  asserted in `src/lib/gauge.test.ts` through `gaugePositions`: 0 g/m² is on the pass side of the
  limit tick, 7.6 g/m² is on the fail side, and the three anchor values have distinct positions.
  Removes Round-2 P3 (`evidence/eval/slice-r2/gauge-autofit.json`).

### Custom monthly climate editor

- [x] Given the live page, when the visitor activates the "Customise monthly weather" disclosure
  under Outside weather, then it expands in place (no new screen, no dialog required) to twelve
  month rows, each with an outdoor temperature field and a relative-humidity field pre-filled from
  the currently selected preset, and the disclosure is keyboard-operable with `aria-expanded`
  reflecting its state.
- [x] Given a solved result for the bundled example is on screen with the London preset and the
  disclosure is expanded, when the visitor changes January's outdoor temperature to −5 °C and
  leaves the field, then with no further click the climate tag beside "Outside weather" switches
  from "example data" to "custom climate", the January figure in the month strip or the verdict
  sub-line changes within 1 s, and the browser makes 0 network requests between the edit and the
  update (verified with a Playwright request listener — no weather API, no fetch of any kind).
- [x] Given a custom climate is active, when the visitor clicks the one-click reset control
  ("Back to <preset name>"), then all twenty-four fields return to the selected preset's published
  values, the tag switches back from "custom climate" to "example data", and the verdict sentence
  and the four check values are identical to those captured before the edit.
- [x] Given a custom climate with at least one edited month, when the visitor copies the report,
  then the report text contains "Custom monthly climate" (not the preset's source attribution as if
  it were measured data), lists all twelve monthly temperature/RH pairs and marks which months
  were edited, and states that the figures are user-entered rather than published means; the
  preset source line is either absent or clearly marked as the starting point.

### Worked calculation breakdown

- [x] Given a solved build-up, when the visitor activates "Show worked equations" on the result,
  then an inline panel expands (no new screen) showing, with the active build-up's own numbers
  substituted: (a) each layer's resistance R = d/λ and R_total = Rsi + ΣR + Rse with Rsi 0.13 and
  Rse 0.04 m²K/W printed; (b) U = 1/R_total; (c) fRsi = 1 − U·Rsi; (d) Tsi = Te + fRsi·(Ti − Te)
  using the outdoor temperature of the coldest month (the month with the lowest inside-surface
  temperature, which is the month behind the page's "coldest inside surface" figure); the line
  names that month. If the coldest month is not the worst-condensation month, the panel prints
  one line saying so ("Surface temperature is taken from February, the coldest month;
  condensation is worst in January"); (e) for the worst month, one row per layer "sd = μ·d" plus
  the total sd. Every printed result matches the number the page already shows for that build-up
  to the displayed precision (U, fRsi, the coldest inside-surface temperature and its month, the
  worst-condensation month), and matches `src/lib/uvalue.ts` and `src/lib/glaser.ts`
  (`npx vitest run` includes a test asserting the panel strings for a fixed two-layer wall, with
  the London preset so that the coldest month and the worst-condensation month differ). Every
  line carries the plain words from the `design/ux-contract.md` glossary beside its symbol
  (inside and outside surface film for Rsi and Rse, cold-surface factor for fRsi, "moisture
  blocked by this layer (m of air)" for sd), so no symbol appears alone.
- [x] Given the worked-equations panel is open, when the visitor edits a layer thickness or
  material and re-checks, then the panel's substituted numbers update to the new build-up; and the
  toggle is keyboard-operable (Enter and Space toggle it) and shows a focus ring when reached by
  keyboard (computed `outline-style` or `box-shadow` is not `none`), and its collapse returns the
  Verdict panel to within 2 px of its height before expansion with the verdict sentence unchanged.

### Regressions for the two new controls

- [x] Given the landing page with the new disclosure and the new toggle, at 1366x625 and
  390x760, then at 1366x625 the section drawing, the three layer-table rows and the primary
  pill are fully above the fold (each bottom edge ≤ 625 px, `getBoundingClientRect`), and at
  390x760 the headline, the one-sentence purpose, the section drawing and the primary pill are
  visible without scrolling (each bottom edge ≤ 760 px), as in slice check 1 and
  `design/direction.md`; there is no horizontal scrolling (`document.documentElement.scrollWidth`
  ≤ `window.innerWidth`); and exactly one visible button has the primary pill's dark fill
  (`rgb(27, 26, 23)` computed background), so neither new control is a filled dark button.
- [x] Given the disclosure is expanded at 390x760, then the twelve month rows fit with no
  horizontal scrolling, and every field is at least 44 px tall with text of 16 px or more.

## Edge cases

- [x] Given a solved result is on screen and the custom climate disclosure is expanded, when the
  visitor enters an out-of-range or non-numeric value — outdoor temperature −31 or 46 °C (allowed
  range −30 °C to 45 °C), RH 9 or 101 % (allowed range 10 % to 100 %), or "abc" — and leaves the
  field (blur or Enter) or presses "Check this wall, month by month", then validation follows the
  existing `src/lib/input.ts` pattern: the offending field is marked and focused, the message
  names the allowed range, the typed text stays in the field (the fields are text inputs with
  `inputMode="decimal"`, as the thickness fields are), every other month's values survive, the
  last valid solve stays on screen (no nonsense is computed from the invalid row), and correcting
  the value re-solves. Unit-tested in an `input.test.ts`-style test for the new climate range
  function.
- [x] Given a custom climate is active for build-up B, when the visitor adds a comparison build-up
  or the un-insulated baseline, then every column's figures equal a fresh solve of that column's stack against the custom
  climate (`npx vitest run` includes a test that runs `solveYear` for each column's stack with
  the custom climate and compares the printed totals), the weather line above the columns
  carries the same "custom climate" tag as the "Outside weather" row, and no column shows the
  "example data" tag or a preset's source line of its own.
- [x] Given a custom climate is active, when the visitor picks a different preset from the climate
  dropdown, then the custom values are replaced by the newly selected preset (tag returns to
  "example data") — one obvious behaviour, no half-merged state.
- [x] Given the stack 15 mm cement-lime render, 50 mm wood-fibre board and 12.5 mm gypsum
  plasterboard (outside to inside), room 20 °C / 55 % RH, London preset — which
  `src/lib/glaser.ts` solves as condensing at the render/wood-fibre interface, 15 mm of
  77.5 mm from the outside face, worst month January, 622.4 g/m² over the year — when the
  visitor presses "Check this wall, month by month" and the drawing renders at 1366x625 and
  390x760, then the wet label is repositioned (inside the plot, or above or below the
  end-label row), neither it nor its leader line overlaps the "Outside" or "Room" label
  (0 px, `getBoundingClientRect`, checked 250 ms and 1.5 s after the click), and it never
  leaves the drawing's bounds.
- [x] Given the condensation gauge, when the failing total is very large (≥ 5900 g/m²) or very
  small (0.05–100 g/m²), then the pill's centre is within 1 percentage point of the linear
  position computed from the printed endpoints (or, above the printed maximum, the endpoints
  have changed as the gauge check describes), the word "Fail" is shown, and two different totals
  do not share a pill position unless they are within 1 percentage point of each other on the
  scale — the rescale must not become a new autofit where the pill is pinned and only the axis
  numbers move.
- [x] Given the worked-equations panel is open, when an edit changes the worst-condensation month
  (e.g. January → November), then the sd table switches to the new month and names it; and when
  an edit changes the coldest month, the Tsi line switches to it and names it.

## Not in this contract

- The remaining Round-2 P3 items not listed above: five-controls-in-a-row, "example data" tag
  contrast 4.48:1, "Pa" margin wording, sub-line vs check-row fRsi precision, "can dry ≥ 0 g/m²"
  drying-limit text, source-link and Sources-table column widths, monospace brand/tags. They stay
  open in `evaluation/bugs.md` for a later polish sprint.
- Indoor (room) condition editing beyond the existing temperature/RH fields — the custom editor
  covers outdoor monthly values only.
- Saving, exporting or sharing custom climates; no localStorage, no accounts (per `project/spec.md`).
- Any new material rows, climate presets, build-up slots, or 2-D/transient hygrothermal features.
- Copy changes to README, claims or the video storyboard (Stage 4 "Always" items are handled when
  the sprint ships, not specified here).
- Redesign of the gauge component beyond the condensation scale fix; fRsi/Tsi/drying scales keep
  their Round-1 geometry.
