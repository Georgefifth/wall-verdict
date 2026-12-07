# Evaluation: slice round 1

- contract: slice
- round: 1
- verdict: FAIL
- scores: function=3 clarity=3 design=3 originality=3 craft=3 truth=3
- p0: 0
- p1: 2
- stranger_test: PASS
- product use: PASS
- builder_model: Sonus + Qwen3.8-Max
- evaluator_model: GLM-5.4

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Evaluated against the live URL in `project/config.json` (`https://stem-for-tomorrow.vercel.app`) on 2026-12-08
with Playwright from a clean browser profile. No product source was edited and none was used as evidence:
every line below comes from the deployed page, from the unit tests run with `npx vitest run`, or from a
hand calculation. Evidence is in `evidence/eval/slice-r1/` unless a path is given.

## Defects first

1. **P1 | The gauges do not show the value against the limit.** On every result the limit tick sits at the
   same place and the value pill moves very little, whatever the numbers. A passing "0 g/m² formed" lands
   on the fail side of its limit tick (value at 70 %, tick at 62 % of the rule); the failing baseline
   fRsi 0.749 (limit ≥ 0.75) lands on the pass side (value at 29 %, tick at 38 %). The check reads
   "Fail" and "Pass" in words, so the status is still readable, but the drawing says the opposite.
   Reproduce: open the page, click "Check this wall, month by month", look at checks 1 and 2; then add
   the un-insulated baseline and look at check 3. Evidence: `gauges-fonts.json` (positions),
   `check-13-gauges-example.png`, `check-13-gauges-baseline.png`, `case-13-accumulating-checks.png`.
2. **P1 | The baseline is described as failing a limit it passes.** With the un-insulated baseline active
   (215 mm brick + 12.5 mm plasterboard) the verdict sub-line reads "Risk of black mould: fails both
   limits (fRsi 0.75, coldest inside surface 16.2 °C)". Tsi 16.2 °C is above its 15 °C limit, and the
   check row itself shows Tsi passing; only fRsi 0.749 fails. The sub-line also rounds 0.749 to "0.75",
   the exact limit. Reproduce: click "Check this wall", "Compare a second build-up", "Add the
   un-insulated baseline". Evidence: `laptop-case-results.json` (`baseline.subline`,
   `baselineMouldRow`), `laptop-case-06-baseline-verdict.png`, `laptop-case-06b-baseline-mould-row.png`.
3. **P1 | Contract edge case 7 is not met.** `evaluation/fixtures.md` and
   `evaluation/fixture-results.md` do not exist, and `evidence/slice/fixture-provenance.json` lists
   the five published fixtures as unresolved. Only the Physibel single-condition example is runnable,
   and it is covered by a unit test rather than by a recorded run. Evidence: directory listing,
   `evidence/slice/fixture-provenance.json` (`unresolved`).
4. **P2 | The un-insulated baseline is given advice about insulation it does not have.** Its "What this
   means for you" line says "move the insulation to the outside face, or choose a more vapour-open
   insulation board". Evidence: `laptop-case-results.json` (`baseline.action`).
5. **P2 | Material names are cut off in the closed picker.** The three default rows read "Solid brick —
   Wier", "Wood-fibre insula", "Gypsum plasterbo". Evidence: `laptop-fold.png`.
6. **P2 | "Change these layers" leaves focus on the weather dropdown, not on the first layer**, and
   "Compare a second build-up" opens a copy with the insulation moved outside the brick, so the new
   build-up needs an extra move before it represents anything. Evidence: `explore-compare1.txt`,
   `explore-compare-editor.png`, `laptop-case-results.json` (`steps`).
7. **P2 | The explanation text is the smallest text on the result.** The limitation line, "What this
   means for you" and the check clauses are 14 px; gauge captions and limit captions are 12 px; the
   "Worst" label in the side-by-side table is 9 px on desktop. Evidence: `gauges-fonts.json` (`fonts`),
   `text-under-12px.json`, `latest.json` (41 % of text under 14 px on desktop, 54 % on mobile).
