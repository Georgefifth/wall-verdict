# Evaluation: sprint-01 round 2

- contract: sprint-01
- round: 2
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 1
- stranger_test: PASS (1366x625 and 390x760)
- builder_model: Qwen3.8-Max
- evaluator_model: GLM-5.4

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Run on the live URL in `project/config.json` (`https://stem-for-tomorrow.vercel.app`, bundle `assets/index-DNiBbjYN.js`), 2026-12-08. All evidence is in `evidence/eval/sprint-01-r2/`. Scripts are in `evaluation/scripts/sprint-01-r2-*.mjs` and `.ts`; run them from the project root.

**Summary.** All four round 1 defects that could be re-tested against the contract are fixed, including the P1 focus trap and the cut-off primary button, and all eleven contract checks pass with a valid draft. The round still fails on one new defect in the invalid-entry state of the monthly weather editor: while a month value is invalid, the next click anywhere silently replaces the custom-weather result with the London example result, and "Copy the report" then puts the London report on the clipboard without saying that the edited months were left out.

## Defects first

1. **P1. While a month value is invalid, the next click silently replaces the custom-weather result with the London example result, and "Copy the report" copies that report without a warning.**
   Steps: open the page, click "Check this wall, month by month", open "Customise monthly weather", type `-5` in the January temperature and leave the field. The page shows the tag "custom climate" and 2011.1 g/m² over the year. Now type `abc` in the January humidity and leave the field. Nothing changes yet: 2011.1 g/m², January +1040.9 g in the month strip. Click "Copy the report".
   What happens at that click: the sub-line drops to 1347.8 g/m² and the tag changes to "example data". January still shows `-5` with an "edited" tag, the humidity field is marked invalid with its message, and the reset button is still visible.
   What is on the clipboard: "Outside: UK · London (Heathrow).", "Example data: BRE IP 2/05, Table 2, published long-term monthly means", "Condensation: 1347.8 g/m²", January 377.6 g/m², and no custom-climate table. The status next to the button reads "Copied — this text is safe to paste into an email." Nothing on screen or in the report says that the edited months were not used.
   The same change is caused by any later interaction while a value is invalid, not only by the copy button:
   - a second invalid entry (`100000`): the tag and the total change and are still changed 2 s later; the same with two invalid temperatures in February (`-31` then `46`) and with a comparison column on screen;
   - a click on the page headline;
   - a second invalid entry followed by "Copy the report": the report is again the London report.
   Expected: the last valid solve stays on screen for as long as the draft is invalid, the tag keeps saying "custom climate" while edited values are present, and the copied report is that solve. If the builder prefers, copying may instead be refused with a plain message that a month value is not valid yet.
   With a valid custom climate the report is correct ("Outside: Custom monthly climate (user-entered values)", "January | -5 | 84 | edited", 2011.1 g/m²).
   Evidence: `copy-status-invalid.json`, `copy-status-invalid-2x.png`, `followup-probes-2.json` (`report-one-invalid`, `report-two-invalid`, `report-valid-custom`), `report-one-invalid.txt`, `report-valid-custom.txt`, `followup-probes.json` (`invalidRhTiming`, `invalidTempTiming`, `invalidWithComparison`), `focus-after-tab.json` (`afterClickHeadline`), `extra-probes.json` (`invalidRhWithCustomTemp`), `invalid-rh-state-editor-2x.png`.

2. **P2 (carried from round 1, unchanged). The two new controls are far from the result view.**
   After "Check this wall" at 1366x625, "Customise monthly weather" is 359 px above the top of the screen and "Show worked equations" is at y=1738 (about 1.1 screens of scrolling). At 390x760 they are 648 px above and at y=2764.
   Evidence: `stranger-and-edges.json` (`edges`), `stranger-laptop-05-at-worked-toggle.png`.

3. **P3. Keyboard order does not follow the visual order.** "Outside weather" and "Customise monthly weather" sit above the layer table on screen, but Tab reaches them after the twelve layer-table controls. From the "What are you comparing?" field it takes 13 Tab presses to reach "Customise monthly weather".
   Evidence: `followup-probes-2.json` (`keyboard.tabStops`).

4. **P3. The printed parts of the total vapour resistance do not always add up to the printed total.** With an 80 mm wood-fibre board the worked panel prints "Total sd = 2.75 + 0.40 + 0.13 = 3.27 m of air"; the three printed parts add up to 3.28. The unrounded sum is 3.275.
   Evidence: `worked-checks.json` (`check9.afterThicknessEdit`), `solver-check.json` (`worked80mm.sdTotalLine`).

