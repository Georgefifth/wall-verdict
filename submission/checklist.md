# Submission checklist (for the human) — STEM for Tomorrow 2026

Open the Devpost submission form (https://stem-for-tomorrow.devpost.com/) and go top to bottom.
Every value is already written in `submission/fields.md`.

**Deadline: 2026-12-18 23:59 PST (= 2026-12-19 07:59 UTC).** Aim to submit 24 hours early, by **2026-12-17**.
Late or incomplete submissions may be disqualified, so fill all seven required artifacts.

## Verified by the builder (do not redo)
- [x] Eligibility confirmed by the human (student, age of majority, not a company, outside excluded territories) — `STATE.md` `human_confirmed_eligible: yes`
- [x] Project name ("Wall Verdict") and elevator pitch (<= 200 characters) written in `submission/fields.md`
- [x] About text written (Inspiration, What it does, How we built it, Challenges, Accomplishments, What we learned, What's next) with the mandatory Acknowledgments disclosure (Qoder CLI + AI models, open-source packages, public datasets, CC BY-SA photo)
- [x] Built-with tags match the repo exactly: TypeScript, React, Vite, Vitest, SVG, HTML/CSS, Vercel, Remotion
- [x] Live URL https://stem-for-tomorrow.vercel.app returns HTTP 200; the example path works with no login, key or setup
- [x] GitHub repo https://github.com/Georgefifth/wall-verdict is public, `LICENSE` (MIT) at root, required folders present and not gitignored
- [x] README matches the live + GitHub URLs, states 137 unit tests, and carries the Acknowledgments section
- [x] Demo video `submission/assets/demo.mp4` exists: 146.3 s (inside the 2–5 min rule), 1920x1080, H.264+AAC, plays with sound; `human_approved_demo: yes`
- [x] Thumbnail `submission/assets/thumbnail.png` (3:2, 1500x1000) plus five real gallery PNGs captured from the live app; every gallery caption <= 140 characters
- [x] `python3 scripts/audit_claims.py`, `scripts/code_lint.py`, `scripts/ui_lint.py` all exit 0; `scripts/gate.py 7` automated checks pass
- [x] Tracks chosen: Mathematics & Physics (primary) + Environmental Science & Sustainability (secondary); also eligible for Open Innovation and the special awards
- [x] Bonus items: the .XYZ domain giveaway and the four special awards need no extra artifact (the same submission is judged); no blog-post/hashtag requirement exists for this hackathon

## Human-only (you do these)
- [ ] Upload submission/assets/demo.mp4 to YouTube and paste URL into submission/fields.md & Devpost
- [ ] Complete Devpost form (https://stem-for-tomorrow.devpost.com/), upload thumbnail & gallery, select tracks (Mathematics & Physics + Environmental Science & Sustainability), verify preview, submit before deadline, and set human_submitted: yes in STATE.md.

## After submitting
- [ ] Open the public project page and check the video plays, images render and links open (report problems; do not edit the submitted entry).
