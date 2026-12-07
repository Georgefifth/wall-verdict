# Evaluation: sprint-01 round 1

- contract: sprint-01
- round: 1
- verdict: FAIL
- scores: function=3 clarity=4 design=3 originality=3 craft=3 truth=4
- p0: 0
- p1: 1
- stranger_test: PASS (1366x625 and 390x760)
- builder_model: Qwen3.8-Max
- evaluator_model: GLM-5.4

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Run on the live URL in `project/config.json` (`https://stem-for-tomorrow.vercel.app`), 2026-12-08. All evidence is in `evidence/eval/sprint-01-r1/`. Scripts are in `evaluation/scripts/sprint-01-r1-*.mjs` and `sprint-01-r1-solver-check.ts`.

## Defects first

1. **P1. The monthly weather editor keeps keyboard focus on an invalid field; typing meant for another month goes into the wrong one.**
   Steps: open the page, open "Customise monthly weather", type `-31` in January, press Tab (the field turns invalid and shows "Enter an outdoor temperature between -30 °C and 45 °C."), then click February and type `10`. Focus stays on January: the January value becomes `-3110`, then `-31107`, and February is unchanged. The same happens with a second invalid value (46 in February) and on a touch viewport at 390x760. Expected: a click or tap moves focus to the field that was clicked.
   Evidence: `climate-e1-focus-trap.json`, `climate-e1-focus-trap-1366-2x.png`, `climate-e1-focus-trap-390-2x.png`, `climate-network-and-second-invalid.json`.

2. **P2. The primary button is cut by the fold on a 1366x625 laptop screen (contract check 10 fails).**
   Steps: open the landing page at 1366x625 with fonts loaded. "Check this wall, month by month" runs from y=596 to y=640; 29 of its 44 px are on screen and it is still clickable. Before this sprint the same button ended at y=602 (`evidence/eval/slice-r2/laptop-fold.png`). The new "Customise monthly weather" line under the weather picker added about 44 px above it.
   Evidence: `fold-collapse-e4.json` (`fold.1366x625`), `fold-1366x625-fonts-ready.png`, `fold-1366x625-landing-2x.png`.

3. **P2. No unit test covers the contract clause "every comparison column is re-solved with the custom climate".**
   `src/lib/climate.test.ts` compares one build-up with and without a custom climate. Nothing solves each column's own build-up with the custom months. The behaviour itself is correct in the browser and in an independent solver run (2011.1 / 2011.1 / 0 g/m² for the two example columns and the baseline, U 0.521 / 0.521 / 1.661).
   Evidence: `climate-checks.json`, `solver-check.json` (`customClimate.columns`), `vitest.log`.

4. **P3. Rough edges.**
   - "Show worked equations" is 1746 px below the top of the result view at 1366x625 (1165 px of scrolling); the weather disclosure is 323 px above the viewport after the check runs. A stranger will not find either without scrolling (`stranger-and-edges.json`).
   - With a negative outdoor temperature the worked line reads "20 °C − -5 °C" (`stranger-laptop-06-worked-open-2x.png`).
   - "Back to UK · London (Heathrow)" stays on screen after it is used, when there is nothing to reset (`climate-06-reset-button-2x.png`).
   - In the worked panel, the plain words for each layer's vapour resistance come only from the heading line; the rows themselves show "0.02 m of air" style values and "R_total" is written with an underscore (`worked-08-panel-2x.png`).
   - The Sources line reads "Outside weather: Custom monthly climate — custom climate User-entered monthly values…": the tag is repeated as text and there is no punctuation before "User-entered" (`climate-checks.json`).