5. **P3 (present since the slice rounds, first filed now). The copied report prints "None" in the layer-boundary column for dry months.** Example: "April | 0 | 7.7 | 2003.5 | None".
   Evidence: `report-custom-columns.txt`.

6. **P3 (present since the slice rounds, first measured now). The layer move and remove buttons are 36 px wide.** The nine buttons in the three default layer rows measure 36 by 44 px at 1366x625; the rule asks for at least 44 px in both directions. The source links in the layer rows are 16 px high.
   Evidence: `small-targets.json`.

7. **P3. The claims ledger still says the worked panel prints "R_total"; the panel now prints "R total".**
   Evidence: `project/claims.md`, `worked-08-panel-2x.png`.

Not filed as defects, for the builder to know:
- The month fields accept `0x5` and `5e0` as 5. Every other hostile input tried was refused with the plain range message and the typed text was kept (`hostile-inputs-2x.png`, `extra-probes.json`).
- Focus after an invalid field: the field is marked but not kept focused, which differs from the contract's "marked and focused" wording and is what fixed the round 1 focus trap. In twelve runs, Tab or a click moved focus away from an invalid field and typing landed in the chosen field, including Tab followed by typing straight away (`fast-sequence.json`, `focus-after-tab.json`, `copy-status-invalid.json`). Only "Check this wall" moves focus to the first invalid field, as the contract asks.
- If the first check is made while a value is invalid, the page shows no verdict at all: no sentence, no sub-line, no "Copy the report" button, tag "example data", report status "Run the check to generate your report text." Focus moves to the invalid field, which shows its range message (`check-first-time-while-invalid.png`, `copy-status-invalid.json`). After a valid entry the check gives 1658.0 g/m².
- Not tested: typing an invalid value by keyboard only and then committing it with Enter while another field is invalid. Tab order to the editor, Enter to open it and the Tab stops inside it were tested (`followup-probes-2.json`).

## Round 1 defects

| Round 1 defect | Result | Evidence |
|---|---|---|
| P1 focus stays on an invalid field; typing goes into the wrong month | Fixed. With January invalid, a click on February moves focus there and typing lands in February (4.7 becomes 104.7) at 1366x625 and by touch at 390x760. | `climate-e1-focus-trap.json`, `climate-e1-focus-trap-1366-2x.png`, `climate-e1-focus-trap-390-2x.png` |
| P2 primary button cut by the fold at 1366x625 | Fixed. With fonts loaded (Fraunces, Public Sans, Spline Sans Mono) the button runs from y=568 to y=612. | `fold-collapse-e4.json` (`fold.1366x625`), `fold-1366x625-landing-2x.png` |
| P2 no test re-solves every comparison column with a custom climate | Fixed. `src/lib/climate.test.ts` now has "comparison columns against a custom climate"; 134 tests pass in 11 files (131 in round 1). The test covers the solver function, not the rendered columns; the browser check below covers the printed figures. | `vitest.log` |
| P3 new controls far from the result view | Not fixed. Now defect 2. | `stranger-and-edges.json` |
| P3 wording edges (double negative, R_total, reset button stays, repeated tag) | Fixed. The panel prints "20 °C − (−25 °C)" and "R total"; the reset button is hidden after use; the Sources line reads "Custom monthly climate. User-entered monthly values; starting point: …". | `worked-checks.json`, `followup-probes.json` (`resetVisible: false`), `extra-probes.json` |

