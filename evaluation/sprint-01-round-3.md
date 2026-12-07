# Evaluation: sprint-01 round 3

- contract: sprint-01
- round: 3
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 0
- stranger_test: PASS (1366x625 and 390x760)
- builder_model: Qwen3.8-Max
- evaluator_model: GLM-5.4

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Run on the live URL in `project/config.json` (`https://stem-for-tomorrow.vercel.app`, bundle `assets/index-BE7Dr72S.js`; round 2 tested `index-DNiBbjYN.js`), 2026-12-08. All evidence is in `evidence/eval/sprint-01-r3/`. Scripts are in `evaluation/scripts/sprint-01-r3-*.mjs` and `sprint-01-r3-solver-check.ts`; run them from the project root.

**Summary.** All seven round 2 defects are fixed and hold on the live build. While a month value is invalid the page, the copied text and the on-screen report all keep the last valid custom solve and the "custom climate" tag, in ten sequences at 1366x625 and 390x760, including the exact round 2 reproduction. Both new controls are now inside the result view. All eleven contract checks and six edge cases pass, and 137 unit tests pass. Two small new issues were found in the new "Edit weather" button and the README; neither blocks a user.

## Round 2 defects

| Round 2 defect | Result | Evidence |
|---|---|---|
| P1 invalid month value swaps in the London result and report | **Fixed.** Sequence: check, January temperature `-5`, January humidity `abc`, leave the field. At 0.7 s, 2 s, after "Copy the report" and 2 s later: tag "custom climate" in the weather row and in the result line, total 2011.1 g/m², January +1040.9 g/m². Clipboard: "Outside: Custom monthly climate (user-entered values).", "Condensation: 2011.1 g/m²", "January \| -5 \| 84 \| edited"; no "Outside: UK · London" line and no "1347.8" anywhere. `#report-text` is the same text. The status reads "Copied — this text is safe to paste into an email." and is now true. | `invalid-report.json` (`A-one-invalid-copy`), `report-A-one-invalid-clipboard.txt`, `invalid-A-before-copy.png`, `invalid-A-after-copy.png` |
| P2 two or more invalid entries in a row | **Fixed.** January humidity `abc` then February temperature `-31`: two fields marked invalid, tag "custom climate", total 2011.1 before and 2 s after a click on the headline, and after copying. With `100.5`, with Enter instead of Tab, with a blur by clicking another month, with a double-click on "Copy the report", and with a comparison column on screen: same result. | `invalid-report.json` (`C-two-invalid-headline-copy`, `B-rh-100_5`, `E-blur-click-and-month-cell`, `F-enter-commit-double-copy`, `G-invalid-with-comparison`), `invalid-C-after-copy.png` |
| Same, at 390x760 | **Fixed.** Same figures on the page and on the clipboard. | `invalid-report.json` (`J-phone-one-invalid-copy`), `invalid-J-phone-after-copy.png` |
| Same, then "Check this wall" while invalid | **Fixed.** Focus moves to the invalid field, which shows "Relative humidity is a percentage, for example 84."; the solve on screen is still 2011.1 with the "custom climate" tag. A valid entry re-solves (January humidity `60` gives 1992.4). | `invalid-report.json` (`D-invalid-then-check`, `H-correct-after-invalid`) |
| P2 (carried) the two new controls are far from the result view | **Fixed.** After the check at 1366x625 "Edit weather" is at y 152–196 and "Show worked equations" at y 427–471, both on the first screen with no scrolling. At 390x760 "Edit weather" is at y 350–394; "Show worked equations" sits directly under the month strip at y 861, 101 px below the screen edge (round 2: about 1250 px). | `controls-tab-sd.json` (`controls`), `result-1366x625-after-check.png`, `result-390x760-after-check.png` |
| P3 Tab order | **Fixed.** From the weather dropdown, Tab goes to "Customise monthly weather" (focus ring solid 3 px), then to the January temperature field. One Tab press; round 2 needed thirteen. | `controls-tab-sd.json` (`tab.afterClimateSelect`), `followup-probes-2.json` (`keyboard.tabCount: 1`) |
| P3 printed sd parts do not add up | **Fixed.** At 80 mm: "Total sd = 2.750 + 0.400 + 0.125 = 3.275 m of air"; the parts add up to 3.275. | `controls-tab-sd.json` (`sd`), `worked-80mm-sd.png` |
| P3 report prints "None" for dry months | **Fixed.** The dry months of the example wall print "—" (for example "April \| 0 \| 7.7 \| 1340.2 \| —"); "None", "null" and "undefined" do not appear in the report. | `controls-tab-sd.json` (`report`), `report-example-columns.txt` |
| P3 layer buttons 36 px wide | **Fixed.** The nine move and remove buttons measure 44 by 44 px at 1366x625 and at 390x760. | `controls-tab-sd.json` (`targets`), `targets-1366x625.png`, `targets-390x760.png` |
| P3 claims ledger says "R_total" | **Fixed.** `project/claims.md` now says "R total", as the panel does; `python3 scripts/audit_claims.py` prints "CLAIMS AUDIT OK". | `project/claims.md` line 23, `worked-08-panel-2x.png` |