8. **P2 | "Condensation, month by month" shows "Fail" with the limit "0 g/m² formed" for a build-up that
   the verdict says dries out within the year.** The verdict sentence and check 2 say the wall is fine
   at the end of the year; check 1 says "Fail". Both are defensible readings of the method, but a
   first-time user sees "Fail" under a sentence that ends well. Evidence:
   `laptop-case-04-C-verdict.png`, `laptop-case-results.json` (`buildupC.checks`).
9. **P2 | Five buttons share the row under the form** (one primary, four secondary) before any result
   exists. Evidence: `laptop-fold.png`.
10. **P2 | On a slow network the page is blank for the whole download of the script** (5 s in the test)
    with no loading state. Not required by the contract; noted because the product's own rule asks for
    feedback after 1 s. Evidence: `edge-14-slow-network-1.5s.png`, `edge-results-4.json`.
11. **P3 | Small wording and layout edges:** the pass sentence gives its margin in "Pa" without saying
    what a Pa is ("229 Pa from forming water"); an edited build-up keeps the name "Example wall —
    brick, insulated inside"; the report calls the PIR board "Foil-faced PIR" where the picker says
    "Rigid foam insulation board (PIR)"; the chart caption stays on a month after a dry month is
    chosen; "12.5 mm" touches the "0 mm" mark on the drawing; with one layer the same message appears
    twice; month cells with three lines ("Worst / Wet / +249.7 g/m²") are tight at 1366 px. Evidence:
    `edge-06-one-layer.png`, `laptop-case-04-C-verdict.png`, `laptop-clipboard-report.txt`,
    `edge-16-dry-month-detail.png`.

Not defects, recorded so nobody re-tests them: the 30 s "verdict visible" timer in
`stranger-mobile-log.txt` and the `orderOk:false` tab-order flag in `edge-results-2.json` were faults in
my scripts (`stranger-log-note.txt`).

## Contract checks

1. Example wall drawn to scale, primary pill above the fold, nothing to fill in: **PASS**. 275/50/12.5 mm
   drawn at 1.013 px/mm; pill at y=560 h=44 (1366x625) and y=704 h=44 (390x760). `laptop-fold.png`,
   `mobile-fold.png`, `svg-outline.txt`.
2. Verdict within 1 s, no long spinner, no third-party request: **PASS**. 17 ms desktop, 17 ms mobile;
   0 third-party requests; 0 spinner-like elements. `laptop-case-results.json` (`buildupB_solveMs`,
   `thirdParty`), `stranger-laptop-log.txt`.
3. Verdict panel starts with one plain sentence; month cells carry word and icon: **PASS**.
   `laptop-case-04-C-verdict.png`, `stranger-laptop-after-click-text.txt`.
4. Chart: saturation crossing at the same x as the red marker and the hatch on the wet boundary: **PASS**.
   Crossing and marker both x=779.33 (0 px apart); hatch centred x=294.67 on the brick/insulation
   boundary (0 px). `svg-outline.txt`, `laptop-case-04-C-verdict.png`.
5. Unit tests name the reference and tolerances: **PASS**. `src/lib/glaser.test.ts` names the Physibel
   URL and asserts 0.2 °C / 3 %; the reference is recorded in `evidence/research/material-properties.md`
   §3. `npx vitest run` passed.
6. Own build-up in few edits: **PASS**. 215 brick + 60 PIR + 12.5 plasterboard at 20 °C / 55 % RH took 4
   field edits and 1 click; verdict "No month gets this wall wet inside…", 229 Pa margin, fRsi 0.96,
   Tsi 19.4 °C, U 0.308 W/m²K. `laptop-case-01-B-entered.png`, `laptop-case-02-B-verdict.png`.
7. Second build-up gives a different, correct verdict: **PASS**. Wood-fibre (λ 0.038, μ 5) + lime plaster
   (λ 0.93, μ 10): "November to March: water forms … and it dries out again within the year", 763.2 g/m²
   formed, 0 left; build-up B: 0 g/m². `laptop-case-04-C-verdict.png`, `flux-hand-check.json`.