## Contract checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Red wet label does not cover "Outside" or "Room" | PASS. 0 px overlap at 1440x900, 1366x625 and 390x760, 250 ms and 1.5 s after the click, on the example wall and on the 15 mm render / 50 mm wood-fibre / 12.5 mm plasterboard wall. | `fix-checks.json`, `wet-bundled-1366x625-1p5s-2x.png`, `wet-render55-390x760-2x.png` |
| 2 | Material names fit in the closed picker | PASS. All 17 names fit; the longest is 256 px in a 298 px picker with a 28 px arrow. | `fix-checks.json`, `picker-row2-STEICOinternal-2x.png` |
| 3 | Condensation gauge places the value against the limit | PASS. Scale 0–6000 g/m²: 763.2 at 12.72 %, 3334.7 at 55.58 %, 5901.6 at 98.36 %, measured and expected within 0.00 points. Above the scale the printed scale grows: 7339.7 on 0–8000 at 91.75 %, 8318.6 on 0–10000 at 83.18 %. | `fix-checks.json`, `gauge-A-763.png`, `gauge-E-rh85-over-max.png`, `gauge-F-rh88-over-max.png` |
| 4 | Weather disclosure opens the editor | PASS. `aria-expanded` changes from false to true; 12 rows and 24 inputs show the London values; Enter and Space open it; focus ring solid 3 px. | `climate-checks.json`, `climate-04-editor-expanded-2x.png` |
| 5 | Editing a month re-solves and labels the data | PASS. The tag changes from "example data" to "custom climate" in 26 ms; January changes from 377.6 to 1040.9 g/m² in 28 ms; 0 network requests during the edit. | `climate-checks.json`, `climate-05-tag-custom-2x.png` |
| 6 | Reset restores the preset | PASS. All 24 values return; verdict, sub-line, month strip and checks are identical to the preset solve. | `climate-checks.json`, `climate-06-reset-button-2x.png` |
| 7 | Copied report names the custom climate | PASS for a valid custom climate; FAIL while a value is invalid (defect 1). | `climate-07-clipboard-report.txt`, `report-one-invalid.txt` |
| 8 | Worked-equations panel | PASS. Values re-computed by hand: 0.275 / 0.72 = 0.382, 0.05 / 0.038 = 1.316, 0.0125 / 0.25 = 0.050, R total 1.918, U 0.521, fRsi 0.932, inside surface 19.0 °C. February is named as the coldest month and January as the worst. | `worked-checks.json`, `worked-08-panel-2x.png` |
| 9 | Panel follows a changed thickness; keyboard and collapse | PASS. At 80 mm: R total 2.707, U 0.369, fRsi 0.952, 19.3 °C. Keyboard focus ring solid 3 px. The verdict band is 1853.69 px high before and after opening and closing the panel; the verdict sentence is unchanged. The sd rounding is defect 4. | `worked-checks.json`, `worked-09-focus-ring.png`, `fold-collapse-e4.json` |
| 10 | Fold at 1366x625 and 390x760 | PASS. Laptop: headline y 34–80, lead 84–138, drawing 239–509, primary button 568–612, one filled dark button. Phone: primary button 704–748. No sideways scroll at either size. | `fold-collapse-e4.json`, `fold-1366x625-landing-2x.png`, `fold-390x760-landing-2x.png` |
| 11 | Editor at 390x760 | PASS. 12 rows, page width 390, inputs at least 44 px high at 16 px, `inputmode=decimal`, nothing wider than the screen. | `fold-collapse-e4.json` (`check11`), `climate-11-editor-390-2x.png` |

| Edge case | Result | Evidence |
|---|---|---|
| 1 | Invalid month value | FAIL (defect 1): the last valid solve stays on screen only until the next click. For a first entry, before any other interaction: `-31`, `46`, `9`, `101`, `abc` and a blank field are marked invalid with the range message, the typed text is kept, other months are unchanged and the last valid solve stays on screen. "Check this wall" moves focus to the first invalid field; a valid entry re-solves. | `climate-e1-invalid.json`, `climate-e1-temp-minus31-2x.png`, `followup-probes.json` |
| 2 | Comparison columns re-solved with a custom climate | PASS. Browser and an independent solver run give 2011.1 / 2011.1 / 0 g/m² and U 0.521 / 0.521 / 1.661; the comparison line names the custom climate. | `climate-e2-comparison-custom.png`, `comparison-custom-3-columns.png`, `solver-check.json` |
| 3 | Preset switch with an edited or invalid draft | PASS. Switching to Edinburgh shows January 3.5 °C / 83 %, the tag returns to "example data" and the invalid mark is cleared. | `climate-e3-after-preset-switch-2x.png` |
| 4 | Stack from the contract (render, wood-fibre, plasterboard) | PASS. 622.4 g/m² in January; 0 px label overlap at both sizes; the wet layer is 15 mm of 77.5 mm deep. | `fold-collapse-e4.json` (`e4`), `wet-render55-1366x625-2x.png` |
| 5 | Large and small gauge values | PASS. 31.9 g/m² at 0.53 %, 63.7 at 1.06 %, 95.4 at 1.59 % of the rule, each equal to the expected position; 0 shows "Pass". | `extra-probes.json`, `followup-probes-2.json` (`tinyGauge`), `gauge-tiny-31.9.png` |
| 6 | Coldest month is not the wettest month | PASS. With November made the coldest and wettest month, the surface-temperature line names November and the "note" sentence is omitted. With March at −25 °C, the inside-surface line names March (16.9 °C). | `worked-checks.json` (`check8`) |