## Defects first

No P0 or P1 defect was found.

1. **P3. Keyboard users who open the weather editor from the result view are not taken into it.**
   Steps: press "Check this wall, month by month", Tab to "Edit weather" and press Enter. The editor opens and the January field is on screen, but focus stays on the "Edit weather" button. The next Tab lands on the January cell of the month strip, which opens a month's numbers, not the editor; it takes 22 Shift+Tab presses to reach a month field. The button has no `aria-expanded`, so a screen reader is not told that the editor opened.
   Expected: focus moves to the first month field (or the editor heading) when the editor opens, and the button reports its state.
   Evidence: `edit-weather-probes.json` (`keyboard`), `edit-weather-keyboard-after-enter.png`.

2. **P3. The README says 134 unit tests; the ledger and the test run say 137.**
   `README.md` line 44 reads "134 unit tests (Vitest)". `project/claims.md` line 25 and `npx vitest run` give 137 tests in 11 files. The README understates the number by three.
   Evidence: `vitest.log`, `project/claims.md`.

Carried, unchanged from earlier rounds (still open in `evaluation/bugs.md`):
- Source links in the layer rows are cut with an ellipsis on the first screen at 1366x625 ("Wienerberger…", "STEICOinter…", "Rigips Die Le…"), and the same links are 16 px high.
- Five controls share the row under the form.
- "fRsi" and "Pa" appear in the result without plain words beside them.

Not filed as defects, for the builder to know:
- "Edit weather" is an open action: pressing it a second time does not close the editor, and its label does not change. The reset button ("Back to UK · London (Heathrow)") appears after an edit and hides after it is used.
- With a valid entry the copied report's climate table prints the value that was solved (for example `84`), not the invalid text still in the field (`abc`). The field shows its range message, so the two agree; nothing on screen says that the edited value was not used.
- If the first check is pressed while a value is invalid, no verdict appears: the invalid field gets focus and its message, and the report status stays "Run the check to generate your report text." This follows the "point at the offending field" rule and makes no false claim.
- The weather line in the result view reads "Outside weather used: your custom monthly values" with the tag "custom climate" next to it, so the idea is said twice.
- "Copy the report" is in the Sources panel, 2369 px below the result at 1366x625 (4436 px at 390x760). This is where `design/ux-contract.md` places it and it is unchanged from the slice rounds.
- The month fields accept ` 5 ` and `+5` as 5; `1e5`, `4,7`, `--5` and a 20-digit number are refused with a plain message and the typed text is kept.
- Not tested: a screen reader; a real person for the stranger test (it was a scripted walk-through); typing a value by keyboard and committing with Enter inside the editor at 390x760.

