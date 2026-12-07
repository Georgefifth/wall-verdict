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
Stage 3 slice is built, deployed and verified: live_url https://stem-for-tomorrow.vercel.app (HTTP 200, probe OK locally and live), precheck OK incl. explore, 85/85 vitest, in-browser Check 7 discrimination confirmed (foam 0 g/m² vs wood-fibre 1513.3 g/m² @60% RH / 763.2 @55% RH vs baseline fRsi 0.749 fail). Evidence: evidence/slice/notes.md, evidence/slice/shots/, evidence/probe/, evidence/ux-benchmark/.
Blocked on provider, not on code: Vultr vision models error ("OpenCode returned an error event.", see evidence/visual-refine/provider-errors.json and evidence/ux-benchmark/provider-errors.json), so visual_refine critique rounds and benchmark_ux review/retest/remember are pending. Builder-side visual review was done from screenshots instead and fixed two real bugs (chart never mounted; label collision). When the provider is healthy: `python3 scripts/visual_refine.py critique --desktop evidence/visual-refine/desktop.png --mobile evidence/visual-refine/mobile.png --model vultr/qwen3.8-flash-next --out evidence/visual-refine/round-01.json`, then `python3 scripts/benchmark_ux.py review evidence/ux-benchmark/baseline-manifest.json --out evidence/ux-benchmark/baseline.json` → polish → retest → remember.
Ready for independent slice evaluation once gate 3 passes: run `python3 scripts/gate.py 3`.
Do NOT edit frozen digest inputs (project/brief.md, project/spec.md, design/direction.md, design/ux-contract.md, contracts/slice.md).
