Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/spec.md`, `project/brief.md`, `project/claims.md`, and `pipeline/stages/04-build.md`.

Execute **Stage 4 (Build-Out & Public GitHub Repo)**:
Remember: every sprint contract (`sprint-01`, and `sprint-02` only if truly high-value) must be reviewed by the independent evaluator BEFORE building (`contract sprint-NN`) and AFTER building + deploying (`sprint-NN`), and you must NEVER edit `evaluation/` or tick contract boxes yourself before the evaluator's PASS report!

1. If starting a new sprint (`sprint-01`), write `contracts/sprint-01.md` from `pipeline/templates/contract.md` (picking the highest-value capability from `project/spec.md` that boosts STEM Technical Implementation / Innovation / Impact and shows clearly in the demo video). Stop and note in `STATE.md` Handoff that `contract sprint-01` needs independent review (unless already reviewed/approved).
2. When building an approved sprint contract:
   - Implement cleanly matching `design/direction.md`, `design/tokens.css`, and `design/ux-contract.md`.
   - Add unit tests for all new logic.
   - Run `python3 scripts/precheck.py --root . --url http://localhost:5173 --explore`.
   - Deploy updated build to Vercel (`NO_UPDATE_NOTIFIER=1 vercel --prod --yes </dev/null`) and run `node scripts/browser/probe.mjs <live_url> --out evidence/probe`.
   - Stop and ask supervisor for independent `sprint-NN` evaluation (do not self-certify).
3. Update `project/claims.md` with ONLY measured, verifiable claims/numbers from tests or benchmarks, update `README.md` (what it is, live URL, 10s instant demo path, 3-command local run, what is real vs example data, MIT license, AI/open-source acknowledgments), and run `python3 scripts/audit_claims.py`.
4. Ensure zero secrets exist anywhere in the repo, create/push the public GitHub repo under `Georgefifth` (`gh repo create Georgefifth/<slug> --public --source=. --push` or push clean `main` branch), set `repo_url` in `project/config.json`, verify `repo_url` and `live_url` return HTTP 200, and run `python3 scripts/gate.py 4`.
5. Update `STATE.md` (`stage: 5` once `gate.py 4` exits `0`) and Handoff.