## Contract checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Red wet label does not cover "Outside" or "Room" | PASS. 0 px overlap for the label and its leader line at 1440x900, 1366x625 and 390x760, 250 ms and 1.5 s after the click, on the example wall and on the 15 mm render / 50 mm wood-fibre / 12.5 mm plasterboard wall. The label is inside the drawing, not clipped, and measures 5.36:1 against the drawing fill. | `fix-checks.json` (`wetLabel`), `fold-collapse-e4.json` (`e4`), `wet-bundled-1366x625-1p5s-2x.png` |
| 2 | Material names fit in the closed picker | PASS. All 17 names fit at 1366x625. | `fix-checks.json` (`pickerFit`), `picker-row2-STEICOinternal-2x.png` |
| 3 | Condensation gauge places the value against the limit | PASS. Scale 0–6000 g/m²: 763.2 at 12.72 %, 3334.7 at 55.58 %, 5901.6 at 98.36 %, each equal to the expected position. Above it the printed scale changes: 7339.7 on 0–8000 at 91.75 %, 8318.6 on 0–10000 at 83.18 % (expected 83.19). 95.4 g/m² shows "Fail" and 0 g/m² shows "Pass". | `fix-checks.json` (`gauge`), `solver-check.json` (`gaugeAnchors`), `gauge-A-763.png`, `gauge-F-rh88-over-max.png` |
| 4 | Weather disclosure opens the editor | PASS. `aria-expanded` false to true; 12 rows and 24 inputs show the London values; Enter and Space open it; focus ring solid 3 px by keyboard. | `climate-checks.json` (`check4`), `worked-checks.json` (`disclosureFocus`), `climate-04-editor-expanded-2x.png` |
| 5 | Editing a month re-solves and labels the data | PASS. Tag "custom climate" after 32 ms; January 377.6 to 1040.9 g/m² after 34 ms; 0 network requests during the edit. | `climate-checks.json` (`check5`), `climate-network-and-second-invalid.json`, `climate-05-tag-custom-2x.png` |
| 6 | Reset restores the preset | PASS. All 24 values return; verdict, sub-line, month strip and checks are identical; the tag returns to "example data". Also checked through "Edit weather": 2011.1 returns to 1347.8. | `climate-checks.json` (`check6`), `edit-weather-probes.json` (`editWeatherFlow.afterReset`), `climate-06-reset-button-2x.png` |
| 7 | Copied report names the custom climate | PASS, with a valid draft and with an invalid one. Twelve monthly pairs are listed, January is marked "edited", and the line "The outdoor monthly figures below are user-entered, not published means." is printed above them. | `climate-07-clipboard-report.txt`, `report-A-one-invalid-clipboard.txt`, `invalid-report.json` |
| 8 | Worked-equations panel | PASS. Re-computed by hand: 0.275 / 0.72 = 0.382, 0.05 / 0.038 = 1.316, 0.0125 / 0.25 = 0.050, R total 1.918, U 0.521, fRsi 0.932, inside surface 19.0 °C in February; the note names January as the worst month. These equal the page's U 0.521, fRsi 0.932 and 19.0 °C. | `worked-checks.json` (`check8`), `worked-08-panel-2x.png`, `vitest.log` |
| 9 | Panel follows a changed thickness; keyboard and collapse | PASS. At 80 mm: R total 2.707, U 0.369, fRsi 0.952, 19.3 °C. Focus ring solid 3 px by keyboard; Enter closes and Space opens. The verdict band is 1909.69 px high before and after; the sentence is unchanged. | `worked-checks.json` (`check9`), `worked-09-focus-ring.png`, `fold-collapse-e4.json` (`collapse`) |
| 10 | Fold at 1366x625 and 390x760 | PASS. Laptop: drawing 239–509, layer rows 349–510, primary button 527–571, one filled dark button. Phone: headline 34–103, purpose 107–215, drawing 386–656, primary button 704–748. No sideways scroll. | `fold-collapse-e4.json` (`fold`), `fold-1366x625-landing-2x.png`, `fold-390x760-landing-2x.png`, `laptop-fold.png`, `mobile-fold.png` |
| 11 | Editor at 390x760 | PASS. 12 rows, page width 390, inputs 44 px high at 16 px with `inputmode=decimal`, nothing wider than the screen. | `fold-collapse-e4.json` (`check11`), `climate-11-editor-390-2x.png` |

