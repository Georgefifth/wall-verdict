# State

- hackathon: stem-for-tomorrow
- url: https://stem-for-tomorrow.devpost.com/
- stage: 4
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: yes
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-08T02:25:00Z

## Handoff
Stage 3 slice Round-1 defects (evaluation/slice-round-1.md + evaluation/bugs.md) ALL fixed, redeployed and re-verified; ready for independent `slice` Round 2 evaluation (`/hack-review slice`). Live: https://stem-for-tomorrow.vercel.app (HTTP 200, probe re-run OK — 7 warnings: small-text/jargon-ui/wall-of-text only, zero unlabeled links, zero fail checks). bugs.md checkboxes left UNticked on purpose (evaluator ticks after Round 2).
Round-1 fixes 2026-12-08: (P1-1) truthful linear gauges — new src/lib/gauge.ts (zeroLimitScale tick at 20 %, dryingScale with 100 g/m² floor so trace moisture can't push the tick past a passing pill, frsiScale [0.50,1.00] tick 50 %, tsiScale [10,22] tick 41.7 %) + unit tests src/lib/gauge.test.ts; (P1-2) fRsi/Tsi checked and worded independently, frsiText 3-decimals near/below 0.75 — exact wordings tested in src/lib/uiVerdict.test.ts; (P1-3) contract edge case 7: evaluation/fixtures.md frozen first (6 cases, 4 independent published sources, adaptations labelled; Case 4 carries a disclosed dated correction), deterministic runs in evidence/slice/fixture-runs.json, live runs in evidence/slice/fixture-live.json, honest results table in evaluation/fixture-results.md — Case 2 live U deviates (0.498 vs 0.5597) because the picker can't enter published λ 0.04, recorded as NOT met, not reworded; (P2) baseline-appropriate advice, concise picker labels ("Solid brick — Wienerberger" etc., no clipping at 1366px, verified live), Change-these-layers focuses .layer-select, Compare-a-second-build-up clones + focuses editor, ≥16px body/check text, ≥12px labels (zero 9px), aria-labeled mobile source links, Check-1/Check-2 clearing subtitle, single dark primary pill + .pill-quiet secondaries, static .app-boot shell in index.html; (P3) "Pa below the condensation threshold" wording, Example→Custom auto-rename (verified live), chart caption updates immediately on dry-month click (verified live: "Showing August…"), dimension labels never touch (SectionDrawing clamps), 1-layer note dedupe.
Verified after the fixes: `npx tsc --noEmit` clean, `npx vitest run` 102/102 (9 files), `npm run build` OK, `python3 scripts/precheck.py --root . --url http://localhost:5173 --explore` PRECHECK OK, Vercel prod deploy (live 200 + boot shell confirmed in live HTML), probe OK, evidence/ux-benchmark/ours-first.png + ours-outcome.png refreshed (1366x625, actions 6, ~2.0 s).
Earlier polish (kept): compacted above-fold layout at 1366x625, two-tier dimension labels, 1:1 LayerTable header alignment, SourcesPanel source column widened, edge-aware gauge flag anchors.
Truthful metadata: evidence/ux-benchmark/baseline-manifest.json `builder_model` = "qoder/qwen3.8-max"; project/config.json `review_profile` = "" because Vultr vision errored (provider-errors.json + traces kept for independent Qoder evaluation); gate 3 skips Vultr-dependent checks by design while it is empty.
When the Vultr provider is healthy again: `python3 scripts/visual_refine.py critique ...` and `python3 scripts/benchmark_ux.py review ...` → polish → retest → remember, then restore `review_profile: "vultr"`.
Do NOT edit frozen digest inputs (project/brief.md, project/spec.md, design/direction.md, design/ux-contract.md, contracts/slice.md) or evaluation/fixtures.md expectations. Builder stops here without self-evaluating.
