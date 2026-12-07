# Project memory

Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-07 Intake done from the live Devpost pages; `project/rubric.md` is the authority for requirements. Deadline is `2026-12-18T23:59:00-08:00`. The page header says "Dec 19, 2026 @ 12:00am PST" and the prose says "December 18, 2026, at 11:59 PM PST" — same instant, so nobody needs to reconcile them again.
- 2026-12-07 No sponsor technology is mandated ("any programming language, framework, software, or appropriately licensed development tool"), so `sponsor_tech: []` and no sponsor SDK will be added for its own sake.
- 2026-12-07 Track is not prize-gated. Target Mathematics & Physics or Computer Science & AI so the 25% Technical Implementation score is answered by real computation; final track is confirmed with the idea at Stage 1/2.

## Gotchas
- The video rule is a **range**, not a cap: "A 2–5 minute video". `config.video_max_seconds: 300` only encodes the ceiling; Stage 6 must also reject anything under 120s.
- `project/devpost/resources.txt` and `updates.txt` are empty of content (Devpost navigation only). Re-check `updates.txt` before submitting — a rule change would land there.
- Acknowledgments is a required field *and* the disqualifier hook: "misrepresent the work completed by participants". AI coding agents used in the build must be named there.
- Eligibility: students only, teams ≤4, one project per person. Devpost deadline field is authoritative over the prose date.

## Commands that work
- `python3 scripts/devpost_intake.py "https://stem-for-tomorrow.devpost.com/"` → writes `project/devpost/{overview,rules,resources,updates}.txt`.
- `python3 scripts/gate.py 0` → exit 0 on 2026-12-07.
