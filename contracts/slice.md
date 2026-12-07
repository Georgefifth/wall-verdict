# Contract: Wall Verdict slice 1

Written by the builder, reviewed by the evaluator BEFORE any code is written. Agree on
what "done" means. Each line is a behaviour the evaluator can check in a real browser or
with a command. Use Given / When / Then. Tick a box only when the evaluator's report
says the behaviour passed.

## Scope

This slice is the whole product loop: a pre-filled layered wall build-up that a visitor
can solve month by month with the monthly Glaser method of BS EN ISO 13788, edit with
their own materials and thicknesses, compare across up to three build-ups, and copy out
as a text report that cites the threshold it was checked against and the source of every
λ and μ. Everything here runs client-side in the browser: no account, no API key, no
server call, no external service on the critical path.

Numeric tolerances named below are asserted in `src/lib/` unit tests (Vitest), and the
published reference example used by the accuracy check, with its URL and
interface-by-interface numbers, is recorded in
`evidence/research/material-properties.md` §3 before the solver tests are written; the
two open-repository candidates already listed there are the starting point. Public URL
for all browser checks is `project/config.json` → `live_url`; local run is
`npm install && npm run dev`.

Before the layer editor is built, the picker offers brick, rigid foam board, wood-fibre
insulation board, lime plaster and plasterboard, each with a declared λ and μ and a
citable source per `evidence/research/material-properties.md` §6; if any cannot be
sourced, the representative case in `project/spec.md` is amended by agreement before
building, never approximated.

## Checks

- [ ] Given a first-time visitor opens the public HTTPS URL with a clean browser
  profile, when the page finishes painting, then a named wall build-up (275 mm solid
  brick, 50 mm internal insulation, 12.5 mm plasterboard, 20 °C and 60 % RH inside) is
  already drawn to scale with its millimetre dimensions, one dark primary pill is
  visible above the fold at 1366x625 and at 390x760, and no field requires input before
  an answer is possible.
- [ ] Given that visitor, when they click "Check this wall, month by month", then the
  twelve-month verdict is on screen within 1 second of the click, with no loading
  spinner longer than 300 ms and no network request to any third-party host during the
  interaction.
- [ ] Given the same visit, when they read the Verdict panel, then the first element is
  a single plain sentence that names the failing month or months, the layer boundary
  where water appears, and whether the wall dries over the year, and the twelve month
  cells that carry a damp state also carry a word and an icon so colour is never the
  only signal.
- [ ] Given the built-in example wall, when the solve runs for a UK winter design month,
  then the reported condensing interface is the boundary the hand-computed check in
  `src/lib/glaser.test.ts` predicts, the temperature profile is monotonic across the
  build-up, and the actual vapour-pressure polyline crosses the saturation polyline at
  the same interface position where the red wedge is drawn, within 2 px at 1366x625, on
  both the chart and the section drawing.
- [ ] Given a published worked Glaser example whose interface-by-interface temperatures
  and vapour pressures are recorded with their source URL in
  `evidence/research/material-properties.md` §3, when the solver runs that build-up and
  those conditions, then every interface temperature matches within 0.2 °C and every
  vapour pressure within 3 %, and the test names the source URL. If no such example can
  be recorded, this check fails and the cut line in `project/spec.md` Risks row 2
  applies.
- [ ] Given a user who wants to test their own job, when they open the layer editor and
  enter the representative case from `project/spec.md` — 215 mm solid brick, 60 mm rigid
  foam insulation board (the picker row "a rigid foam insulation board, e.g. PIR", with
  a declared λD and μ from a named product source) and 12.5 mm plasterboard, room at
  20 °C and 55 % RH — then the tool produces a verdict for that stack alone, distinct
  from the bundled example, and it is reachable from the landing page in at most 4
  clicks and 6 field edits. Opening the material picker and choosing a row counts as one
  field edit.
- [ ] Given that same case, when they add a second build-up replacing the foam with
  60 mm wood-fibre insulation board (a named product with a declared λD in the
  0.036–0.050 W/m·K range — not the solid-softwood figure 0.16) and the plasterboard
  with 12.5 mm lime plaster with a named citable source, then both build-ups render side
  by side with one twelve-month strip each, and the two results differ in a way that
  changes the decision: either one build-up has zero net annual accumulation (condensed
  quantity no greater than drying capacity) while the other has a positive net
  accumulation, or the annual condensed quantities differ by at least a factor of two
  and by at least 50 g/m². If neither form of discrimination holds with the sourced
  material values, this check fails.
- [ ] Given the two build-ups from the comparison check, when the user adds the
  un-insulated baseline (215 mm brick plus 12.5 mm plasterboard) as a third build-up,
  then all three render at 1366x625 as three columns each with its own twelve-month
  strip, and at 390x760 through the segmented control, with no horizontal overflow.
- [ ] Given the conditions row, when the user reads it, then the active climate preset
  is named and tagged "example data", the user can pick a different preset of published
  monthly means, and picking one re-solves with no network request.
