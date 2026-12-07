# Evaluation: final round 1

- contract: final
- round: 1
- verdict: PASS
- scores: function=4 clarity=4 design=3 originality=3 craft=3 truth=5
- p0: 0
- p1: 0
- stranger_test: PASS
- builder_model: Qwen3.8-Max
- evaluator_model: GLM-5.4

Scores are integers 1-5 using the anchors in `.opencode/skills/browser-verification/references/scoring.md`.
Thresholds: function>=4, clarity>=4, truth>=4, design>=3, originality>=3, craft>=3. PASS only if every threshold is met and p0=p1=0.

Run against the live URL `https://stem-for-tomorrow.vercel.app` (bundle `assets/index-CvSoY4JV.js`) on 2026-12-08, after the Stage 5 preparation commit `e297390`. Evidence is in `evidence/eval/final-r1/`. Scripts are `evaluation/scripts/final-r1-*.mjs`; run them from the project root. Each script closes the browser in a `finally` block.

**Summary.** The whole product works end to end on the live site, at 1366x625 and at 390x760. A cold visitor gets the answer in under one second from one click, can edit the weather, recover from bad input, read the worked equations, compare build-ups and copy a true report. The solver is real: I recomputed the example wall by hand and every figure matches the page to the printed precision. Both round 3 defects are fixed. I found one new rough edge (a raw "NaN" printed in a phone-width source list after a typing mistake), four polish items, and nothing that blocks a first-time user.

## Defects first

No P0 or P1 defect was found.

