Read `docs/prompts-qoder/common-rules.md`, `STATE.md`, and `pipeline/stages/00-intake.md`.

Execute **Stage 0: Intake** for `https://stem-for-tomorrow.devpost.com/`:
1. Run `python3 scripts/devpost_intake.py "https://stem-for-tomorrow.devpost.com/"`.
2. Read `project/devpost/overview.txt`, `project/devpost/rules.txt`, `resources.txt`, and `updates.txt` completely.
3. Write `project/rubric.md` from `pipeline/templates/rubric.md` filling ALL 11 sections (`Hackathon`, `Deadline`, `Eligibility`, `Tracks`, `Judging criteria`, `Required artifacts`, `Sponsor requirements`, `Video requirements`, `Disqualifiers`, `Bonus`, `Chosen track`).
   - Capture exact judging weights: Innovation & Creativity (25%), Technical Implementation (25%), Real-World Impact (20%), Functionality & Execution (20%), Presentation & Documentation (10%).
   - Capture exact video requirement: 2–5 minutes (`120s–300s`).
   - Capture exact AI/external tool disclosure rule under Acknowledgments and Disqualifiers.
   - Compute days left from today (`2026-12-07`), feature-freeze date (`2026-12-15`), and video date (`2026-12-16`).
   - Search public STEM hackathon winners / past Student STEM Devpost projects to write 5 concrete lines in `Chosen track` about what strong STEM winners have in common (scientific rigor, real computation/modeling, clear 10s user value, honest proof).
4. Update `project/config.json`:
   - `deadline_iso`: `"2026-12-18T23:59:00-08:00"`
   - `video_max_seconds`: `300`
   - `required_paths`: `["LICENSE"]`
   - `sponsor_tech`: `[]`
   - Keep `"slice_candidates": 1`, `"review_profile": "vultr"`, `"idea_selection": "evidence-first"`.
5. Keep `human_confirmed_eligible: yes` in `STATE.md` (already pre-confirmed by owner).
6. Run `python3 scripts/gate.py 0`. Fix any failures until `gate.py 0` exits `0`.
7. Update `STATE.md`: set `stage: 1`, update `updated:` timestamp, add a concise log line, and update `## Handoff`.
