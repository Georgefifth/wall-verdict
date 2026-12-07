# Stage 3 slice — status notes (session ended at turn budget)

## Verified real (green)
- `python3 scripts/precheck.py --root . --url http://localhost:5173 --explore` → PRECHECK OK (code_lint 4 warn, ui_lint, tsc, build, vitest 85/85, explore incl. mobile_no_horizontal_overflow after sources-band wrapping fix: `minmax(0,1fr)` grid tracks + `table-layout: fixed` + `overflow-wrap: anywhere`).
- `node scripts/browser/probe.mjs http://localhost:5173 --out evidence/probe` → PROBE OK, 7 warnings (small-text mobile 54% <14px — chart ticks/labels; jargon-ui flags printed source URLs, intentional per truth rule; 3 unnamed controls). Details: evidence/probe/latest.json.
- Physics discrimination verified numerically in `npx vitest run src/lib/representative.test.ts`: foam (215 brick + 60 PIR + 12.5 plasterboard) 0 g/m² condensed, U 0.308, fRsi 0.960; wood-fibre (215 + 60 + 12.5 lime) 763.2 g/m², 5 wet months, dries to 0 retained; un-insulated baseline fRsi 0.749 → fails mould screen. Check 7 satisfied (zero-versus-positive and ≥50 g/m²).
- Built-in example wall (275 brick + 50 wood-fibre + 12.5 plasterboard, London example data) condenses Nov–Mar, worst January, interface brick/wood-fibre — as contract check 4 requires; "insulation outside" variant clears.
- Screenshots: see evidence/slice/shots/ (desktop passes captured; mobile pass incomplete — see below).

## Not finished (next session)
1. **In-browser representative check**: `node scripts/browser/representative.mjs http://localhost:5173` (run from repo root) still fails on a Playwright visibility timeout during the mobile pass (a click retried on a hidden element — likely `.month-strip button` or `.verdict-actions .pill-outline` after viewport resize; add `scrollIntoViewIfNeeded()` before each click). This is a test-script bug, not a known app bug. Numerical discrimination is already proven by the vitest test above.
2. **visual_refine rounds**: none completed — critique blocked on missing `evidence/visual-refine/mobile.png` (script crashed before mobile capture). Re-run representative.mjs first, then: `python3 scripts/visual_refine.py critique --desktop evidence/visual-refine/desktop.png --mobile evidence/visual-refine/mobile.png --model vultr/qwen3.8-flash-next --out evidence/visual-refine/round-01.json`. Circuit-break on 401/402/403/429.
3. **Competitor UX benchmark chain**: not started. Manifest format (from scripts/benchmark_ux.py): JSON with `builder_model`, `task`, `viewport`, `products[]`. Existing competitor captures in evidence/ux-benchmark/ (competitor-first.png, competitor-outcome.png, competitor-wood.png, competitor-trace.md). Then review → polish → retest → `benchmark_ux.py remember`.
4. **Deploy**: `vercel --prod --yes` output ended ambiguously ("Promote to production" suggestion JSON); production URL NOT confirmed and `project/config.json` `live_url` NOT set. Next: run `NO_UPDATE_NOTIFIER=1 vercel --prod --yes </dev/null` again, capture the `https://…vercel.app` URL, set live_url, `curl -sI` expect 200, `node scripts/browser/probe.mjs <live_url> --out evidence/probe`.
5. evaluation/fixtures.md + fixture-results.md (edge case 7) — spec flagged as Stage 3/4 boundary work; not written.

## Example data
London/Edinburgh monthly climates are labelled "example data" in the UI (BRE IP 2/05 derived). All material λ/μ values carry printed source URLs and licence notes in the Sources band.
