# Evaluation: slice round 2

- contract: slice
- round: 2
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS
- product use: PASS
- builder_model: Sonus + Qwen3.8-Max
- evaluator_model: GLM-5.4

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Evaluated against the live URL in `project/config.json` (`https://stem-for-tomorrow.vercel.app`, HTTP 200)
on 2026-12-08 with Playwright (Chromium) from a clean browser profile. No product source was edited.
Every finding below comes from the deployed page or from `npx vitest run`; source files were read only
to learn how the gauge scales are defined, and the result was then measured in the browser. Evidence is
in `evidence/eval/slice-r2/` unless a path is given. Scripts: `evaluation/scripts/slice-r2-*.mjs`.

## Round 1 defects: verified on the live build

| Round 1 | Status | Evidence |
|---|---|---|
| P1 Gauges do not place the value against the limit | Fixed | `gauge-sweep.json`, `check-13-gauges-baseline.png`, `laptop-case-06b-baseline-mould-row.png` |
| P1 Baseline said to "fail both limits"; 0.749 shown as 0.75 | Fixed | `laptop-case-results.json` (`baseline.subline`), `laptop-case-06b-baseline-mould-row.png` |
| P1 Edge case 7: no fixture record | Fixed | `evaluation/fixtures.md`, `evaluation/fixture-results.md`, `evidence/slice/fixture-runs.json`, `fixture-live-r2.json` |
| P2 Baseline given advice about insulation it does not have | Fixed | `laptop-case-results.json` (`baseline.action`) |
| P2 Material names cut off in the closed picker | Not fixed for one row | `form-row-2x.png`, `fix-checks.json` (`pickerFit`) |
| P2 "Change these layers" focus; "Compare" puts insulation outside the brick | Fixed | `fix-checks.json` (`changeLayersFocus`), `laptop-case-results.json` (`compareClone`) |
| P2 Result explanation is the smallest text | Fixed | `gauges-fonts.json` (`fonts`), `smalltext` result (none under 12 px) |
| P2 Check 1 shows "Fail" under a verdict that ends well | Fixed with a clarifying line | `laptop-case-results.json` (`buildupC.checks`) |
| P2 Five buttons share the row under the form | Still five controls; hierarchy now clear | `form-row-2x.png` |
| P2 Blank page while the script downloads | Fixed | `edge-results-4.json` ("slow network") |
| P3 Wording and layout edges | Mostly fixed; two carried | see defect 3 |

What was measured for the three P1s:

- **Gauges.** The tick and the value pill now share one linear scale. Failing fRsi 0.749 (limit 0.75):
  pill centre at 49.9 % of the rule, tick at 50.0 %. Passing fRsi 0.932: pill centre 82 %, tick 50 %.
  Failing condensation 1347.8 g/m²: pill centre 82.8 %, tick 20 % (fail end at 99.2 %). Passing
  0 g/m²: pill left edge at the tick (20 %), at the pass end. Small failing amount 7.6 g/m²: pill centre
  26.1 %, tick 20 %, so on the fail side. Tsi 16.2 °C: pill centre 51.4 %, tick 41.7 %, which is the exact
  position for a 10–22 °C scale. No value was found on the wrong side of its limit.
  `gauge-sweep.json`, `gauges-fonts.json`, `gauge-small-fail.png`.
- **Mould wording.** Un-insulated baseline sub-line now reads "Risk of black mould: fails the
  surface-factor limit (fRsi 0.749 < 0.75); inside surface passes (16.2 °C ≥ 15 °C)". The check row prints
  fRsi 0.749 against "fRsi ≥ 0.75" and Tsi 16.2 °C against "Tsi ≥ 15 °C". Same text on mobile.
- **Fixtures.** `evaluation/fixtures.md` freezes six cases with source URLs; five are published
  practitioner cases from four publications (Case 2 and Case 3 share one report, disclosed), Case 6 is
  labelled as contract-derived. `evaluation/fixture-results.md` records every result including the
  failures: Case 4's original frozen criterion is NOT met, and Case 2's live U-value is NOT within ±0.001
  (0.498 vs 0.5597, because the picker cannot enter the published λ 0.04). I re-ran the deterministic
  fixture tests (`npx vitest run`: 6 fixture tests pass, values in `evidence/slice/fixture-runs.json`
  match the results table number for number) and re-ran the two live cases on the current deploy:
  Case 2 live U 0.498 and the Case 6 refusal with no verdict sentence (`fixture-live-r2.json`). All four
  cited source URLs returned HTTP 200 on 2026-12-08.

