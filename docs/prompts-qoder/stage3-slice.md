Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/brief.md`, `project/spec.md`, `design/direction.md`, `design/tokens.css`, `design/ux-contract.md`, `contracts/slice.md`, and `pipeline/stages/03-slice.md`.

Execute **Stage 3 (Vertical Slice — Single-Candidate Qoder Build + Hard Checks + Deploy)**:
First run `python3 scripts/gate.py 2` to confirm Stage 2 is green.
Note: `project/config.json` has `slice_candidates: 1` (do NOT run the 2-candidate OpenCode split).

1. Add MIT `LICENSE` at repo root and scaffold the Vite + React + TypeScript + Vitest + `lucide-react` app in `.`. Make sure `.gitignore` excludes `node_modules/` and `dist/`.
2. Implement strictly what `contracts/slice.md` specifies:
   - Real, scientifically accurate, deterministic core logic in TypeScript with comprehensive unit tests (`vitest`).
   - Wire all styling directly to `design/tokens.css` CSS variables (`var(--...)`). Follow `taste/mine/mine.md` strictly: primary action above the fold on 1366x625 and 390x760, crisp typography, >= 44px tap targets, no hand-drawn SVG illustrations as main imagery, no about/architecture/camera tabs inside the app, no fake telemetry or status lines.
   - Instant <10s demo preset (explicitly labeled as an example preset) AND real custom user input/editing/calculation flow.
3. Run hard verification locally:
   - `python3 scripts/precheck.py --root . --url http://localhost:5173 --explore` (fix all type/lint/build/test/explore issues until exit 0).
   - Start dev/preview server, run `node scripts/browser/probe.mjs http://localhost:5173 --out evidence/probe`.
   - Run up to 3 visual refinement rounds (cap at 3 max!):
     `python3 scripts/visual_refine.py critique --root . --desktop evidence/probe/desktop-fold.png --mobile evidence/probe/mobile-fold.png --model vultr/qwen3.8-flash-next --out evidence/visual-refine/round-01.json`
     If Vultr returns 401/402/403/429, STOP calling Vultr immediately, log the error to `evidence/visual-refine/provider-errors.json`, and fix any visual issues directly using `probe.mjs` screenshots and `taste/mine/mine.md`.
4. Run the representative product-use case from `project/spec.md` locally outside the bundled preset and record observed results.
5. Competitor UX Benchmark (`pipeline/variants/competitor-ux-benchmark.md`):
   - If `review_profile` is `"vultr"`, capture baseline traces/PNGs for our local slice and the closest accessible public competitor, run `python3 scripts/benchmark_ux.py review evidence/ux-benchmark/baseline-manifest.json --model vultr/qwen3.8-flash-next --out evidence/ux-benchmark/baseline.json`, apply focused UX improvements, re-capture, run `retest.json` with the same model, and run `python3 scripts/benchmark_ux.py remember ...`.
   - If Vultr returns 401/402/403/429 on `benchmark_ux.py`, log `evidence/ux-benchmark/provider-errors.json`, do NOT loop-retry, and report cleanly in `STATE.md` Handoff.
6. Deploy to Vercel (free tier, pre-authorized):
   `NO_UPDATE_NOTIFIER=1 vercel --prod --yes </dev/null`
   Update `live_url` in `project/config.json` with the `https://` URL, verify HTTP 200, and run `node scripts/browser/probe.mjs <live_url> --out evidence/probe`.
7. Write `evidence/slice/notes.md` (5 screenshots desktop+mobile, what is real, what is example data, what you would change, 3 honest weaknesses).
8. Update `STATE.md` Handoff stating that the live slice is deployed at `<live_url>` and ready for independent `slice` evaluation. Stop cleanly so the supervisor launches the independent evaluator!