## Contract checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | "Gets wet here" label no longer covers "Outside" or "Room" (bundled wall, 1440 / 1366x625 / 390) | PASS. 0 px overlap for the label and its leader line at all three sizes, 250 ms and 1.5 s after the click; label sits inside the drawing, below the Outside/Room row. Contrast of the red text on its tint 5.36:1. | `fix-checks.json`, `wet-bundled-1366x625-1p5s-2x.png`, `wet-bundled-390x760-1p5s-2x.png` |
| 2 | All 17 material names fit in the closed picker | PASS. Longest "Wood-fibre board — STEICOinternal" 256 px in a 270 px text box (298 px picker minus padding and arrow); measured with canvas `measureText` for every option. | `fix-checks.json`, `picker-row2-STEICOinternal-2x.png` |
| 3 | Condensation gauge is a fixed linear scale with the value placed against its limit | PASS. Scale printed 0–6000 g/m². Pill centres at 12.72 %, 55.58 % and 98.36 % for 763.2, 3334.7 and 5901.6 g/m² (expected values, difference 0.00 points). 7339.7 g/m² rescales to 0–8000 and sits at 91.75 %; 8318.6 g/m² rescales to 0–10000 at 83.18 % (expected 83.19). 95.4 g/m² reads "Fail", 0 reads "Pass". | `fix-checks.json`, `gauge-A-763.png`, `gauge-B-3334.png`, `gauge-C-5901.png`, `vitest.log` |
| 4 | "Customise monthly weather" expands in place, 12 months pre-filled from the chosen location, keyboard operable | PASS. `aria-expanded` false → true; 12 rows, 24 inputs, London values (4.9 / 84 …); Enter and Space toggle; the editor is inside the form, not a dialog; keyboard focus ring solid 3 px `rgb(20,81,107)`. | `climate-checks.json`, `climate-04-editor-expanded-2x.png`, `worked-checks.json` (`disclosureFocus`) |
| 5 | Editing a month re-solves with no network request and flips the tag to "custom climate" | PASS. January −5 °C: tag flipped after 27 ms, January figure 377.6 → 1040.9 g/m² after 29 ms, 0 requests during the edit, the screenshot and the copy (12 requests in total, all at first load, HTTP 200). | `climate-checks.json`, `climate-network-and-second-invalid.json`, `climate-05-after-jan-edit.png`, `climate-05-tag-custom-2x.png` |
| 6 | Reset restores the published values and the tag returns to "example data" | PASS. All 24 values are the London values again, 0 "edited" tags, verdict, sub-line, month strip and the four checks identical to the first run. | `climate-checks.json`, `climate-06-reset-button-2x.png` |
| 7 | Copied report contains the custom months, says they were entered by the user and names the starting location | PASS. Clipboard 5592 characters, equal to `#report-text`; header "Custom monthly climate", the user-entered statement, twelve rows "January | -5 | 84 | edited" … "December | 5.9 | 86", and "Starting point: UK · London (Heathrow) — published long-term monthly means". | `climate-07-clipboard-report.txt`, `climate-checks.json` |
| 8 | Worked equations panel: every symbol explained in words, London coldest month February and worst month January named | PASS. Lines hand-checked against the page: R 0.382 / 1.316 / 0.050, R total 0.13 + 0.382 + 1.316 + 0.050 + 0.04 = 1.918, U 0.521, fRsi 0.932, surface temperature "in February, the coldest month … 4.7 °C + 0.932 × (20 °C − 4.7 °C) = 19.0 °C", vapour resistances for January, note "Surface temperature is taken from February, the coldest month; condensation is worst in January." Every line carries words beside the symbol. | `worked-checks.json` (`check8`), `worked-08-panel-2x.png` |
| 9 | Panel updates after an edit; keyboard toggle; opening and closing does not move the verdict | PASS. 80 mm insulation: 2.105 / 2.707, U 0.369, fRsi 0.952, 19.3 °C, matching the page's own figures. Toggle reached by keyboard shows a solid 3 px ring; Enter closes, Space opens; verdict block height 1861.69 px before and after (difference 0.00); sentence unchanged. | `worked-checks.json` (`check9`), `worked-09-focus-ring.png`, `worked-09-collapsed.png` |
| 10 | Landing page unchanged: headline, lead, drawing, rows and primary button above the fold at 1366x625 and 390x760 | **FAIL at 1366x625.** Headline 56–132, lead 136–216, drawing 234–525, layer rows 236–575 are on screen; the primary button ends at y=640 (15 px below the 625 px fold). PASS at 390x760: headline 38–107, lead 111–219, drawing 402–672, button 704–748. Exactly one filled dark button on the page; no horizontal scroll at either size. | `fold-collapse-e4.json`, `fold-1366x625-fonts-ready.png`, `fold-390x760-landing-2x.png` |
| 11 | Expanded editor at 390x760: readable, no horizontal scroll, fields and tap targets at least 44 px | PASS. 12 rows, page width 390 with scroll width 390, editor 358 px wide, inputs at least 44 px high at 16 px, `type=text` with `inputmode=decimal`, nothing extends past the right edge. | `fold-collapse-e4.json` (`check11`), `climate-11-editor-390-2x.png` |

