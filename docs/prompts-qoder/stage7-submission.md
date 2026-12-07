Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, `project/rubric.md`, `project/claims.md`, `project/config.json`, and `pipeline/stages/07-submission.md`.
Load skills by reading:
- `.opencode/skills/submission-pack/SKILL.md`
- `.opencode/skills/truthful-copy/SKILL.md`

Execute **Stage 7 (Submission Package)**:
1. Write `submission/fields.md` from `pipeline/templates/fields.md` mirroring STEM For Tomorrow's Devpost fields:
   - Project Title, Elevator Pitch (<= 200 chars), About the project (Problem, Proposed Solution, Technical Implementation, Challenges, Accomplishments, What we learned, What's next, **Acknowledgments explicitly disclosing Qoder CLI / AI tools, open-source libraries, and public datasets/photos**), Built with (exact repo tech only), Try it out (public `live_url` and public `repo_url`), Video (`TODO(human): Upload submission/assets/demo.mp4 to YouTube and paste URL`), Image gallery (4–6 real screenshots + generated 3:2 `submission/assets/thumbnail.png`; **every caption MUST be <= 140 characters**).
2. Ensure `submission/assets/` contains `demo.mp4`, `thumbnail.png` (3:2), and 4–6 clean real product/verification screenshots.
3. Write `submission/checklist.md` from `pipeline/templates/checklist.md` (chosen track, Dec 18 2026 11:59 PM PST deadline, submit 24h early recommendation, exact human upload & submit steps).
4. Ensure public GitHub repo (`repo_url`) is pushed and clean (`LICENSE` at root, `README.md` accurate, zero secrets), and `live_url` returns HTTP 200.
5. Run `python3 scripts/audit_claims.py` (exit 0) and `python3 scripts/gate.py 7` (must exit `10` with ONLY human submit / `TODO(human)` YouTube upload remaining).
6. Leave `human_submitted: no` in `STATE.md`. Update `STATE.md` Handoff and stop cleanly.