| Edge case | Result | Evidence |
|---|---|---|
| 1 | Invalid month value | PASS. `-31`, `46`, `9`, `101` and `100.5` mark the field with a message that names the range ("Enter an outdoor temperature between -30 °C and 45 °C.", "Enter a relative humidity between 10 % and 100 %."); `abc` and a blank field are marked with "Outdoor temperature is in degrees Celsius, for example 4.9." The typed text stays; other months are unchanged; the last valid solve stays on screen through later clicks and copying (defect table above). "Check this wall" moves focus to the first invalid field; a valid entry re-solves. The range function is unit-tested. | `climate-e1-invalid.json`, `invalid-report.json`, `extra-probes.json` (`invalidRhWithCustomTemp`), `climate-e1-temp-minus31-2x.png`, `vitest.log` |
| 2 | Comparison columns re-solved with a custom climate | PASS. Browser and an independent solver run give 2011.1 / 2011.1 / 0 g/m² and U 0.521 / 0.521 / 1.661; the comparison line reads "Outside weather for every column: Custom monthly climate" with the "custom climate" tag and no "example data" tag. | `climate-checks.json` (`edge2`), `solver-check.json` (`customClimate`), `climate-e2-comparison-custom.png`, `vitest.log` |
| 3 | Preset switch with an edited or invalid draft | PASS. Switching to Edinburgh gives 2134.9 g/m², the tag "example data" and no reset button. | `climate-checks.json` (`edge3`), `edit-weather-probes.json` (`editWeatherComparison.afterPresetSwitch`), `climate-e3-after-preset-switch-2x.png` |
| 4 | Stack from the contract (render, wood-fibre, plasterboard) | PASS. 622.4 g/m² in January at 15 mm of 77.5 mm; 0 px label overlap at both sizes and both timings. | `solver-check.json` (`edge4`), `fold-collapse-e4.json` (`e4`), `wet-render55-1366x625-2x.png` |
| 5 | Large and small gauge values | PASS. 31.9 g/m² at 0.53 %, 63.7 at 1.06 %, 95.4 at 1.59 %, each equal to the expected position; 8318.6 g/m² on the 0–10000 scale at 83.18 %. | `followup-probes-2.json` (`tinyGauge`), `fix-checks.json` (`gauge`), `gauge-tiny-31.9.png` |
| 6 | Coldest month is not the wettest month | PASS. With November coldest and wettest, the surface-temperature line and the sd table name November and the note is left out. With March at −25 °C, the surface-temperature line names March (16.9 °C). | `worked-checks.json` (`edge6`), `worked-e6-november-worst-2x.png`, `worked-e6-march-coldest-2x.png` |

`npx vitest run`: 137 tests pass in 11 files (134 in round 2).

## Stranger test

Scripted walk-through at 1366x625 and 390x760 with only the URL and the pitch. No person took part.

- 0 s: page opens. At 1.5 s: "Will your wall get wet inside?", the one-sentence purpose, "An example wall is already loaded — nothing to fill in.", the wall drawing, the layer table and the dark button.
- 5 s: understood as "checks which month a wall gets damp inside, and whether it dries". The primary button is fully on screen (y 527–571 on the laptop; 704–748 on the phone).
- 5.3 s: click "Check this wall, month by month".
- About 6.0 s: the verdict appears 0.67 s after the click: "November to March: water forms between the solid brick and the internal wood-fibre board, and it dries out again within the year."
- What is on screen next: the year total, the weather line with "Edit weather", the limitation line, "What this means for you", the month strip and "Show worked equations" (laptop). On the phone the month strip begins at the bottom edge and "Show worked equations" is one short scroll below it.
- "Edit weather" opens the twelve month rows with the January field on screen; typing `-5` in January changes the tag to "custom climate" and the total to 2011.1 g/m².
- Hesitations: none. Wrong clicks: none. Words not understood: "fRsi" and "Pa" in the result (carried).

Result: PASS. Understood at 5 s, first result in about 6 s, no hesitation.

Evidence: `stranger-and-edges.json`, `stranger-laptop-01-1p5s.png`, `stranger-laptop-03-after-click.png`, `stranger-mobile-03-after-click.png`, `result-1366x625-after-check.png`, `result-390x760-after-check.png`, `result-1366x625-after-edit-weather.png`.

## Design review

`laptop-fold.png`, `mobile-fold.png`, `result-1366x625-after-check.png` and `result-390x760-after-check.png` were opened next to `taste/mine/chatgpt-web.png`, `kiro-site.png` and `kiro-docs.png`, and read against `design/direction.md`.

- Distinctive: the warm paper ground with one dark pill; the Fraunces headline and verdict sentence; the wall drawing as the largest element on the first screen; the month strip that gives each month a word and a figure.
- Generic: every block is a bordered card of the same weight (drawing, conditions, layer table, call-out), so nothing leads; small monospace labels (wordmark, millimetres, tags); the wall drawing is a flat diagram, not a picture of a wall.
- Contradicts the direction: nothing.
- Most "AI default" things: (1) the stack of identical bordered cards, (2) the monospace micro-labels, (3) five controls of three kinds in one row under the form.