Edge cases:

| # | Edge case | Result | Evidence |
|---|---|---|---|
| 1 | Invalid entry (out of range, letters, empty) | PASS for the contract wording. Each of −31, 46, 9 %, 101 %, "abc" and empty, on a fresh page: field marked `aria-invalid`, red, focused, message names the range; typed text kept; other months unchanged; last valid result kept; tag stays "example data"; correcting the value re-solves (1347.8 → 2011.1 g/m²). The focus behaviour after the error is defect 1. | `climate-e1-invalid.json`, `climate-e1-temp-minus31-2x.png`, `climate-e1-second-invalid-2x.png` |
| 2 | Every comparison column re-solved with the custom months | PASS in the browser and in the solver run (figures match the independent run for every month); the unit-test clause is not met (defect 3). | `climate-e2-comparison-custom.png`, `climate-e2-sources-custom.png`, `solver-check.json` |
| 3 | Choosing a published location replaces the custom months | PASS. Edinburgh chosen: January 3.5 °C / 83 % …, tag "example data", 0 edited tags. | `climate-checks.json`, `climate-e3-after-preset-switch-2x.png` |
| 4 | Wall where the wet layer cannot be named simply (15 render / 50 wood-fibre / 12.5 plasterboard, 55 % RH) | PASS at 1366x625 and 390x760. 622.4 g/m², worst January, label below the Outside/Room row, 0 px overlap, position stable. | `fold-collapse-e4.json` (`e4`), `wet-render55-1366x625-2x.png`, `wet-render55-390x760-2x.png` |
| 5 | Value above the gauge's largest tick | PASS (see check 3). | `fix-checks.json`, `gauge-E-rh85-over-max.png`, `gauge-F-rh88-over-max.png` |
| 6 | Coldest month and wettest month are different months | PASS. November made coldest and dampest: the vapour rows are headed "January" until the edit, then "November"; March at −25 °C: the surface-temperature line names March (16.9 °C, equal to the sub-line); when one month is both, the note is left out. | `worked-checks.json` (`edge6`), `worked-e6-november-worst-2x.png`, `worked-e6-march-coldest-2x.png` |

Unit tests: `npx vitest run` — 11 files, 131 tests, all pass (`vitest.log`).

Extra probes (not in the contract): double-click on the equations toggle leaves it in a consistent state; Tab order runs weather picker, disclosure, January temperature, January humidity and so on, every stop with a visible outline; a reload discards the custom months and no `localStorage` or `sessionStorage` key is written; at 683 px wide (200 % zoom) the editor does not overflow and inputs stay 44 px; with the script delayed 5 s the page shows "Wall Verdict — loading calculation sheet…"; 0 console errors and 0 failed requests in every run (`stranger-and-edges.json`).

## Stranger test

Protocol from `customer-clarity`, run by script at 1366x625 and 390x760, fresh browser context each time (`stranger-and-edges.json`).