## Stranger test

Scripted walk-through at 1366x625 and 390x760 with only the URL and the pitch.

- 0 s: page loads. At 1.5 s: headline "Will your wall get wet inside?", a one-sentence lead, "An example wall is already loaded — nothing to fill in", the wall drawing and the filled layer table.
- 5 s: understood as "checks whether condensation forms inside a wall, month by month". The primary button is fully visible on the laptop (y 568–612) and fixed at the bottom of the phone screen.
- 5.5 s: click "Check this wall, month by month".
- About 6.2 s: the verdict appears, 0.66 s after the click: "November to March: water forms between the solid brick and the internal wood-fibre board, and it dries out again within the year." Below it: the year total, the limitation line, "What this means for you" and the month strip.
- Hesitation 1: looking for the two new controls. Neither is in view after the result: the weather link is above the screen, the worked-equations button is 1.1 screens below.
- Wrong clicks: none. Words not understood: none on the core path. "fRsi" and "Pa" appear in the result explanation; both were carried from earlier rounds.

Result: PASS. Understanding at 5 s, task complete in about 6 s, one hesitation.

Evidence: `stranger-and-edges.json`, `stranger-laptop-01-1p5s.png`, `stranger-laptop-03-after-click.png`, `stranger-mobile-03-after-click.png`, `stranger-laptop-06-worked-open-2x.png`.

## Design review

`laptop-fold.png`, `mobile-fold.png`, `fold-1366x625-landing-2x.png` and `fold-390x760-landing-2x.png` were opened next to `taste/mine/chatgpt-web.png`, `kiro-site.png` and `kiro-docs.png`, and read against `design/direction.md`.

- Distinctive: the warm paper ground with one ink pill; the Fraunces headline and serif verdict sentence; the wall drawing as the largest element on the first screen; the month strip that gives each month a word.
- Generic: every block is a rounded card with a 1 px border of the same weight, so the eye, the weather field, the layer table and the example call-out all have equal weight; small monospace labels (wordmark, millimetre dimensions, "example data" tag); the wall drawing is a flat diagram with hand-placed dimension labels, and it reads as a diagram rather than a drawing of a wall.
- Contradicts the direction: nothing.
- Most "AI default" things: (1) the stack of identical bordered cards, (2) the monospace micro-labels, (3) five controls of three kinds in one row under the form.

The primary action is now above the fold, so the round 1 cap no longer applies. The page still looks less finished than the references, which use more air, fewer borders and one clear focal point.

Score design 3; originality 3 (capped by design; the month strip and the sentence-first result are the custom decisions); craft 3 (works at 390, nothing under 12 px, no low-contrast text, visible focus, but the tab order, the 36 px buttons and the invalid-state defects remain).

## Truth review

- The example wall, the weather preset and the tag "example data" are labelled on the first screen.
- A custom climate is labelled "custom climate" with "User-entered monthly values; starting point: UK · London (Heathrow)".
- The report states the method limits in plain words ("not certified conformity or building-control approval", "not a WUFI result").
- The report copied while a value is invalid is true about the figures it prints (they are the London example figures and it names London on its second line). It does not say that edited months were left out, and the status message calls it safe to send (defect 1).
- `python3 scripts/audit_claims.py` prints "CLAIMS AUDIT OK".
- `project/claims.md` still describes the panel text as "R_total" (defect 7).
- No simulated numbers, fake status lines or decorative figures were found. 0 console errors and 0 failed requests in every run.

## Measurements

From `latest.json` (probe on the live URL):

| | Desktop 1440x900 | Laptop 1366x625 | Mobile 390x844 |
|---|---|---|---|
| Console errors / failed requests | 0 / 0 | 0 / 0 | 0 / 0 |
| Text under 12 px | 0 % | 0 % | 0 % |
| Text under 14 px | 41 % | 41 % | 54 % |
| Low-contrast items | 0 | 0 | 0 |
| Monospace share | 11 % | 11 % | 15 % |
| Sideways scroll | no | no | no |
| Controls visible on first screen | 25 of 25 | 25 of 25 | 4 of 25 |