- [ ] Given a build-up already entered in the layer editor, when the user adds a fourth
  layer (for example an exterior render), then the section drawing, the solve and the
  copied report all include it.
- [ ] Given any solved build-up, when the user looks at the checks list, then the
  surface-mould check prints the internal surface temperature Tsi and the factor fRsi
  against the published thresholds (fRsi >= 0.75 and Tsi >= 15 °C) with the source cited
  on screen, and for a wall with U = 0.7 W/m²K and Rsi = 0.13 m²K/W at 20 °C inside and
  0 °C outside the unit test asserts fRsi = 0.909 and Tsi = 18.2 °C.
- [ ] Given any solved build-up, when the user reads the U-value line, then U equals
  `1 / (Rsi + Σ(dᵢ/λᵢ) + Rse)`, hand-computed for a two-layer wall in
  `src/lib/uvalue.test.ts`, and the line is labelled as an ISO 6946 series calculation.
- [ ] Given a user who wants to hand the result to a builder, when they press "Copy the
  report", then the clipboard contains plain text naming the method, each layer with its
  λ, μ and source URL, the failing months with quantities, the threshold clause source,
  and the limitation line, and the screen confirms what was copied.
- [ ] Given the solved result view pinned to the top of the Verdict band at 1366x625,
  when the user reads the panel, then the limitation line ("one-dimensional steady state
  solved per month; no moisture storage, no rain, not a WUFI result") is visible without
  scrolling, and at 390x760 it is visible inside the Verdict panel without any click or
  disclosure. It sits directly under the verdict sub-line, so the tool states what it
  cannot do beside the answer rather than in a footer.
- [ ] Given any layer row in the editor, when the user reads it, then the material name,
  the thickness, its λ, its μ and the source that number came from are all visible in or
  one click from that row, and the same material used in two different build-ups shows
  the same numbers and the same source, because published design values disagree between
  tools (brickwork outer leaf appears as λ 0.77 with μ 10 on one free calculator and
  λ 1.000 with μ 25 on another) and we never present one unattributed figure as the
  truth.
- [ ] Given each of the three threshold checks on the result sheet (month-by-month
  condensation, drying capacity, surface mould), when the user looks at it, then the
  value, the limit and the pass or fail are all readable without relying on colour: a
  threshold rule with the limit ticked and captioned, the computed value placed against
  it, and a glyph plus a word for pass or fail. The U-value line prints the computed
  value with its unit and method label and carries no pass/fail glyph, because the tool
  does not judge it against a regulatory limit.
- [ ] Given the deployed site, when `python3 scripts/gate.py` runs the browser probe
  against `live_url`, then there are zero console errors, no horizontal overflow at
  390 px, and body text computed at 16 px or larger.

## Edge cases

- [ ] Given a layer whose thickness field is left blank or set to 0, when the user tries
  to check the wall, then the offending row is pointed at with a message naming the
  allowed range (1 mm to 400 mm per layer, under 1000 mm total), the primary action does
  not produce a verdict, and whatever the user typed stays in the field with focus moved
  to it.
- [ ] Given indoor relative humidity of 95 % (above the method's published validity),
  when the user runs the check, then the tool refuses with a plain explanation that this
  is outside what the method can answer and one concrete next step, instead of printing a
  number.
- [ ] Given a material that has no citable λ and μ pair in the shipped table, when the
  user browses the material picker, then that material is absent rather than
  approximated, and the Sources panel states that only materials with a published source
  are offered.
- [ ] Given only one layer in the stack, when the user tries to check it, then the
  message explains that at least two layers are needed and offers "load the example
  wall" as the way forward.
- [ ] Given a build-up that condenses in no month at all, when the verdict renders, then
  the page still gives an explicit pass sentence with the nearest-miss margin and the
  surface-mould result, rather than an empty chart or a silent zero.
- [ ] Given a keyboard-only user, when they tab through the page, then focus order
  follows the visual order, every control shows a visible focus ring, Enter in a
  thickness field runs the check, and each month cell is reachable and announces its
  month, state and quantity through its accessible name.
- [ ] Given five real-input fixtures built from published practitioner cases (see
  `evaluation/fixtures.md`, at least one negative), when each is run, then its result is
  recorded in `evaluation/fixture-results.md` including any failure, with the source URL
  that supplied the input.

## Not in this contract

- 2-D thermal bridging or junction psi values, and anything requiring geometry the method
  cannot see.
- Transient hygrothermal modelling: capillary storage, moisture storage functions,
  built-in construction moisture, seasonal hysteresis. This is the monthly steady-state
  screen, and it says so.
- Driving rain, wind pressure, air leakage, condensation on windows, and any live weather
  feed or API.
- Accounts, saved walls, shareable URLs, PDF or spreadsheet export, email, and multi-user
  anything.
- Cost, payback, carbon, U-value optimisation and product recommendations; the U-value is
  reported because the same resistances produce it, not because the tool ranks options
  by price.
- Structural, fire, acoustic or ventilation calculation, and any wording that reads as
  building-control approval or a professional sign-off.
- Mobile app behaviour, offline install / service worker caching, internationalisation,
  and dark mode.