- 0 s: page opened. At 1.5 s the screen shows "Will your wall get wet inside?", a one-sentence lead, the example-wall callout and the wall drawing.
- 1.5 s: on the laptop the button "Check this wall, month by month" is the only filled dark control on the page; its lower 15 px are below the screen edge. On the phone a full-width bar with the same button is pinned to the bottom of the screen.
- 5 s: one obvious action, in plain words.
- Click: the verdict appears about 0.66 s after the click at both sizes: "November to March: water forms between the solid brick and the internal wood-fibre board, and it dries out again within the year." The same screen shows the water total (1347.8 g/m²), how much can dry out, the mould-risk line in plain words, a grey limitation line ("One-dimensional steady state solved per month; no moisture storage, no rain, not a WUFI result."), "What this means for you: move the insulation to the outside face…", and the twelve-month strip with a word and a number per month.
- Hesitation 1: the two new controls are not in that view. "Customise monthly weather" is 323 px above the top of the screen; "Show worked equations" is 1746 px below it. The stranger has to scroll in both directions to find them.
- Scrolled up, opened "Customise monthly weather": twelve month cards with two fields each and a note that the numbers are long-term averages and may be edited. Typed −5 in January: the card changes tint, an "edited" tag appears, the tag beside the weather picker changes to "custom climate", and the figures change without any button press.
- Scrolled down to "Show worked equations", opened it: a long list of lines, each with a symbol and words, introduced by a short glossary. Readable, but long and dense; nothing says how long it will be.
- "Copy the report": status "Copied — this text is safe to paste into an email."
- Total time for the core task (open, read, click, read verdict): about 6 s at both sizes. The whole scripted path took 25–40 s.

Wrong clicks: none. Labels not understood: none reported by the script; "fRsi" and "g/m²" are explained on screen.

## Design review

Against `design/direction.md` (warm paper, serif headline, sans body, one accent, drawing as the hero) and `design/ux-contract.md`, compared side by side with `taste/mine/chatgpt-web.png`, `kiro-site.png` and `kiro-docs.png` at the same viewports (`fold-1366x625-fonts-ready.png`, `stranger-mobile-01-1p5s.png`, `stranger-laptop-03-after-click.png`, `stranger-mobile-03-after-click.png`).

What is distinctive: the palette is the direction's warm paper and ink with no near-black background, cyan or purple; the headline is a soft serif and the body a readable sans; the wall section drawing is the largest thing on the first screen; the result leads with a sentence, not a score; the month strip uses a word per month ("Wet", "Drying") with a number, which I have not seen in the references. The new controls follow the direction: the weather editor and the equations panel are quiet text and outline elements in the same paper tones, with a blue tint and a small "edited" tag for the changed month, and a visible 3 px focus ring in the accent colour.

Where it looks less finished than the references: both references put one thing in the middle of a large empty screen and let the eye rest on it; the product's first screen is a stack of five bordered blocks (callout, build-up picker, drawing card, weather row, button) of nearly the same weight, so nothing is the hero and the button falls off the bottom on a laptop. The result view is a long column of equal-weight text blocks; the worked panel is a dense list of hairline-separated lines with no grouping or step numbers, where the references would break the same content into a few clearly separated parts.

The three most generic or hand-made things:
1. Every block is a rounded, 1 px bordered card on the same background, from the callout to the month cells; this is the default card look and gives the page its stacked-boxes rhythm.
2. Small monospace labels ("Wall Verdict" wordmark, the mm dimensions on the drawing, "example data" and "edited" tags) — a limited use of the monospace tell, but the most default typographic move on the page.
3. The wall drawing is flat fills with a repeated brick hatch and hand-placed dimension labels; at 390 px the "50 mm" and "12.5 mm" labels are stacked against the dimension line. It reads as a diagram drawn for this page, not as finished product imagery.

Nothing contradicts the direction file. Score design 3 (coherent, follows the direction, primary action below the fold at 1366x625, which caps the score at 3); originality 3 (capped by design; the month strip and the sentence-first result are real custom decisions); craft 3 (works at 390, nothing under 12 px, visible focus, but a focus defect and several small inconsistencies).