8. Un-insulated baseline as a third column, mobile segmented control, no overflow: **PASS**. Three columns
   of 367 px at 1366x625; `overflowX` false on both viewports. `laptop-case-07-comparison-three.png`,
   `mobile-comparison-segmented.png`, `design-comparison-two-columns.png`.
9. Climate preset named, tagged "example data", re-solves without a request: **PASS**. Edinburgh: 0
   requests during the change; margin moved 417 → 376 Pa. `laptop-case-09-edinburgh.png`,
   `laptop-case-results.json` (`climateChange`).
10. Fourth layer appears in drawing, solve and report: **PASS**. 15 mm exterior render; U 0.540 W/m²K
    equals my hand calculation. `check-10-four-layer.png`, `laptop-clipboard-report-4layer.txt`,
    `gauges-fonts.json` (`fourLayer`).
11. Surface-mould check prints Tsi and fRsi against the thresholds with the source, and the unit test
    asserts fRsi 0.909 / Tsi 18.2 °C: **PASS**. On screen for the baseline: fRsi 0.749, Tsi 16.2 °C,
    "Limit: fRsi ≥ 0.75", "Limit: Tsi ≥ 15 °C", gov.uk R1_M10 link. `npx vitest run`: 85 of 85 tests pass
    in 6 files (0.909 and 18.18 among them). `laptop-case-06b-baseline-mould-row.png`.
12. U-value equals the series calculation, with its unit and method label and no pass/fail glyph: **PASS**.
    Four-layer hand value 0.540 vs shown 0.540 W/m²K; "ISO 6946 series calculation"; no glyph.
    `gauges-fonts.json` (`fourLayer`), `check-10-four-layer.png`.
13. Copy the report gives a complete text and confirms it: **PASS**. 10280 characters: method, λ, μ, sd and
    source URL per layer, failing months, threshold source, limitation; status "Copied — this text is safe
    to paste into an email." `laptop-clipboard-report.txt`, `laptop-case-10-copy-confirm.png`.
14. Limitation line visible in the pinned result at both sizes: **PASS**. `stranger-laptop-01-after-click.png`,
    `stranger-mobile-01-after-click.png`.
15. Every layer row shows λ, μ and a source link, same in both build-ups: **PASS**. `edge-15-picker-rows.txt`,
    `edge-14-same-material.txt`.
16. Each threshold check shows value, limit and pass or fail without colour: **PASS on the contract's
    wording; defect 1 (P1) on what it shows.** Value, limit tick with caption, glyph plus word are present
    for all three checks, and the value sits on the rule, but not at a position that reflects its distance
    to the limit. `check-13-gauges-example.png`,
    `gauges-fonts.json`.
17. Probe: zero console errors, no 390 px overflow, body 16 px or larger: **PASS with warnings.**
    `consoleErrors: []` on all viewports, `overflowX: false`, body 17 px. Warnings: 41 %/41 %/54 % of
    text under 14 px, three jargon samples, 270 words above the fold on desktop, three source links without an
    accessible name on mobile. `latest.json`.

## Edge cases

1. Thickness blank, 0, out of range, total over 1000 mm, non-numeric: **PASS**. The field is marked, a
   message names the field and the expected range, the other inputs survive, and a valid re-check works.
   `edge-results.json` (`E1 …`), `edge-01-blank-thickness.png`, `edge-03-total-over-1000.png`.
2. Humidity above 90 % and temperature out of range: **PASS**. `edge-results.json` (`E2 …`), `edge-05-rh-95.png`.
3. Materials without a citable λ/μ pair are not offered; every option has a source: **PASS**. 17 options,
   each with λ, μ and link. `edge-results.json` (`E3 …`), `edge-15-picker-rows.txt`.
4. One layer: **PASS**. A message says at least two layers are needed and the example can be reloaded.
   `edge-06-one-layer.png`. With no layers at all the drawing stays and says what to do: `edge-07-zero-layers.png`.
5. A build-up that never condenses: **PASS**. Explicit pass sentence with the nearest margin and the
   mould result. `ours-outcome.png` in `evidence/ux-benchmark/`, `laptop-case-02-B-verdict.png`.