## Defects first

1. **P2 | The red "gets wet here — January" label is printed on top of "Outside" in the wall drawing.**
   After the first click on the bundled example, the signature label starts 15 px inside the "Outside"
   label (Outside x 146–190, label x 161–311 at 1366x625; the same at 1440 and 390). "Outside" cannot be
   read. Stable, not a transition frame (checked at 250 ms and 1.5 s). The red label itself stays legible.
   Reproduce: open the page, click "Check this wall, month by month", scroll up to the drawing.
   Evidence: `wet-label-laptop-2x.png`, `wet-label-mobile-2x.png`, `stranger-laptop-01-after-click.png`.
   Not reported in Round 1 (its screenshot was scrolled past the drawing), so whether it is new could
   not be established.
2. **P2 | One of the three default material names is still cut off.** "Wood-fibre board — STEICOinternal"
   is 260 px of text in a 267 px picker that also holds the dropdown arrow; the page shows
   "Wood-fibre board — STEICoint". The other two default names now fit. Reproduce: open the page at
   1366 px. Evidence: `form-row-2x.png`, `fix-checks.json` (`pickerFit[1]`), `laptop-fold.png`.
3. **P3 | Small wording and layout edges.**
   - The source link in each layer row shows about a quarter of its text with an ellipsis
     ("Wienerberger Sa...", "STEICOinternal,"); the full text is in the Sources table and in the link's
     accessible name. `fix-checks.json` (`sourceLinks`).
   - Five controls still share the row under the form (one filled pill, three outlined pills, one text
     link). The hierarchy is now clear, so this is downgraded from P2.
   - The compact comparison card says "Risk of black mould: Fails limits" for the baseline, where one of
     two limits fails; the sub-line says it correctly. `mobile-case-07-comparison-three.png`.
   - The "example data" tag measures 4.48:1, just under the 4.5:1 floor. `latest.json` (`worstContrast`).
   - The condensation gauge rescales to the value: every failing total of 100 g/m² or more lands at the
     same place (pill centre 82.8 % of the rule, measured for 1347.8, 3334.7, 4854.8 and 5901.6 g/m²),
     so the drawing shows the side but not the size. The number carries the size.
     `gauge-autofit.json`, `gauge-sweep.json`, `gauge-autofit-example-rh80.png`.
   - The sub-line prints fRsi to two decimals and the check row to three ("fRsi 0.94" above "fRsi 0.937").
   - For a wall that never condenses, the drying limit reads "can dry ≥ 0 g/m²", which says nothing.
     `check-13-gauges-baseline.png`.
   - Carried from Round 1: the margin is given in "Pa" with no explanation ("229 Pa below the condensation
     threshold"); a leader line runs through the "50 mm" dimension label on the drawing
     (`drawing-dimensions-3x.png`); the brand line and the "example data" and "editing above" tags are
     12 px monospace, where the direction reserves monospace for data.
   - In the Sources table the material-name column is narrow, so names wrap to four or five lines while
     the source column next to it has room. `laptop-case-08-full-three.png`.

Not defects, recorded so nobody re-tests them: the 30 s mobile timer in `stranger-mobile-log.txt` and
the `orderOk:false` flag in `edge-results-2.json` are script faults (`stranger-log-note.txt`). At 200 %
zoom the limitation line is not fully in view because the viewport is 313 px tall; the contract does not
ask for it there. The month detail is a native `<dialog>` without a `role` attribute, which is why my
Round 1 script reported no dialog; Enter opens it, focus moves to "Close month detail", Escape closes it
and returns focus to the month cell (`edge-12-month-detail-keyboard.png`, `edge4` output).

## Contract checks

1. Example wall drawn to scale, primary pill above the fold, nothing to fill in: **PASS.** Band widths
   229.78 / 41.78 / 10.44 px for 275 / 50 / 12.5 mm, 0.8356 px/mm for all three; pill at y=558 h=44
   (1366x625) and y=704 h=44 (390x760), 44 px tall. `laptop-fold.png`, `mobile-fold.png`,
   `chart-geometry.json` (`rects`), `stranger-*-log.txt`.
2. Verdict within 1 s, no long spinner, no third-party request: **PASS.** 16 ms desktop, 17 ms mobile
   (126 ms on the mobile stranger run including the scroll); 0 third-party requests; 0 spinner-like
   elements. `laptop-case-results.json` (`buildupB_solveMs`, `thirdParty`), `mobile-case-results.json`.
3. Verdict panel starts with one plain sentence; month cells carry word and icon: **PASS.**
   `laptop-case-04-C-verdict.png`, `edge-results-2.json` (`E6 month cell names`).
4. Chart: saturation crossing at the same x as the red marker and the hatch on the wet boundary:
   **PASS.** Crossing and marker both x=904.33 px (0 px apart); the hatch polygon ends at the crossing;
   the drawing's wet band spans 370.78–380.78 px around the brick/insulation boundary at 375.78 px.
   `chart-geometry.json`, `laptop-case-04-C-verdict.png`.
5. Unit tests name the reference and tolerances: **PASS.** `src/lib/glaser.test.ts` names the Physibel
   URL; `npx vitest run` passed 102 of 102 tests in 9 files. Fixture Case 1 reproduces the published
   interface temperatures [0.23, 1.93, 19.15, 19.26] against [0.2, 1.9, 19.1, 19.3] °C and U 0.2841
   against 0.284. `evidence/slice/fixture-runs.json`.
6. Own build-up in few edits: **PASS.** 215 brick + 60 PIR + 12.5 plasterboard at 20 °C / 55 % RH: 4
   field edits and 1 click; verdict "No month gets this wall wet inside…", 229 Pa margin, fRsi 0.960,
   Tsi 19.4 °C, U 0.308 W/m²K. The edited wall is renamed "Custom wall".
   `laptop-case-01-B-entered.png`, `laptop-case-02-B-verdict.png`.
7. Second build-up gives a different, correct verdict: **PASS.** Wood-fibre + lime plaster: "November to
   March: water forms between the solid brick and the internal wood-fibre board, and it dries out again
   within the year", 763.2 g/m² formed; build-up B: 0 g/m². `laptop-case-04-C-verdict.png`,
   `laptop-case-05-comparison-two.png`.
8. Un-insulated baseline as a third column, mobile segmented control, no overflow: **PASS.** Three
   columns of 367 px at 1366x625; at 390 px the segmented control shows one build-up (358 px wide);
   `overflowX` false on both. `laptop-case-07-comparison-three.png`,
   `mobile-case-07-comparison-three.png`.
9. Climate preset named, tagged "example data", re-solves without a request: **PASS.** Edinburgh: 0
   requests during the change; margin moved 417 → 376 Pa. `laptop-case-09-edinburgh.png`,
   `laptop-case-results.json` (`climateChange`).
10. Fourth layer appears in drawing, solve and report: **PASS.** 15 mm exterior render first in the
    drawing ("15 mm | 215 mm | 12.5 mm"); U 0.540 W/m²K, equal to my series calculation (1 / 1.8513);
    the copied report lists it as layer 1. `laptop-case-12-four-layer-verdict.png`,
    `laptop-clipboard-report-4layer.txt`, `gauges-fonts.json` (`fourLayer`).
11. Surface-mould check prints Tsi and fRsi with the thresholds and source; unit test asserts 0.909 /
    18.2 °C: **PASS.** `npx vitest run` (`matches the slice contract: U=.7 gives fRsi=.909 and
    Tsi=18.18 °C`); on screen "Limit: fRsi ≥ 0.75", "Limit: Tsi ≥ 15 °C", gov.uk R1_M10 link.
    `laptop-case-06b-baseline-mould-row.png`.
12. U-value equals the series calculation, with unit and method label, no pass/fail glyph: **PASS.**
    0.540 vs 0.540 W/m²K; "ISO 6946 series calculation"; "No pass or fail".
    `check-13-gauges-example.png`.
13. Copy the report gives a complete text and confirms it: **PASS.** 10687 characters: method, λ, μ,
    sd and source URL per layer, failing months with quantities, threshold source, limitation line;
    status "Copied — this text is safe to paste into an email." `laptop-clipboard-report.txt`,
    `laptop-case-10-copy-confirm.png`.
14. Limitation line visible in the pinned result at both sizes: **PASS.** Directly under the sub-line
    at 17 px. `laptop-case-04-C-verdict.png`, `mobile-case-04-C-verdict.png`.
15. Every layer row shows λ, μ and a source link, same in both build-ups: **PASS on the contract's
    wording; defect 3 on how much of the link text is visible.** 17 picker options, each with λ, μ and a
    link; the brick row is identical in build-ups 1 and 2. `edge-14-same-material.txt`,
    `edge-15-picker-rows.txt`.
16. Each threshold check shows value, limit and pass or fail without colour: **PASS.** Value pill, tick
    with caption, glyph plus word for all three checks; positions are true (see the Round 1 table).
    `check-13-gauges-example.png`, `check-13-gauges-baseline.png`, `gauge-sweep.json`.
17. Probe: zero console errors, no 390 px overflow, body 16 px or larger: **PASS with warnings.**
    PROBE OK, 7 warnings. `consoleErrors: []` and `badRequests: []` on all viewports, `overflowX: false`,
    body 17 px. Warnings: 41 % / 41 % / 54 % of text under 14 px (none under 12 px), three or four
    jargon samples, 270 words above the fold on desktop. `latest.json`.

## Edge cases

1. Thickness blank, 0, negative, out of range, total over 1000 mm, non-numeric: **PASS.** The field is
   marked and focused, the message names the range, the typed value stays, the other inputs survive,
   and a valid re-check works. `edge-results.json` (`E1 …`), `edge-01-blank-thickness.png`.
2. Humidity above 90 % and temperature out of range: **PASS.** 91 %, 95 % and 120 % all refuse with the
   wet-room explanation; 90 % solves. `edge-results.json` (`E2 …`), `edge-05-rh-95.png`.
3. Materials without a citable λ/μ pair are not offered: **PASS.** 17 options, each with λ, μ and a
   link; the Sources panel states the rule. `edge-results.json` (`E3 …`).
4. One layer: **PASS.** Message names the reason and offers "Load the example wall", which restores the
   example. With no layers the drawing says "Add your first layer (start with the outside brick or
   block)". `edge-06-one-layer.png`, `edge-07-zero-layers.png`.
