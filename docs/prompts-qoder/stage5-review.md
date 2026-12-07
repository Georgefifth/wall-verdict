Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/config.json`, `project/rubric.md`, and `pipeline/stages/05-review.md`.

Execute **Stage 5 (Independent Review & Hardening)**:
1. Check if port 5173 has any orphan `/tmp/.../vite` process; kill only `/tmp` vite if needed, then run `bash scripts/fresh_clone_test.sh` against the committed `HEAD` (ensure `evidence/fresh-clone.json` shows `status: "ok"` and matches `git rev-parse HEAD`).
2. Run a 10-point pre-mortem (cold start, edge inputs, mobile 390px overflow, refresh/back, offline/CORS, keyboard navigation, zero-login clarity, etc.) and fix anything broken.
3. If `processes_user_input` is `true` in `project/config.json`:
   - Write `evaluation/fixtures.md` from `pipeline/templates/fixtures.md` BEFORE running fixtures (>= 5 real inputs citing public URLs, including edge and negative cases).
   - Run every fixture case against the real code/app and record exact results (pass or fail, never soften) in `evaluation/fixture-results.md`.
4. Rehearse `project/pitch.md` against the live product and save fallback fixtures in `evidence/rehearsal/`.
5. Run `python3 scripts/audit_claims.py`, `python3 scripts/code_lint.py --root .`, and `python3 scripts/ui_lint.py`.
6. Stop cleanly and note in `STATE.md` Handoff when ready for the independent `final` evaluation (on a different model family), OR after fixing defects found in `final-round-1.md`, redeploy Vercel, push GitHub, re-run `bash scripts/fresh_clone_test.sh`, and verify `python3 scripts/gate.py 5` exits `0`.