Where it looks less finished than the references: the three source links in the layer rows end in an ellipsis on the first screen, the row of five controls has no grouping, and the drawing is a flat hatched rectangle where the references show a real interface or a real image. The references use more air, fewer borders and one focal point.

The primary action is above the fold at both sizes. Score design 3; originality 3 (capped by design; the month strip and the sentence-first result are the custom decisions); craft 3 (works at 390, nothing under 12 px, no low-contrast text, visible focus, 44 px buttons, but the cut source links and the "Edit weather" keyboard gap remain).

## Truth review

- The example wall, the weather preset and the tag "example data" are on the first screen and in the result line.
- A custom climate is tagged "custom climate" in the weather row, the result line and the comparison line; the report says "user-entered, not published means" and names the preset as the starting point.
- While a value is invalid, the page and the copied report now describe the same solve (round 2 defect 1).
- The report states the method limits in plain words ("not a WUFI result").
- Every worked-equation number was re-computed by hand and matches the page.
- `python3 scripts/audit_claims.py` prints "CLAIMS AUDIT OK"; `project/claims.md` matches the panel's "R total" wording.
- One copy drift: the README says 134 unit tests where the ledger and the test run say 137 (defect 2).
- No simulated numbers, fake status lines or decorative figures. 0 console errors and 0 failed requests in every run.

Truth 4 rather than 5 because of the README test count.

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
| Controls on first screen | 25 of 25 | 25 of 25 | 4 of 25 |

The probe's three "jargon" warnings are the same strings as in round 2 (the mould-threshold heading, a gov.uk link name, one source URL).

Other measurements: `explore.mjs` ran 80 steps with no invariant violation (`explore/latest.json`); the page shows "Wall Verdict — loading calculation sheet…" while the script is delayed on a slow network; the editor has no sideways scroll at 200 % zoom; a reload discards custom months and the browser storage holds 0 keys, as `project/spec.md` requires.

## What to fix first

1. Move keyboard focus into the month fields when "Edit weather" opens the editor, and give the button an expanded state.
2. Change "134 unit tests" to "137" in the README, or make the README read the count from the ledger.
3. Give the source links in the layer rows enough room to print the source name without an ellipsis.

## Evidence

All files are in `evidence/eval/sprint-01-r3/`.