The probe's "jargon" warnings name three strings: the heading "Surface-mould thresholds (fRsi ≥ 0.75, Tsi ≥ 15 °C)", the link text "R1_M10 Research Summary (gov.uk)" and one source URL. None was introduced by this sprint.

Other measurements: `npx vitest run` 134 tests pass; `explore.mjs` ran 40 steps with no invariant violation (`explore/latest.json`); the page shows "Wall Verdict — loading calculation sheet…" while the script is delayed on a slow network (`edge-slow-network-1p5s.png`); the editor has no sideways scroll at 360 px or at 200 % zoom (`edge-zoom200-editor-2x.png`); a reload discards custom months and the browser storage holds 0 keys.

## What to fix first

1. While any month value is invalid, keep the last valid solve on screen and keep the tag on "custom climate"; the copied report must be that solve, or copying must be refused with a plain message. Today the next click silently swaps in the London example result.
2. Move "Customise monthly weather" and "Show worked equations" into the result view, so the result and the controls that change it are on one screen.

## Evidence

All files are in `evidence/eval/sprint-01-r2/`.

- Probe: `latest.json`, `desktop-fold.png`, `laptop-fold.png`, `mobile-fold.png`, `desktop-full.png`, `laptop-full.png`, `explore/latest.json`, `small-targets.json`
- Round 1 fixes and checks 1–3: `fix-checks.json`, `fix-checks.log`, `wet-bundled-1366x625-1p5s-2x.png`, `wet-bundled-390x760-1p5s-2x.png`, `wet-render55-1366x625-2x.png`, `wet-render55-390x760-2x.png`, `picker-row2-STEICOinternal-2x.png`, `gauge-A-763.png`, `gauge-B-3334.png`, `gauge-C-5901.png`, `gauge-E-rh85-over-max.png`, `gauge-F-rh88-over-max.png`, `gauge-H-pass-0.png`, `gauge-tiny-31.9.png`
- Weather editor: `climate-checks.json`, `climate-04-editor-expanded-2x.png`, `climate-05-tag-custom-2x.png`, `climate-06-reset-button-2x.png`, `climate-07-clipboard-report.txt`, `climate-e2-comparison-custom.png`, `comparison-custom-3-columns.png`, `climate-e3-after-preset-switch-2x.png`
- Invalid entries: `climate-e1-invalid.json`, `climate-e1-invalid.log`, `climate-e1-focus-trap.json`, `climate-e1-focus-trap-1366-2x.png`, `climate-e1-focus-trap-390-2x.png`, `climate-e1-temp-minus31-2x.png`, `climate-network-and-second-invalid.json`, `hostile-inputs-2x.png`, `invalid-rh-state-field-2x.png`, `invalid-rh-state-editor-2x.png`, `invalid-draft-reset-2x.png`
- Invalid draft and copied report: `copy-status-invalid.json`, `copy-status-invalid-2x.png`, `check-first-time-while-invalid.png`, `focus-after-tab.json`, `fast-sequence.json`, `report-one-invalid.txt`, `report-two-invalid.txt`, `report-valid-custom.txt`, `report-custom-columns.txt`
- Worked panel: `worked-checks.json`, `worked-checks.log`, `worked-08-panel-2x.png`, `worked-09-focus-ring.png`, `worked-09-collapsed.png`, `worked-e6-*.png`, `panel-390-open.png`, `worked-panel-1366.png`
- Fold and editor at 390: `fold-collapse-e4.json`, `fold-collapse-e4.log`, `fold-1366x625-landing-2x.png`, `fold-390x760-landing-2x.png`, `climate-11-editor-390-2x.png`, `month-cells-390.json`, `month-strip-390-2x.png`
- Stranger and edges: `stranger-and-edges.json`, `stranger-and-edges.log`, `stranger-laptop-01-1p5s.png` to `stranger-laptop-06-worked-open-2x.png`, `stranger-mobile-01-1p5s.png` to `stranger-mobile-06-worked-open-2x.png`, `edge-slow-network-1p5s.png`, `edge-zoom200-editor-2x.png`
- Solver and tests: `solver-check.json`, `solver-check.log`, `vitest.log`
- Follow-up probes: `extra-probes.json`, `extra-probes.log`, `extra-probes-2.log`, `followup-probes.json`, `followup-probes.log`, `followup-probes-2.json`, `followup-probes-2.log`
