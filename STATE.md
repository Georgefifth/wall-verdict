# State

- hackathon: stem-for-tomorrow
- url: https://stem-for-tomorrow.devpost.com/
- stage: 2
- status: stage_1_complete_building
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07T14:39:42Z

## Handoff

**Done (Stage 1 complete — idea chosen and briefed).** The independent evaluator wrote
`evaluation/idea-cross-check.md` (verdicts: A `needs validation`, B `supported`, C `contradicted`), the
human supervisor read it and approved **Idea B — Wall Verdict**. `project/ideas.md` was finalised
accordingly: Idea B is the only surviving `## Idea` block, and Ideas A and C moved into
`## Search and rejections` as condensed entries carrying their evidence, the reviewer's counterevidence
and their rejection reasons; their full pre-review dossier text is preserved in
`evidence/research/pre-review-dossiers.md`. `## Recommendation` now reads `- Decision: shortlist`.
`project/brief.md` was written from `pipeline/templates/brief.md`: idea ID B, a 23-word pitch, primary
user, problem, five-step core flow, an instant demo path (one button on a pre-filled brick / internal
insulation / plasterboard wall, no account, nothing to type), the track, six out-of-scope items, and
three mentor questions. `python3 scripts/gate.py 1` exits 0.

**What Idea B is.** BS EN ISO 13788 **monthly** screening of a layered wall build-up: twelve steady-state
solves of series conduction plus vapour diffusion (sd = mu·d), returning condensed quantity against
available drying capacity, the condensing interface, and the surface-mould check fRsi >= 0.75 / Tsi >= 15 C
with the threshold cited verbatim from the Open Government Licence summary
https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf — plus
up to three build-ups side by side, in the browser, with no licence, registration or install. Track:
Mathematics & Physics headline, Environmental Science & Sustainability secondary, Open Innovation for the
cash prize.

**NEXT: Stage 2** — read `pipeline/stages/02-*.md`, load the skills it names, and produce
`project/spec.md`, `design/direction.md`, `design/ux-contract.md`, `contracts/slice.md` and the slice
review. Two hard prerequisites inherited from the dossier, in this order:

1. **Do the kill-criterion check before any UI.** Assemble the lambda + mu material table (about 15–25
   rows, every row carrying a citable, re-usable open licence or openly published source) and reproduce a
   published worked Glaser example within tolerance. The review explicitly found **no** mu tables in the
   R1_M10 PDF — it supplies thresholds only — so material data must come row by row from OGL publications
   or manufacturer datasheets. If the table cannot be sourced in one day, cut the idea per `AGENTS.md`
   rule 7 and come back to the human.
2. Absorb the incumbent trust cues the review listed for B: Mosart's layered build-up editor and its
   limitation footnote printed next to the result, Borst's zero-friction single screen, Better Building's
   habit of naming the standard clause beside each verdict, and the paid consultant report's structure
   (verdict → numbers → method → sources).

**Copy that must never be reused** (truth rule): the Idea A claim "no free browser tool answers it in one
go" is contradicted — Thermo Fisher Multiple Primer Analyzer does set-level cross-dimer analysis
client-side for free. The Idea C claim that rounding to E-series values is an unserved gap is contradicted
by ADI AN-649 / the AFD user guide / TI FilterPro and by the 2026 EEVblog Excel workbooks. Both are
recorded in `project/ideas.md`.

**Hard facts the later stages must respect** (authority = `project/rubric.md`): deadline
`2026-12-18T23:59:00-08:00`, **11 days left as of 2026-12-07**, feature freeze 2026-12-15, video day
2026-12-16, human submits 2026-12-17. Weights Innovation 25 / Technical 25 / Impact 20 / Functionality 20
/ Presentation 10. Video is a **range: 120s–300s**. Seven mandatory artifacts; Acknowledgments must
disclose AI tooling. No sponsor tech required (`sponsor_tech: []`). Tracks are not prize-gated.

**Open Stage 2 config decisions** (deliberately untouched in Stage 1): `project/config.json`
`processes_user_input` is still `false` although Wall Verdict does process user input — setting it `true`
makes `scripts/gate.py:591` demand real-input fixtures, which Stage 2/3 should do once the app exists;
`local_url` still points at the Vite default (no app yet); `live_url` and `repo_url` are empty until
Stage 3+ deploys.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 1 → 2: human approved Idea B (Wall Verdict). `project/ideas.md` finalised (A and C moved into `Search and rejections` with rejection reasons citing `evaluation/idea-cross-check.md`, `Decision: shortlist`); `project/brief.md` written from the template (23-word pitch, 6 out-of-scope items, instant demo path, mentor questions). `python3 scripts/gate.py 1` exit 0.
- 2026-12-07 stage 1 Part A: `project/ideas.md` written (3 unranked candidates, 53 public URLs, `Decision: pending cross-check`) + `evidence/research/source-check.md`; all citations independently re-fetched and quote-checked. `python3 scripts/gate.py 1` exits 1 with only the 5 review-dependent checks failing. Stopped for the independent evaluator.
- 2026-12-07 stage 0 → 1: rubric written with all 11 sections, config verified; `python3 scripts/gate.py 0` exit 0.
