# Our hands-on trace (Wall Verdict)

URL: http://localhost:5173
Accessed: 2026-12-08. HTTP: 200; access: observed. Viewport: 1366x625, scale 1.

Task: compare 215 mm brick + 60 mm PIR + 12.5 mm plasterboard with wood fibre/lime and an un-insulated baseline at 20 °C / 55% RH, identify wet months and annual drying, copy a sourced report.

Starting difference: ours loads an editable example wall (275 brick + 50 wood-fibre + 12.5 plasterboard) and a monthly London climate labelled example data; no account or setup.

1. Edit layer 1 thickness 275 -> 215 mm.
2. Set layer 2 material to PIR board, thickness 50 -> 60 mm.
3. Edit layer 3 thickness 12.5 mm (unchanged value re-entered).
4. Press "Check this wall, month by month".
5. Verdict, 12-month strip and January profile chart render; page scrolls to the verdict.
6. (Same session, separate run) "Same wall, insulation outside" adds build-up 2 and "Add the un-insulated baseline" adds build-up 3; comparison band shows trapped water, left-at-cycle-end, U and mould result per build-up. "Copy the report" in the sources band copies the full sourced report text.

Action count for the captured flow: 6 (steps 1-5 captured in screenshots; step 6 verified in the same session). Automated elapsed: see console line. Console exceptions: 0.

## Outcome
PIR build-up: "No month gets this wall wet inside" — 0 g/m² trapped, fRsi 0.96. Wood-fibre build-up: Nov-Apr wet, 1513.3 g/m² trapped at 60% RH (763.2 g/m² at the 55% RH task condition, verified in src/lib/representative.test.ts), dries to 0 by cycle end. Un-insulated baseline: fRsi 0.749, fails the mould screen. Report text copies with per-material source URLs and licence notes.