6. Keyboard only: **PASS**. Focus order follows the visual order, rings are visible, Enter in a thickness
   field runs the check, month cells are reachable and named; Enter opens the month detail and Escape
   returns focus to the cell. `edge-09-first-tab-focus.png`, `edge-11-month-cell-focus.png`,
   `edge-12-month-detail.png`, `edge-results-2.json`.
7. Five published fixtures recorded in `evaluation/fixtures.md` and `evaluation/fixture-results.md`: **FAIL**
   (defect 3).

Beyond the contract: a build-up that keeps water over the year renders correctly (215 brick + 60 mm
wood-fibre + lime plaster at 70 % RH: "…and it does not fully dry out over the year", 1089.8 g/m² left).
`case-13-accumulating-verdict-fold.png`, `sweep-accumulating.json`. January's condensation quantity in the
month detail matches my hand calculation (376.6 vs 377.6 g/m²): `flux-hand-check.json`.

## Product use case

- product use: PASS. Run on desktop and at 390 px. Build-up B, build-up C and the baseline were entered
  and solved (9 field edits and 5 clicks in total, including the two add-build-up clicks), the climate was
  switched to Edinburgh and back, the report was copied, and a fourth layer was added and solved. The
  three results differ in the way the case expects (0 g/m²; 763.2 g/m² that dries; mould-risk fail). The
  false sub-line in defect 2 is the one wrong statement in the run. `laptop-case-results.json`,
  `mobile-case-results.json`, `laptop-case-08-full-three.png`.

## Stranger test