1. **P2. A raw "NaN" is printed after a typing mistake and "Add a layer" (phone width).**
   Steps at 390x760: open the page, select the first thickness field, type `Test`, press Tab, press "Add a layer". Under the first layer, "Where these numbers come from" prints "λ 0.72 W/m·K · μ 10 · sd NaN m of air". The same happens with the third layer. At 1366x625 the same text is in the page but inside a disclosure that is hidden at that width, so it is not visible there.
   The verdict is correctly withheld and the message "Thickness is in millimetres, for example 50." points at the field, so the user is not misled about the wall. The value shown for moisture blocked by the layer is still a programming error printed as text.
   `explore.mjs` met this at mobile step 68 (text in the third layer's thickness field, then a double-click on "Add a layer") and called it transient because a replay did not repeat it. My direct run showed it at 390x760 both times: with text in the first layer's thickness field and one click on "Add a layer", and with text in the third layer's field and a double-click.
   Expected: the line prints no moisture-blocked value (or "—") while the thickness is invalid.
   Evidence: `evidence/eval/final-r1/nan-row-390x760.png`, `evidence/eval/final-r1/nan-shot.log`, `evidence/eval/final-r1/followup.json` (`nan`), `evidence/eval/final-r1/explore/failure-mobile-step-68.png`, `evidence/eval/final-r1/explore/latest.json`

2. **P3. On the phone, the fixed "Check this wall" bar covers the bottom of the first month row in the result view.**
   At 390x760, after "Check this wall, month by month": the first four month cells run from y 638 to y 711 and the button in the fixed bar starts at y 704, so the bottom edge of that row (7 px) sits under the bar until the user scrolls a little. The month name, the word and the figure in each cell stay readable.
   Evidence: `evidence/eval/final-r1/mobile-result-sticky-pill-2x.png`, `evidence/eval/final-r1/followup.json` (`stickyPill`), `evidence/eval/final-r1/stranger-mobile-02-after-click.png`

3. **P3. In the comparison cards the "Drying" icon is not in line with the other state icons.**
   At 1366x625, press "Compare a second build-up": in each card the drying icon sits at 15 px from the cell's left edge, where the wet and dry icons sit at 23 to 24 px. It looks like a separate mark at the left of the word.
   Evidence: `evidence/eval/final-r1/compare-card-drying-cell-2x.png`, `evidence/eval/final-r1/edges.json` (`compareIcons`), `evidence/eval/final-r1/stranger-laptop-09-compare3.png`

4. **P3. The "at least two layers" message is printed twice on one screen.**
   Remove two layers and press "Check this wall": the red line "A wall needs at least two layers. Add a layer, or load the example wall." appears under the room fields (y 299) and again inside the warning box under the buttons (y 606). Slice round 1 recorded the doubled message as fixed in round 2.
   Evidence: `evidence/eval/final-r1/one-layer-message-1366x625.png`, `evidence/eval/final-r1/followup.json` (`oneLayer`)

5. **P3. A cleared thickness field silently goes back to the previous number.**
   Select the first thickness field, delete the number and press Tab: the field shows `275` again with no message, and "Check this wall" then gives the 275 mm answer. `contracts/slice.md` edge case 1 says a blank field is pointed at with a message and keeps what was typed. The page and the answer agree, so nothing is misleading, but the behaviour differs from the contract line. Pressing Enter in the cleared field also runs the check with the old number. Zero, a space, `401` and `12.5x` are refused when "Check this wall" is pressed: the typed text stays and focus moves to the field. A total over 1000 mm (three layers of 400 mm) is refused with "That is thicker than any real wall we checked against…" and focus stays on the button.
   Evidence: `evidence/eval/final-r1/blank-thickness.json`, `evidence/eval/final-r1/blank-thickness-after-check-1366x625.png`

Carried from earlier rounds and still open in `evaluation/bugs.md`:
- Source links in the three layer rows are cut with an ellipsis on the first screen at 1366x625 ("Wienerberger…", "STEICOinter…", "Rigips Die Le…") and are 16 px high (42 px at 390).
- The three source links on the first screen are 16 px high (42 px at 390). Three source links further down ("Physibel, "Introduction to the Glaser method"", "R1_M10 Research Summary (gov.uk)", "BRE IP 2/05") are 16 px high, and "BRE IP 2/05" stays 16 px high at 390.
- Five controls share the row under the form.
- "fRsi 0.93" in the answer sub-line and the margin in "Pa" ("229 Pa below the condensation threshold") have no plain words beside them.
- The compact comparison card says "Fails limits" where one of two limits fails (not retested this round).

Closed this round: the "example data" tag now measures 13.85:1 (`evidence/eval/final-r1/tag-contrast.json`); the three default material names are complete in the closed picker at 1366x625 (`evidence/eval/final-r1/laptop-fold.png`).

Checked and found correct, for the builder to know:
- **Copy with the clipboard blocked.** With `navigator.clipboard.writeText` and `write` made to fail, "Copy the report" still puts the full report on the clipboard through its second path and says "Copied — this text is safe to paste into an email.", which is true. With the whole clipboard object removed the button still says "Copied"; in that run I did not read the clipboard back, so that one message is not verified. The "text selected" message was not reached and is not tested.
- **Indoor humidity.** 90 % solves (8971.2 g/m²); 91 % and 95 % refuse with "That humidity is above where this screening tool is valid (up to 90 %). A wall in a wet room needs a specialist assessment." and focus moves to the field.
- **Slow network.** With the script held back 5 s, the page reads "Wall Verdict — loading calculation sheet…" at 1.5 s.
- **Reload.** An edit is discarded on reload (215 mm returns to 275 mm), which is what `project/spec.md` requires with no saved walls.
- **Storage and network.** `localStorage` and `sessionStorage` hold 0 keys at both sizes. No request leaves the site's own address at any point. The only request during a solve is a same-origin font file.
- **Zoom.** Setting CSS `zoom: 2` on the body makes the page 2070 px wide. CSS zoom is not the same as browser zoom, and the 390 px layout has no sideways scroll, so this is recorded and not filed.
- **Not tested:** a screen reader; a real person for the stranger test (a scripted walk-through); real browser zoom; the "text selected" copy fallback.

## Sprint-01 round 3 fixes

| Round 3 defect | Result | Evidence |
|---|---|---|
| P3 keyboard users are not taken into the weather editor; no `aria-expanded` | **Fixed.** After "Check this wall", "Edit weather" has `aria-expanded="false"`, then `"true"` after a click or Enter, and focus lands on the January outdoor temperature field, which is on screen (laptop y 290–334, phone y 358–402). The next Tab goes to the January humidity field. Same with Enter on a fresh page. | `evidence/eval/final-r1/stranger.json` (`editWeather`), `evidence/eval/final-r1/stranger-laptop-03-edit-weather.png`, `evidence/eval/final-r1/stranger-mobile-03-edit-weather.png`, `evidence/eval/final-r1/stranger-laptop-keyboard-edit-weather-after-enter.png` |
| P3 README says 134 unit tests | **Fixed.** `README.md` line 45 and the copy on the public `main` branch say "137 unit tests (Vitest)". `npx vitest run` gives 137 tests in 11 files, exit 0. | `evidence/eval/final-r1/vitest.log`, `evidence/eval/final-r1/readme-claims.log` |

## Stranger test

Scripted walk-through with only the URL and the one-sentence pitch. No person took part.

**1366x625**

| Time | What happened |
|---|---|
| 0.2 s | Page loads. Title "Wall Verdict — Will your wall get wet inside?". |
| 1.8 s | Seen: "Will your wall get wet inside?", "See which month an insulated wall starts to condense, where the water forms, and whether it dries out again — checked month by month, free, with nothing to install.", "An example wall is already loaded — nothing to fill in.", the wall drawing, three layer rows and one dark button "Check this wall, month by month" (y 527–571, fully on screen). Understood at 5 s as: checks which month a wall gets damp inside and whether it dries. |
| 1.9 s | Click. The verdict is on screen 82 ms later: "November to March: water forms between the solid brick and the internal wood-fibre board, and it dries out again within the year." |
| 2.4 s | On the first screen: the answer line (1347.8 g/m²), the weather line with "Edit weather", the limitation line ("…no moisture storage, no rain, not a WUFI result."), "What this means for you", the twelve month cells with a word and a figure each, and "Show worked equations". |
| 3.2 s | "Edit weather" opens twelve month rows; focus is in the January field. |
| 5.1 s | January changed to −5 °C: tag changes to "custom climate" in 1 ms, total 2011.1 g/m², no request. |
| 6.9 s | January humidity `abc`: the field is marked invalid and keeps `abc`, the last valid answer (2011.1 g/m², "custom climate") stays. |
| 8.5 s | Corrected to 60 (1992.4 g/m²), then "Back to UK · London (Heathrow)": every figure is identical to the first answer. |
| 9.1 s | Worked equations open: R = d/λ for each layer, R total 1.918, U 0.521, fRsi 0.932, inside surface 19.0 °C in February, with the note that condensation is worst in January. |
| 11.1 s | "Compare a second build-up", then "Add the un-insulated baseline": three columns. |
| 11.8 s | "Copy the report": status "Copied — this text is safe to paste into an email."; the clipboard holds 11,100 characters, the same text as the on-screen report. |

**390x760**

Same steps, same figures. The verdict appears 66 ms after the click. The answer, the weather line, the limitation line and "What this means for you" are on the first screen; the first month row starts at y 638 and "Show worked equations" is one short scroll down. Comparison uses the "Build-up 1 / 2 / 3" control and an "All build-ups side by side" table. No sideways scroll.

**Task in the user's words** (`design/ux-contract.md`: 215 mm solid brick, 60 mm foam board, plasterboard): two thickness fields changed and one material chosen, then one click; the answer came 1.7 s after the page was ready. Answer: "No month gets this wall wet inside, and the inside surface also clears both mould-risk limits." Changing the foam to wood-fibre gives "November to April: water forms between the solid brick and the internal wood-fibre board, and it dries out again within the year." (1539.2 g/m²). "Same wall, insulation outside" gives "No month gets this wall wet inside". So the answer changes between build-ups. Evidence: `evidence/eval/final-r1/representative-A-foam-1366x625.png`, `evidence/eval/final-r1/representative-B-woodfibre-1366x625.png`, `evidence/eval/final-r1/representative-C-outside-1366x625.png`.

Hesitations: none. Wrong clicks: none. Words a stranger may not know: "fRsi" in the answer line and "Pa" in "229 Pa below the condensation threshold".

Result: PASS.

## Contract checks

`contracts/slice.md` and `contracts/sprint-01.md` were both re-walked on the live site.

| Check | Result | Evidence |
|---|---|---|
| Slice 1: example wall drawn to scale, one dark pill above the fold | PASS at both sizes. Laptop: drawing, three layer rows and the pill (y 527–571) are on screen. Phone: headline, purpose, drawing and the pill (y 704–748) are on screen. One filled dark button. | `evidence/eval/final-r1/laptop-fold.png`, `evidence/eval/final-r1/mobile-fold.png`, `evidence/eval/final-r1/stranger.json` |
| Slice 2: verdict within 1 s, no third-party request | PASS. 82 ms and 66 ms. 0 requests to other hosts. | `evidence/eval/final-r1/stranger.json` |
| Slice 3: sentence names months, boundary and drying; month cells carry a word and an icon | PASS. "November to March: water forms between the solid brick and the internal wood-fibre board, and it dries out again within the year." Each cell has Wet, Drying or Dry with an icon. | `evidence/eval/final-r1/stranger-laptop-02-after-click.png` |
| Slice 4 and 5: solver result at the predicted interface, against a published example | PASS by hand. January: interface temperature 8.22 °C, saturation 1088.6 Pa, room-side gradient 836.3 Pa/m, outside-side 131.4 Pa/m, condensed 377.6 g/m². The page prints 377.6 g/m² at the brick / wood-fibre boundary. `glaser.test.ts` (40 tests) passes. | `evidence/eval/final-r1/hand-check.txt`, `evidence/eval/final-r1/vitest.log` |
| Slice 6 and 7: own build-up; second build-up changes the decision | PASS. Foam: no month. Wood-fibre: six months, 1539.2 g/m². | `evidence/eval/final-r1/edges.json` (`representative`), `evidence/eval/final-r1/representative-B-woodfibre-1366x625.png` |
| Slice 8: three build-ups, columns at 1366, segmented control at 390 | PASS. No sideways scroll at either size. | `evidence/eval/final-r1/stranger-laptop-09-compare3.png`, `evidence/eval/final-r1/stranger-mobile-09-compare3.png` |
| Slice 9: climate preset named and tagged; re-solve without a request | PASS. "UK · London (Heathrow)" with "example data". | `evidence/eval/final-r1/stranger-laptop-01-1p5s.png` |
| Slice 10: fourth layer is included | PASS. "Add a layer" adds a fourth row. | `evidence/eval/final-r1/nan-layer1-text-add-layer-1366x625.png` |
| Slice 11: surface-mould check with thresholds and source | PASS. For 215 mm brick plus plasterboard: "fails the surface-factor limit (fRsi 0.749 < 0.75); inside surface passes (16.2 °C ≥ 15 °C)". | `evidence/eval/final-r1/baseline-215-mould-1366x625.png` |
| Slice 12: U-value equals 1 / (Rsi + Σd/λ + Rse) | PASS. 1.918 and 0.521 by hand. | `evidence/eval/final-r1/hand-check.txt` |
| Slice 13: copied report names method, layers, λ, μ, sources, months, threshold source, limitation | PASS. 44 lines, 6 source addresses, "monthly Glaser diffusion calculation (BS EN ISO 13788…)", "not a WUFI result", twelve month rows. | `evidence/eval/final-r1/report-example-wall.txt` |
| Slice 14: limitation line on the first screen of the result | PASS. Laptop y 208–259; phone y 419–521, inside the answer panel. | `evidence/eval/final-r1/stranger.json` (`limitationText`) |
| Slice 15: material, thickness, λ, μ and source on each row | PASS with the carried P3: the source link is cut with an ellipsis. | `evidence/eval/final-r1/laptop-fold.png` |
| Slice 16: value, limit and pass or fail readable without colour | PASS. "Fail", "Pass" and "Clears limits" are printed as words. | `evidence/eval/final-r1/baseline-215-mould-1366x625.png` |
| Slice 17: zero console errors, no overflow at 390, body text 16 px or larger | PASS. 0 console errors, 0 failed requests, 0 % text under 12 px, 0 low-contrast items, no sideways scroll. | `evidence/eval/final-r1/latest.json` |
| Slice edge 1: blank or zero thickness | Zero, 401, `12.5x`, a space and a total over 1000 mm: PASS. Blank: differs (defect 5). | `evidence/eval/final-r1/blank-thickness.json` |
| Slice edge 2: indoor humidity 95 % | PASS. | `evidence/eval/final-r1/rh95-refusal-1366x625.png` |
| Slice edge 4: one layer | PASS on message and way forward; the message is printed twice (defect 4). | `evidence/eval/final-r1/validity-one-layer-1366x625.png` |
| Slice edge 5: a wall that never condenses still gets an answer | PASS. "No month gets this wall wet inside…", with the margin. | `evidence/eval/final-r1/representative-A-foam-1366x625.png` |
| Slice edge 6: keyboard | PASS. Tab follows the visual order (room fields, weather, customise, layer 1…); every stop shows a 3 px solid outline; Enter in a thickness field runs the check. | `evidence/eval/final-r1/edges.json` (`keyboard`) |
| Sprint-01 checks 1 to 3: wet label, picker names, gauge | PASS. The red label sits between "Outside" and "Room" without covering either; all three default names are complete; the gauge is one straight scale from 0 to 6000 g/m². | `evidence/eval/final-r1/stranger-laptop-03-edit-weather.png`, `evidence/eval/final-r1/laptop-fold.png`, `evidence/eval/final-r1/stranger-laptop-10-copied.png` |
| Sprint-01 checks 4 to 7: weather editor, re-solve, reset, copied report | PASS. The custom report starts "Outside: Custom monthly climate (user-entered values).", lists twelve monthly pairs, marks January "edited" and says "The outdoor monthly figures below are user-entered, not published means." | `evidence/eval/final-r1/report-custom-climate-clipboard.txt` |
| Sprint-01 checks 8 and 9: worked equations | PASS. Sub-zero temperatures print as "20 °C − (−5 °C)". | `evidence/eval/final-r1/worked-minus5-custom-1366x625.png`, `evidence/eval/final-r1/readme-claims.json` |
| Sprint-01 check 10 and 11: fold and phone editor | PASS. Month fields are 44 px high with 16 px text. | `evidence/eval/final-r1/stranger-mobile-03-edit-weather.png` |
| Sprint-01 edge 1: invalid month value | PASS. `abc` keeps the last valid answer and the "custom climate" tag. | `evidence/eval/final-r1/stranger-laptop-05-invalid.png` |

## Design review

`laptop-fold.png` and `mobile-fold.png` were opened next to `taste/mine/chatgpt-web.png`, `kiro-site.png` and `kiro-docs.png`, and read against `design/direction.md`.

- **Distinctive:** the warm paper ground with one dark pill; the serif headline and answer sentence; the wall drawing as the largest thing on the first screen; the month strip where each month has a word, an icon and a figure; the red "gets wet here — January" mark on the drawing.
- **Generic:** the drawing, the layer table, the room fields and the warning are each a bordered rounded box of the same weight, so no block leads. This also differs from `design/direction.md`, which asks for bands "separated by whitespace and a single hairline rather than by boxes".
- **Contradicts the direction:** the boxed layout above; the 12 px monospace wordmark and tags, where the data face is meant for numbers only.
- **The three most "AI default" things:** (1) the stack of equal bordered cards, (2) the monospace micro-labels, (3) five controls of three kinds in one row under the form.

Where it looks less finished than the references: the references have one focal point, much more air and no cut text. Here the three source links end in an ellipsis on the first screen, the layer table runs 221 px further right than the name field above it and the box holding the drawing has empty space underneath, the row of five controls has no grouping, and the drawing is a flat hatched rectangle. In the result view the smallest text on the page is the month strip itself (the month name, the word and the figure), set in the monospace face. The primary action is above the fold at both sizes.

Design 3; originality 3 (capped by design; the month strip and the sentence-first answer are the custom decisions); craft 3 (0 text under 12 px, 0 low-contrast items, works at 390, visible focus, 44 px buttons; the 16 px-high source links, the misplaced drying icon and the "NaN" keep it below 4).

## Truth review

- **Solver.** Every number of the example wall was recomputed by hand and matches the page (`hand-check.txt`).
- **Example data.** The weather preset is tagged "example data" on the first screen and in the result; a custom climate is tagged "custom climate" and the report says "user-entered, not published means".
- **Limits.** The page and the report state "not a WUFI result" and "not a building-control approval".
- **Public numbers.** `README.md` says 137 unit tests and `npx vitest run` gives 137. `python3 scripts/audit_claims.py` prints "CLAIMS AUDIT OK".
- **README statements checked in the browser:** "20 °C − (−5 °C)" in the worked panel; "Custom monthly climate" with twelve pairs and the edited month marked; "Back to <preset>" resets in one click.
- **Disclosure.** `LICENSE` (MIT) is on the public `main` branch, which is a public repository. `README.md` has an "Acknowledgments" section that names the AI coding agents and the Qoder CLI, the datasheet sources, the climate source, the threshold source and the worked-method reference.
- **No fake figures.** No simulated numbers, status lines or scores. 0 console errors and 0 failed requests in every run.
- **The one "NaN"** (defect 1) is an error printed as text in a source list, not a claim.

Truth 5.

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
| Words above the fold | 289 | 155 | 87 |

The probe's warnings: 41 % to 54 % of text is under 14 px; three distinct strings are flagged as jargon (a threshold heading, a gov.uk link name, one source address, which the phone run lists twice); and a wall of text above the fold on the desktop size. `explore.mjs` ran 80 steps per size: desktop had no violation; mobile stopped at step 68 on the "NaN" text (defect 1).

## Score against the hackathon rubric

Written as the judge who has 20 minutes for 40 projects (`project/rubric.md`).

| Criterion | Weight | Score | Reason |
|---|---|---|---|
| Innovation & Creativity | 25 % | 4 / 5 | The method is a published standard, not a new one, and the page says so. The new part is the package: a monthly answer as one sentence, twelve months with words and figures, the wet mark on the wall drawing, and the full arithmetic shown, with no account and no install. Free tools named in `project/pitch.md` stop at one winter month. |
| Technical Implementation | 25 % | 4.5 / 5 | A series heat-resistance and monthly Glaser solver written for this project, with the saturation-line construction and month-by-month drying. Recomputed by hand to the printed digit. 137 tests pass, including a published worked example. The limits are printed beside the answer. |
| Real-World Impact | 20 % | 3.5 / 5 | Damp inside an insulated solid wall is a real and costly problem, and the tool gives an answer a person can email to a builder tonight. The reach is narrower: two example climates, both British, and no evidence yet that a homeowner or builder has used it. |
| Functionality & Execution | 20 % | 4 / 5 | Works first time in under a second on laptop and phone, with bad input, blocked clipboard and slow network handled. One rough edge remains on the phone (the "NaN"). |
| Presentation & Documentation | 10 % | 4 / 5 | The README is short, plain and complete, with the AI and data-source disclosure. The first screen is busier than it needs to be and two symbols lack plain words. |

Weighted: 0.25×4 + 0.25×4.5 + 0.20×3.5 + 0.20×4 + 0.10×4 = **4.03 / 5 (81 %)**. The demo video (Stage 6) is not part of this evaluation.

## Top 3 weaknesses a judge will notice first

1. **A programming error can appear on the phone.** Type a word in a thickness field and press "Add a layer" at 390 px, and the source list prints "sd NaN m of air" (Functionality & Execution).
2. **Two symbols stand alone in the answer.** "fRsi 0.93" and "229 Pa below the condensation threshold" are read before the plain explanations further down, and the three source links on the first screen are cut with an ellipsis (Presentation & Documentation, and clarity for a beginner-friendly event).
3. **The reach of the useful result is thin.** Only London and Edinburgh are offered as example weather, a user elsewhere must type twelve months by hand, and nothing shows a homeowner or builder having used the tool (Real-World Impact).

## What to fix first

1. Print no value for moisture blocked when the thickness is invalid (defect 1).
2. Put plain words beside "fRsi" and "Pa" in the answer line, and give the three source links room to print in full.
3. Add bottom space above the fixed phone bar and line up the drying icon in the comparison cards.

## Evidence

All paths are under `evidence/eval/final-r1/` and all files exist on disk.

- `evidence/eval/final-r1/latest.json`
- `evidence/eval/final-r1/laptop-fold.png`
- `evidence/eval/final-r1/mobile-fold.png`
- `evidence/eval/final-r1/desktop-fold.png`
- `evidence/eval/final-r1/explore/latest.json`
- `evidence/eval/final-r1/explore/failure-mobile-step-68.png`
- `evidence/eval/final-r1/stranger.json`
- `evidence/eval/final-r1/stranger-laptop-02-after-click.png`
- `evidence/eval/final-r1/stranger-laptop-03-edit-weather.png`
- `evidence/eval/final-r1/stranger-laptop-keyboard-edit-weather-after-enter.png`
- `evidence/eval/final-r1/stranger-laptop-09-compare3.png`
- `evidence/eval/final-r1/stranger-mobile-02-after-click.png`
- `evidence/eval/final-r1/stranger-mobile-03-edit-weather.png`
- `evidence/eval/final-r1/stranger-mobile-09-compare3.png`
- `evidence/eval/final-r1/nan-row-390x760.png`
- `evidence/eval/final-r1/nan-shot.log`
- `evidence/eval/final-r1/mobile-result-sticky-pill-2x.png`
- `evidence/eval/final-r1/compare-card-drying-cell-2x.png`
- `evidence/eval/final-r1/one-layer-message-1366x625.png`
- `evidence/eval/final-r1/blank-thickness.json`
- `evidence/eval/final-r1/followup.json`
- `evidence/eval/final-r1/edges.json`
- `evidence/eval/final-r1/hand-check.txt`
- `evidence/eval/final-r1/vitest.log`
- `evidence/eval/final-r1/report-example-wall.txt`
- `evidence/eval/final-r1/report-custom-climate-clipboard.txt`
- `evidence/eval/final-r1/readme-claims.json`
- `evidence/eval/final-r1/tag-contrast.json`
