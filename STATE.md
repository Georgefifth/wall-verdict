# State

- hackathon: stem-for-tomorrow
- url: https://stem-for-tomorrow.devpost.com/
- stage: 1
- status: in_progress
- human_confirmed_eligible: yes
- human_approved_idea: no
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07T13:40:41Z

## Handoff

**Done (Stage 0 — Intake, gate 0 exit 0).** Devpost pages fetched with `python3 scripts/devpost_intake.py "https://stem-for-tomorrow.devpost.com/"` into `project/devpost/` (overview 9196 chars, rules 4148, resources/updates are Devpost navigation only — no rule-changing announcements). `project/rubric.md` written from `pipeline/templates/rubric.md` with all 11 sections filled. `project/config.json` verified against the rules (no edits were needed — it already held the correct values).

**Hard facts the later stages must respect:**

- Deadline `2026-12-18T23:59:00-08:00` (Devpost header says "Dec 19, 2026 @ 12:00am PST" — same instant). **11 days left as of 2026-12-07.** Feature freeze 2026-12-15, video day 2026-12-16, human submits 2026-12-17.
- Weights: Innovation 25 / Technical Implementation 25 / Real-World Impact 20 / Functionality & Execution 20 / Presentation & Documentation 10. 50% of the score is originality + "scientific accuracy, engineering methodology" — the idea must contain real computation, not just an LLM wrapper.
- Video is **2–5 minutes = 120s–300s minimum AND maximum**; `video_max_seconds: 300` only encodes the top. Stage 6 must also enforce ≥120s.
- Seven mandatory submission artifacts (Title, Description, Technical Implementation, Demonstration, Source Code, Demo Video, Acknowledgments). Acknowledgments must disclose AI tools, pre-existing code, APIs — the disqualifier clause is "misrepresent the work completed by participants".
- No sponsor technology is required (`sponsor_tech: []`); "Participants may use any programming language, framework, software, or appropriately licensed development tool".
- Eligibility constraints for the human: students only, teams of ≤4, one team and one project per person, above age of majority, no company/professional entries. Pre-confirmed eligible.
- Tracks are not prize-gated; four $0-cash special awards (Engineering Innovation, Excellence in Science & Mathematics, Technology & AI Innovation, Social Impact) plus the .XYZ domain giveaway (350 winners, redeem by 2027-01-31) ride on the same submission.

**Next: Stage 1 (project/brief.md and idea selection).** Read `pipeline/stages/01-*.md` only.

1. Confirm `taste/mine/mine.md` has ≥3 references; ask the human for three if not.
2. `idea_selection` is `evidence-first` and `slice_candidates` is `1` in `project/config.json`. The `customer-demand` and `idea-cross-check` skills apply — demand evidence must be traceable before an idea is proposed.
3. Do not read stage 2+ files yet. Do not evaluate our own ideas: per `docs/prompts-qoder/common-rules.md` rule 5, there is no `/hack-review` in Qoder — prepare the inputs, update this Handoff, and stop so the supervising agent runs the independent evaluator in a fresh session on a different model family.
4. `AGENTS.md` rule 7 / common-rules 8: the chosen idea must be cuttable — if it cannot pass its contract in three rounds it is removed everywhere, so prefer an idea whose core is provable in a browser in ten seconds.

**Half-finished:** nothing. `human_approved_idea: no` — the human picks the topic before Stage 2.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 0 → 1: rubric written with all 11 sections, config verified; `python3 scripts/gate.py 0` exit 0.