5. A build-up that never condenses: **PASS.** Explicit pass sentence with the nearest margin and the
   mould result. `laptop-case-02-B-verdict.png`.
6. Keyboard only: **PASS.** Focus follows the visual order with a 3 px ring; Enter in a thickness field
   runs the check; month cells are reachable and named; Enter opens the month detail and Escape returns
   focus to the cell. `edge-09-first-tab-focus.png`, `edge-11-month-cell-focus.png`,
   `edge-12-month-detail-keyboard.png`, `edge-results-2.json`.
7. Five published fixtures recorded with results: **PASS.** See the Round 1 table above.

Beyond the contract: double click on the primary pill produces one verdict; a 360 px viewport and 200 %
zoom have no horizontal overflow; a wall that keeps water over the year renders correctly (215 mm brick,
60 mm wood-fibre board inside, lime plaster, 70 % RH: "October to April: water forms between the solid
brick and the internal wood-fibre board, and it does not fully dry out over the year.", 3355.4 g/m²
trapped, 2265.6 g/m² dried, 1089.8 g/m² still stored;
`case-13-accumulating-verdict-fold.png`, `case-13-accumulating-chart.png`,
`case-13-accumulating-checks.png`, `sweep-accumulating.json`; note the 85 % RH case in
`check-13-accumulating-verdict.png` dries fully and is not an accumulating example); on a 5 s-throttled script the page shows "Wall Verdict — loading
calculation sheet…" at 1.5 s and the headline at 5.4 s (`edge-results-4.json`). January's condensation
for the example wall (377.6 g/m²) matches my Round 1 hand calculation (376.6). Reload is not required to
keep data by the spec and reloads the example; not filed.