Given only the URL and the pitch ("See which month an insulated wall starts to condense, where the water
forms, and whether it dries out again").

- Desktop, 1366x625: 0.2 s page loaded; 5.3 s headline read; 5.3 s the one dark button found; 5.4 s
  clicked; verdict visible 72 ms after the click, page scrolled to the verdict. Description written from the
  first screen: "a free checker for whether water forms inside an insulated wall, month by month". Hesitations:
  none. Words not understood: "fRsi", "Pa" in the pass sentence. Wrong clicks: 0.
- Mobile, 390x760: same reading; the button is at y=704 inside the fold; after the click the verdict
  sentence is the first thing on screen. Hesitations: 0. Wrong clicks: 0. The layer inputs are below the
  drawing, so changing the wall needs scrolling on a phone.
- stranger_test: PASS (understood at 5 s, task finished, at most one hesitation).
  `stranger-laptop-00-five-seconds.png`, `stranger-laptop-02-after-click-settled.png`,
  `stranger-mobile-00-five-seconds.png`, `stranger-mobile-01-after-click.png`, `stranger-laptop-log.txt`
  (see `stranger-log-note.txt` for the mobile timer).

## Design review

Against `design/direction.md` ("the calculation sheet": legible, auditable, calm) and the three references
in `taste/mine/`, viewed side by side at 1366x625.

- **Distinctive and right:** the warm paper ground with the dark ink pill; Fraunces for the headline and
  the verdict sentence; the dimensioned wall section with a scale bar; the red hatch that means "wet
  here"; the twelve-month strip with a word and an icon in every cell. None of the rejected defaults
  (dark ground, cyan or purple accent, all-caps labels, monospace everywhere) is present. Swap test: the
  first screen would not fit another product.
- **Less finished than the references:** the form is crowded. Three of three material names are cut off,
  five buttons share one row, and the "example data" tag and the brand line are 12 px monospace. The
  references (ChatGPT, kiro.dev docs) give each idea room; ours packs the build-up band. Squint test: the
  pill, headline and wall drawing stand out; the secondary buttons do not, which is correct.
- **Contradicts the direction:** the direction reserves mono for data, but the 12 px brand line and the
  "example data" tag are monospace (measured: Spline Sans Mono, 12 px). The direction sets
  14 px as the floor for readable text and the result's main explanation ("What this means for you") sits
  on that floor at 14 px while its supporting sub-line is 17 px.
- **The three most generic things I see:** (1) the round-cornered card with a hairline border around every
  band, the default dashboard container; (2) the small monospace tag with a tinted background ("example
  data", "editing above"), the default "status chip"; (3) the gauge line with a pill on it, which reads as
  a progress bar and, as built, carries no information (defect 1).
- Originality would be 4 uncapped (a recognisable calculation-sheet point of view, specific to this
  product); it is capped at 3 by the design score.

## Truth review

- Every number on screen is computed by the shipped solver: I re-calculated the four-layer U-value
  (0.540), January's condensation for the example wall (376.6 vs 377.6 g/m²) and the Edinburgh margin by
  hand, and the three surface results agree with the Mosart checker run by the builder
  (`evidence/ux-benchmark/competitor-trace.md`).
- The example is labelled ("An example wall is already loaded", weather tagged "example data"); the
  limitation line is always shown; the U-value is explicitly not judged; every material has a source link.
  Nothing simulated, no fake status.
- Not true as shown: the gauge positions (defect 1) and the baseline sub-line "fails both limits" with
  "fRsi 0.75" for 0.749 (defect 2). These are two displayed statements that do not match the computed
  values, which is why truth is 3 and not 4.
- Public copy was not audited against `project/claims.md` in this round (slice scope); the gate's claim
  audit was not run by the evaluator.

## Measurements

From `latest.json` (probe, PROBE OK, 8 warnings) and my own measurements:

| | Desktop | Laptop 1366x625 | Mobile 390x760 |
|---|---|---|---|
| Console errors | 0 | 0 | 0 |
| Bad requests | 0 | 0 | 0 |
| Horizontal overflow | no | no | no |
| Load | 2.25 s | 2.2 s | 2.2 s |
| Text under 14 px | 41 % | 41 % | 54 % |
| Text under 12 px | 0 | one "Worst" label at 9 px | 0 |
| Monospace share | 11 % | 11 % | 15 % |
| Lowest contrast | 4.48:1 ("example data", 12 px) | same | same |

Solve time after click 17 ms (desktop and mobile). Verdict on screen 72 ms after the click. Body text
17 px. Fonts: Public Sans, Spline Sans Mono, Fraunces, all served from the app's own host.

## What to fix first

1. Make the gauges true: place the value from its real distance to the limit (or remove the rule and
   keep value, limit, glyph and word). Removes half of defect 1.
2. Write the mould sub-line from the two actual results, and never round a failing value to the limit
   ("fails the surface-temperature-factor limit (fRsi 0.749, needs 0.75); the coldest inside surface
   16.2 °C passes"). Removes defect 2 and the truth gap.
3. Finish the form like the references: widen the material picker so names are not cut, move the
   secondary actions out of the first row, raise the explanation text to 16 px. Raises design and craft.

The single most important fix is the first two together: the result sheet must not draw or say the
opposite of what it computed.

## Evidence

- `evidence/eval/slice-r1/latest.json` (probe), `laptop-fold.png`, `mobile-fold.png`
- `evidence/eval/slice-r1/laptop-case-results.json`, `mobile-case-results.json`, `laptop-case-00` to `laptop-case-12*.png`
- `evidence/eval/slice-r1/gauges-fonts.json`, `check-13-gauges-example.png`, `check-13-gauges-baseline.png`, `case-13-accumulating-checks.png`
- `evidence/eval/slice-r1/edge-results.json`, `edge-results-2.json`, `edge-results-4.json`, `edge-01` to `edge-16*.png`
- `evidence/eval/slice-r1/flux-hand-check.json`, `svg-outline.txt`, `text-under-12px.json`, `sweep-accumulating.json`, `final-probes.json`
- `evidence/eval/slice-r1/stranger-*`, `stranger-log-note.txt`
- `evidence/eval/slice-r1/laptop-clipboard-report.txt`, `laptop-clipboard-report-4layer.txt`
- `evidence/ux-benchmark/ours-first.png`, `ours-outcome.png`, `competitor-first.png`, `competitor-outcome.png`, `competitor-trace.md`, `independent-ux-review.md`
- `evidence/slice/fixture-provenance.json`, `evidence/research/material-properties.md`
- Scripts that produced them: `evaluation/scripts/slice-r1-*.mjs`
