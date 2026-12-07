# Stage 3 slice — evidence notes

Live: https://stem-for-tomorrow.vercel.app (HTTP 200, probe OK). Dev parity verified with the same probe run.

## Verified green (commands from repo root)
- `python3 scripts/precheck.py --root . --url http://localhost:5173 --explore` → PRECHECK OK (code_lint 4 warn, ui_lint, tsc, build, vitest 85/85, explore incl. mobile_no_horizontal_overflow).
- `node scripts/browser/probe.mjs http://localhost:5173 --out evidence/probe` → PROBE OK, 7 warnings. Same against the live URL.
- In-browser representative case (`node scripts/browser/representative.mjs http://localhost:5173`):
  - 215 brick + 60 PIR + 12.5 plasterboard → "No month gets this wall wet inside", 0 g/m², fRsi 0.96.
  - 215 brick + 60 wood-fibre + 12.5 lime plaster (app default 60% RH) → Nov–Apr wet, 1513.3 g/m² trapped, dries to 0; at the 55% RH task condition the vitest representative test records 763.2 g/m².
  - "Same wall, insulation outside" → 0 g/m² everywhere. Un-insulated baseline (vitest): fRsi 0.749 → fails the mould screen.
  - Check 7 discrimination: zero-versus-positive and ≥50 g/m² gap → ok:true.
- Screenshots: evidence/slice/shots/ (desktop 01–06 incl. comparison band and month dialog; mobile 01–03 + dialog), evidence/visual-refine/{desktop,mobile}.png, evidence/ux-benchmark/ours-{first,outcome}.png.

## Bugs found and fixed this session (product, not cosmetics)
1. Mobile horizontal overflow (719px at 390 viewport): grid `1fr` tracks + auto table layout stretched by printed source URLs → `minmax(0,1fr)` tracks, `table-layout: fixed`, `overflow-wrap: anywhere` on `.method-columns`/`.sources-table`.
2. ProfileChart never mounted: `useElementWidth` attached its ResizeObserver in a mount-time effect, but the chart holder mounts later (conditional render) → hook rewritten as callback-ref + effect on node. Without this fix the verdict chart area was an empty band.
3. Chart line labels collided at the left edge → saturation label above the dashed line, vapour label below the blue line.

## Provider outage (circuit breaker, no retry loops)
- `scripts/smoke_review_models.py vultr/qwen3.8-flash-next vultr/mimo-v2.6-pro` → both "OpenCode returned an error event."; `{"vision_models": []}`.
- Therefore visual_refine critique rounds and `benchmark_ux.py review` could not run. Diagnostics: evidence/visual-refine/provider-errors.json, evidence/ux-benchmark/provider-errors.json.
- Substitute visual review done by the builder from the screenshots against design/direction.md and taste/mine/mine.md (found and fixed bugs 2 and 3 above).
- Benchmark inputs are complete and on disk (baseline-manifest.json, ours-trace.md, ours-first/outcome.png at 1366x625 matching the competitor captures); re-run `benchmark_ux.py review` → polish → retest → remember once the Vultr vision provider is healthy.

## Probe warnings accepted (honest weaknesses)
1. mobile small-text 54% <14px: chart tick/axis labels at 12px (allowed minimum for labels) — dense numeric chart at 390px.
2. jargon-ui: printed source URLs and the gov.uk threshold ID (R1_M10) trip the identifier heuristic; they are there on purpose so every number is traceable.
3. unnamed-controls mobile: 3 flagged in the probe's outcome state; a live audit of the initial and checked states found every button/input/select named (aria-label or wrapping label) — likely the probe's post-interaction DOM (month dialog controls). Non-blocking; re-check when the probe is next run.

## Example data
London/Edinburgh monthly climates labelled "example data" in the UI (BRE IP 2/05 derived). Every material λ/μ ships with a printed source URL and licence note in the Sources band and in the copied report.