## Product use case

- product use: PASS. Run on desktop (1366x625) and mobile (390x760), separate from the instant example.
  Provenance: the representative case in `project/spec.md` (215 mm solid brick; 60 mm PIR + plasterboard
  versus 60 mm wood-fibre + lime plaster; un-insulated baseline; 20 °C / 55 % RH; UK monthly preset).
  What happened: build-up B took 4 field edits and 1 click and returned "No month gets this wall wet
  inside" (U 0.308, fRsi 0.960). "Compare a second build-up" copied the wall in the same layer order and
  put focus on the first layer; changing two materials gave "November to March: water forms between the
  solid brick and the internal wood-fibre board, and it dries out again within the year" (763.2 g/m²,
  U 0.485). "Add the un-insulated baseline" gave "the cold inside surface still fails the mould-risk
  screen" (fRsi 0.749). Edinburgh re-solved with no request; the report was copied (10687 characters);
  a fourth layer was added and solved. Nine field edits and five clicks up to the three-column result.
  Observed payoff: three clearly different answers in one session (dry; wet in winter but dries; mould
  risk), which is the decision the case asks for. Same three verdicts on mobile. This is an evaluator-run
  case and shows product behaviour, not adoption. `laptop-case-results.json`,
  `mobile-case-results.json`, `laptop-case-08-full-three.png`.

