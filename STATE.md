# State

- hackathon: stem-for-tomorrow
- url: https://stem-for-tomorrow.devpost.com/
- stage: 3
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07T15:39:00Z

## Handoff
Stage 3 slice: app is built and green locally — precheck OK (incl. explore mobile overflow), probe OK (7 non-blocking warnings), 85/85 vitest, tsc+build clean, discrimination numbers verified (foam 0 g/m² vs wood-fibre 763.2 g/m² vs baseline fRsi 0.749 fail). Dev server on :5173.
Remaining before slice evaluation, in order (all commands from repo root):
1. Fix Playwright visibility retries in scripts/browser/representative.mjs (add scrollIntoViewIfNeeded before mobile-pass clicks) and re-run: `node scripts/browser/representative.mjs http://localhost:5173` — completes evidence/slice/shots/ (mobile) + evidence/visual-refine/{desktop,mobile}.png and the in-browser Check 7 confirmation.
2. visual_refine critique rounds 01–03 with `--model vultr/qwen3.8-flash-next` (circuit-break on 401/402/403/429 → evidence/review/*/provider-errors.json).
3. Benchmark chain: write evidence/ux-benchmark/baseline-manifest.json (keys: builder_model, task, viewport, products[]), `python3 scripts/benchmark_ux.py review <manifest> --out evidence/ux-benchmark/baseline.json`, polish, recapture, retest.json, `python3 scripts/benchmark_ux.py remember`.
4. Deploy: `NO_UPDATE_NOTIFIER=1 vercel --prod --yes </dev/null` (first attempt ended ambiguously; confirm the production https URL), set project/config.json live_url, verify HTTP 200, probe live URL.
5. Then run `python3 scripts/gate.py 3`.
Details: evidence/slice/notes.md. Do NOT edit frozen digest inputs (brief/spec/direction/ux-contract/contracts/slice.md).