- Probe: `evidence/eval/sprint-01-r3/latest.json`, `evidence/eval/sprint-01-r3/probe.log`, `evidence/eval/sprint-01-r3/laptop-fold.png`, `evidence/eval/sprint-01-r3/mobile-fold.png`, `evidence/eval/sprint-01-r3/desktop-fold.png`, `evidence/eval/sprint-01-r3/explore/latest.json`, `evidence/eval/sprint-01-r3/explore.log`
- Round 2 fixes: `evidence/eval/sprint-01-r3/invalid-report.json`, `evidence/eval/sprint-01-r3/invalid-report.log`, `evidence/eval/sprint-01-r3/report-A-one-invalid-clipboard.txt`, `evidence/eval/sprint-01-r3/invalid-A-before-copy.png`, `evidence/eval/sprint-01-r3/invalid-A-after-copy.png`, `evidence/eval/sprint-01-r3/invalid-C-after-copy.png`, `evidence/eval/sprint-01-r3/invalid-I-first-check.png`, `evidence/eval/sprint-01-r3/invalid-J-phone-before-copy.png`, `evidence/eval/sprint-01-r3/invalid-J-phone-after-copy.png`, `evidence/eval/sprint-01-r3/controls-tab-sd.json`, `evidence/eval/sprint-01-r3/controls-tab-sd.log`, `evidence/eval/sprint-01-r3/result-1366x625-after-check.png`, `evidence/eval/sprint-01-r3/result-390x760-after-check.png`, `evidence/eval/sprint-01-r3/result-1366x625-after-edit-weather.png`, `evidence/eval/sprint-01-r3/result-390x760-after-edit-weather.png`, `evidence/eval/sprint-01-r3/worked-80mm-sd.png`, `evidence/eval/sprint-01-r3/report-example-columns.txt`, `evidence/eval/sprint-01-r3/targets-1366x625.png`, `evidence/eval/sprint-01-r3/targets-390x760.png`, `evidence/eval/sprint-01-r3/vitest.log`
- "Edit weather" control: `evidence/eval/sprint-01-r3/edit-weather-probes.json`, `evidence/eval/sprint-01-r3/edit-weather.log`, `evidence/eval/sprint-01-r3/edit-weather-keyboard-after-enter.png`, `evidence/eval/sprint-01-r3/edit-weather-after-edit.png`, `evidence/eval/sprint-01-r3/edit-weather-comparison-custom.png`
- Defect fixes and checks 1–3: `evidence/eval/sprint-01-r3/fix-checks.json`, `evidence/eval/sprint-01-r3/fixes.log`, `evidence/eval/sprint-01-r3/wet-bundled-1366x625-1p5s-2x.png`, `evidence/eval/sprint-01-r3/wet-render55-390x760-2x.png`, `evidence/eval/sprint-01-r3/picker-row2-STEICOinternal-2x.png`, `evidence/eval/sprint-01-r3/gauge-A-763.png`, `evidence/eval/sprint-01-r3/gauge-F-rh88-over-max.png`, `evidence/eval/sprint-01-r3/gauge-tiny-31.9.png`
- Weather editor: `evidence/eval/sprint-01-r3/climate-checks.json`, `evidence/eval/sprint-01-r3/climate.log`, `evidence/eval/sprint-01-r3/climate-04-editor-expanded-2x.png`, `evidence/eval/sprint-01-r3/climate-05-tag-custom-2x.png`, `evidence/eval/sprint-01-r3/climate-06-reset-button-2x.png`, `evidence/eval/sprint-01-r3/climate-07-clipboard-report.txt`, `evidence/eval/sprint-01-r3/climate-e2-comparison-custom.png`, `evidence/eval/sprint-01-r3/climate-e3-after-preset-switch-2x.png`, `evidence/eval/sprint-01-r3/climate-network-and-second-invalid.json`, `evidence/eval/sprint-01-r3/climate-e1-invalid.json`, `evidence/eval/sprint-01-r3/climate-e1-focus-trap.json`, `evidence/eval/sprint-01-r3/climate-e1-temp-minus31-2x.png`, `evidence/eval/sprint-01-r3/climate-11-editor-390-2x.png`
- Worked panel: `evidence/eval/sprint-01-r3/worked-checks.json`, `evidence/eval/sprint-01-r3/worked.log`, `evidence/eval/sprint-01-r3/worked-08-panel-2x.png`, `evidence/eval/sprint-01-r3/worked-09-focus-ring.png`, `evidence/eval/sprint-01-r3/worked-e6-november-worst-2x.png`, `evidence/eval/sprint-01-r3/worked-e6-march-coldest-2x.png`
- Fold: `evidence/eval/sprint-01-r3/fold-collapse-e4.json`, `evidence/eval/sprint-01-r3/fold.log`, `evidence/eval/sprint-01-r3/fold-1366x625-landing-2x.png`, `evidence/eval/sprint-01-r3/fold-390x760-landing-2x.png`
- Stranger and edges: `evidence/eval/sprint-01-r3/stranger-and-edges.json`, `evidence/eval/sprint-01-r3/stranger.log`, `evidence/eval/sprint-01-r3/stranger-laptop-01-1p5s.png` to `evidence/eval/sprint-01-r3/stranger-laptop-06-worked-open-2x.png`, `evidence/eval/sprint-01-r3/stranger-mobile-01-1p5s.png` to `evidence/eval/sprint-01-r3/stranger-mobile-06-worked-open-2x.png`, `evidence/eval/sprint-01-r3/extra-probes.json`, `evidence/eval/sprint-01-r3/followup-probes.json`, `evidence/eval/sprint-01-r3/followup-probes-2.json`, `evidence/eval/sprint-01-r3/fast-sequence.json`, `evidence/eval/sprint-01-r3/focus-after-tab.json`, `evidence/eval/sprint-01-r3/copy-status-invalid.json`, `evidence/eval/sprint-01-r3/small-targets.json`, `evidence/eval/sprint-01-r3/dom-outline-after-click.txt`
- Solver and tests: `evidence/eval/sprint-01-r3/solver-check.json`, `evidence/eval/sprint-01-r3/solver-check.log`, `evidence/eval/sprint-01-r3/vitest.log`, `evidence/eval/sprint-01-r3/suite.log`