## Truth review

- Weather values: London and Edinburgh values are labelled "example data" with a source line; edited months switch the label to "custom climate" and the report states "User-entered monthly values, not published means". Correct.
- Worked equations: every number I checked by hand matches the page and the independent solver run (`solver-check.json`: U 0.521, condensed 1347.8, 80 mm edit U 0.369). No number is hard-coded for display.
- Comparison with a custom climate: the three columns' figures equal an independent `solveYear` run with January at −5 °C.
- Limitation is stated on the result screen in plain words ("not a WUFI result").
- Nothing simulated, hard-coded or overstated found on screen or in the copied report. `project/claims.md` was not audited line by line in this round, so truth is scored 4, not 5.

## Measurements

Probe (`latest.json`): 0 console errors, 0 failed requests, no horizontal overflow at 1440x900, 1366x625 or 390x844; 0 % of text under 12 px; 41 % under 14 px on desktop (labels, tags and dimension text); lowest contrast 4.48:1 (the "example data" tag, already filed as P3); 7 warnings, all small-text or contrast items already on file. Fold at 1366x625: 233 words, a control fully visible (the sticky bar on mobile; on the laptop the filled button is partly visible).

## What to fix first

1. Let a click or tap move focus to the month field that was clicked, even while another field is invalid (defect 1).
2. Bring the primary button fully above the 625 px fold at 1366 wide — for example place "Customise monthly weather" on the same line as the weather picker instead of under it (defect 2).
3. Add a unit test that solves each comparison column with a custom climate, and put a short "Show worked equations" link near the verdict sentence so the panel can be found without a long scroll.

## Evidence

All files exist under `evidence/eval/sprint-01-r1/`:

- `latest.json` and the probe screenshots (desktop, laptop, mobile)
- `fix-checks.json`, `fix-checks.log`
- `wet-bundled-1366x625-1p5s-2x.png`, `wet-bundled-390x760-1p5s-2x.png`, `wet-render55-1366x625-2x.png`, `wet-render55-390x760-2x.png`
- `picker-row2-STEICOinternal-2x.png`, `gauge-A-763.png`, `gauge-B-3334.png`, `gauge-C-5901.png`
- `climate-checks.json`, `climate-checks.log`, `climate-04-editor-expanded-2x.png`, `climate-05-after-jan-edit.png`, `climate-05-tag-custom-2x.png`, `climate-06-reset-button-2x.png`, `climate-07-clipboard-report.txt`, `climate-e1-invalid.json`, `climate-e1-temp-minus31-2x.png`, `climate-e1-second-invalid-2x.png`, `climate-e2-comparison-custom.png`, `climate-e2-sources-custom.png`, `climate-e3-after-preset-switch-2x.png`
- `climate-e1-focus-trap.json`, `climate-e1-focus-trap-1366-2x.png`, `climate-e1-focus-trap-390-2x.png`
- `climate-network-and-second-invalid.json`
- `worked-checks.json`, `worked-08-panel-2x.png`, `worked-09-focus-ring.png`, `worked-09-collapsed.png`, `worked-e6-november-worst-2x.png`, `worked-e6-march-coldest-2x.png`
- `fold-collapse-e4.json`, `fold-1366x625-fonts-ready.png`, `fold-1366x625-landing-2x.png`, `fold-390x760-landing-2x.png`, `fold-viewports.json`, `climate-11-editor-390-2x.png`, `climate-11-390-top-with-editor-open.png`
- `stranger-and-edges.json`, `stranger-laptop-01..06-*.png`, `stranger-mobile-01..06-*.png`, `edge-zoom200-editor-2x.png`, `edge-slow-network-1p5s.png`
- `solver-check.json`, `solver-check.log`, `vitest.log`, `month-cells-390.json`, `month-strip-390-2x.png`, `dom-outline-after-click.txt`