## Stranger test

Given only the URL and the pitch ("Wall Verdict tells you which month a wall build-up will get wet
inside, and whether it dries out, without any software to install").

- Desktop, 1366x625: 0.2 s page loaded; 5.3 s headline read; 5.3 s one dark button found (count 1,
  y=560, inside the fold); 5.4 s clicked; verdict visible 74 ms after the click, page scrolled to the
  verdict. Description from the first screen: "a free checker for whether water forms inside an insulated
  wall, month by month". Words not understood: "fRsi", "Pa". Hesitations: none. Wrong clicks: 0.
- Mobile, 390x760: same reading; the button is at y=704 inside the fold; after the click the verdict
  sentence is the first thing on screen (126 ms). Hesitations: 0. Wrong clicks: 0. The layer inputs are
  below the first screen, so editing a wall means scrolling on a phone.
- stranger_test: PASS (understood at 5 s, task finished, no more than one hesitation).
  `stranger-laptop-00-five-seconds.png`, `stranger-laptop-02-after-click-settled.png`,
  `stranger-mobile-00-five-seconds.png`, `stranger-mobile-03-timed-after-click.png`, `stranger-*-log.txt`
  (see `stranger-log-note.txt` for the mobile timer line).

## Design review

Against `design/direction.md` ("the calculation sheet": legible, auditable, calm) and the three
references in `taste/mine/`, viewed side by side at 1366x625 and 390x760 (ChatGPT web and Kiro docs were
opened next to the screenshots).

- **Distinctive and right:** the warm paper ground with the one ink pill; Fraunces for the headline and
  the verdict sentence; the dimensioned wall section with its running-bond hatch; the red hatched band
  that means "wet here"; the twelve-month strip with a word and an icon in every cell; the side-by-side
  band with three sheets under one heading. None of the rejected defaults (dark ground, cyan or purple
  accent, all-caps labels, monospace everywhere) is present. Swap test: the first screen would not fit
  another product.
- **Less finished than the references:** text is still cut where there is not enough room. One material
  name is clipped mid-word, the source links show a few words and an ellipsis, and the red caption
  overprints "Outside" on the drawing. The references never cut a label. The build-up band is also
  denser than either reference: five controls in one row and 12 px monospace tags on a sheet whose body
  text is 17 px. Squint test: the pill, the headline and the drawing stand out; the outlined actions do
  not, which is correct. Improved since Round 1: explanation text is 17 px, no text is under 12 px, the
  "Worst" label is 12 px, and the primary action is the only filled button.
- **Contradicts the direction:** the direction reserves monospace for data, but the brand line, the
  "example data" tag and the "editing above" tag are 12 px monospace. The direction reserves red for
  risk, and the red caption colliding with "Outside" makes the sheet look less calm.
- **The three most generic things I see:** (1) the round-cornered card with a hairline border around
  every band; (2) the small monospace tag on a tinted background ("example data", "editing above");
  (3) the gauge line with a pill on it, which still reads as a progress bar for any failing value
  above 100 g/m².
- Originality would be 4 uncapped (a recognisable calculation-sheet point of view); it is capped at 3
  by the design score.

## Truth review

- Every number checked is computed by the shipped solver: four-layer U-value (0.540), January condensation
  (377.6 g/m²), the three surface results, and the fixture values, which reproduce in
  `evidence/slice/fixture-runs.json` and on the live build (`fixture-live-r2.json`).
- The two statements that were not true in Round 1 are now true: the gauges place every measured value on
  the correct side of its limit, and the baseline is said to fail one limit with 0.749 printed as 0.749.
- The example is labelled, the limitation line is always shown, the U-value is explicitly not judged,
  every material has a source link, and the climate is tagged "example data".
- The fixture record is honest about failure. One process point, disclosed in the record itself: the
  frozen expectation for Case 4 was rewritten after an exploratory run. The file says so, dates the
  change, and reports both the original (not met) and the corrected (met) result. The practice of
  editing a frozen expectation should not become a habit; the disclosure keeps the record truthful.
  `evidence/slice/fixture-provenance.json` still ends with an "unresolved" list written before the
  fixtures were run; it is a research record and is superseded by the two `evaluation/` files, not a
  contradiction on screen.
- Not audited this round: the README and public copy against `project/claims.md`; the claim audit was
  not run by the evaluator. That is why truth is 4 and not 5.

## Measurements

From `latest.json` (probe, PROBE OK, 7 warnings) and my own measurements:

| | Desktop 1440 | Laptop 1366x625 | Mobile 390x760 |
|---|---|---|---|
| Console errors | 0 | 0 | 0 |
| Bad requests | 0 | 0 | 0 |
| Horizontal overflow | no | no | no |
| Load | 2.23 s | 2.20 s | 2.18 s |
| Text under 14 px | 41 % | 41 % | 54 % |
| Text under 12 px | 0 | 0 | 0 |
| Monospace share | 11 % | 11 % | 15 % |
| Interactive elements without a name | 0 | 0 | 0 |
| Lowest contrast | 4.48:1 ("example data", 12 px) | same | same |

Solve time after click 16 ms (desktop) and 17 ms (mobile). Verdict on screen 74 ms after the click.
Body text 17 px; sub-line, limitation, action and check clauses 17 px. Fonts: Public Sans, Spline Sans
Mono, Fraunces, all served from the app's own host.

## What to fix first

1. Move the red "gets wet here" caption so it does not cover "Outside" on the drawing; it is the one red
   mark on the sheet and currently it overprints a label. Removes defect 1.
2. Give the material picker enough width, or a shorter label, so "Wood-fibre board — STEICOinternal" is
   not clipped; widen the source column or show the document name first. Removes defect 2 and part of 3.
3. Make the last details match the references: a fixed or labelled condensation scale, one fRsi
   precision, "Fails 1 of 2 limits" on the compact card, 4.5:1 on the "example data" tag, and wider name
   columns in the Sources table. Raises design and craft.

## Evidence

- `evidence/eval/slice-r2/latest.json` (probe), `laptop-fold.png`, `mobile-fold.png`, `desktop-fold.png`
- `evidence/eval/slice-r2/laptop-case-results.json`, `mobile-case-results.json`, `laptop-case-00` to `laptop-case-12*.png`, `mobile-case-*.png`
- `evidence/eval/slice-r2/gauge-sweep.json`, `gauges-fonts.json`, `check-13-gauges-example.png`, `check-13-gauges-baseline.png`, `gauge-small-fail.png`, `laptop-case-06b-baseline-mould-row.png`
- `evidence/eval/slice-r2/fix-checks.json`, `form-row-2x.png`, `wet-label-laptop-2x.png`, `wet-label-mobile-2x.png`, `drawing-dimensions-3x.png`
- `evidence/eval/slice-r2/chart-geometry.json`, `edge-results.json`, `edge-results-2.json`, `edge-results-4.json`, `edge-01` to `edge-16*.png`
- `evidence/eval/slice-r2/stranger-*`, `stranger-log-note.txt`
- `evidence/eval/slice-r2/laptop-clipboard-report.txt`, `laptop-clipboard-report-4layer.txt`, `fixture-live-r2.json`
- `evidence/slice/fixture-runs.json`, `evidence/slice/fixture-provenance.json`
- Scripts that produced them: `evaluation/scripts/slice-r2-*.mjs`
