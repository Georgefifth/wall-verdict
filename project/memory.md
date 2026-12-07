# Project memory

Durable facts a fresh session needs. Read at session start. Keep it short and current.

## Decisions
- 2026-12-07 Intake done from the live Devpost pages; `project/rubric.md` is the authority for requirements. Deadline is `2026-12-18T23:59:00-08:00`. The page header says "Dec 19, 2026 @ 12:00am PST" and the prose says "December 18, 2026, at 11:59 PM PST" — same instant, so nobody needs to reconcile them again.
- 2026-12-07 No sponsor technology is mandated ("any programming language, framework, software, or appropriately licensed development tool"), so `sponsor_tech: []` and no sponsor SDK will be added for its own sake.
- 2026-12-07 Track is not prize-gated. Target Mathematics & Physics or Computer Science & AI so the 25% Technical Implementation score is answered by real computation; final track is confirmed with the idea at Stage 1/2.
- 2026-12-07 Stage 1 Part A produced three unranked candidates in `project/ideas.md`: A Primer Deck (nearest-neighbour oligo thermodynamics for a whole primer set), B Wall Verdict (ISO 13788 monthly condensation + mould risk for a layered build-up), C Real Filter (Sallen-Key/MFB re-solved from the rounded E-series parts). No ranking until `evaluation/idea-cross-check.md` exists.
- 2026-12-07 The independent review returned A `needs validation`, B `supported`, C `contradicted`; the human approved **Idea B — Wall Verdict**. `project/ideas.md` keeps only `## Idea B` as a candidate (A and C are now condensed entries under `## Search and rejections`), `Decision: shortlist`, and `project/brief.md` exists. Track: Mathematics & Physics headline, Environmental Science & Sustainability secondary, Open Innovation for cash.
- 2026-12-07 Build order is fixed by the kill criterion: the citable lambda + mu material table and a published worked Glaser reproduction come **before** any UI work.

## Gotchas

- `scripts/gate.py` `evidence_first_ideas()` requires **every** `## Idea <ID>` block left in `project/ideas.md` to carry `- Verdict: supported` in the review. Candidates the reviewer does not support must be deleted from the file (their evidence stays in `Search and rejections`) before `Decision: shortlist` can pass.
- Idea-heading format is strict: `## Idea A: Name` (regex `Idea\s+([A-Z0-9]+)(?::\s*\S.*)?`, fullmatch on the heading). `###` sub-headings inside a block are safe; a new `## ` closes it.
- The gate's `kv()` is **line-based**, so each required field (`user`, `problem`, `first-hand evidence`, `today they`, `best alternative`, `reason to switch`, `try-it moment`, `core flow`, `feasibility`, `rubric fit`, `kill criterion`) must sit on one line with its URL inline.
- Network reality on this host: Reddit (`www` + `old`), `biostars.org`, `seqanswers.com`, `eng-tips.com`, `rocketryforum.com`, `structx.com`, `rftools.net` all fail with 403/404/DNS. Stack Exchange HTML is 403 and `api.<site>.stackexchange.com` does not resolve — use `https://api.stackexchange.com/2.3/questions/<id>?site=<site>&filter=withbody`. GitHub only via `api.github.com`. HTML-entity decode (`html.unescape`) before quote-matching, or apostrophes read as `&#39;` and quotes look missing.
- Do **not** claim a "first-ever browser tool" for any of the three ideas. Verified prior art: Mosart ships a free, no-account browser Glaser screen (and admits it is steady-state only); `bztes/vibes-imma` is a hobby Svelte Glaser calculator (created 2026-10-25); PrecisePrimer is a 2014 web server; `primd` on npm is 404.
- Dead claims from the cross-check, never to reappear in copy: Idea A's "no free browser tool answers set-level cross-dimer in one go" (Thermo Fisher Multiple Primer Analyzer does it free, client-side) and Idea C's "nothing in the browser works backwards from rounded E-series parts" (ADI AN-649 / AFD user guide, TI FilterPro, and the 2026 EEVblog workbooks all do). Both are documented in `project/ideas.md` §Search and rejections.
- Wall Verdict must not overstate its method: ISO 13788 is one-dimensional steady state per month, so no junction psi / thermal-bridge result (that is LBNL THERM), no transient storage (WUFI), no live weather API, no building-control sign-off. The limitation line prints on the result screen.
- Verified-but-easy-to-overstate facts: IDT OligoAnalyzer answers 302 and was never read programmatically, so call it unverified. Promega Biomath has no Tm/nearest-neighbour calculator on its page — do not cite it as one. `thermtest.com/u-value-calculator` is a marketing page, not a calculator. `openrocket.sourceforge.net/techdoc.pdf` is 403 from here.
- `python3 scripts/devpost_search.py` works, but long phrases return 0 matches because it splits them; use short plain-word queries and read the hit titles (e.g. "pcr primer design" → 5 hits, 2 winners).
- The video rule is a **range**, not a cap: "A 2–5 minute video". `config.video_max_seconds: 300` only encodes the ceiling; Stage 6 must also reject anything under 120s.
- `project/devpost/resources.txt` and `updates.txt` are empty of content (Devpost navigation only). Re-check `updates.txt` before submitting — a rule change would land there.
- Acknowledgments is a required field *and* the disqualifier hook: "misrepresent the work completed by participants". AI coding agents used in the build must be named there.
- Eligibility: students only, teams ≤4, one project per person. Devpost deadline field is authoritative over the prose date.

## Commands that work
- `python3 scripts/devpost_intake.py "https://stem-for-tomorrow.devpost.com/"` → writes `project/devpost/{overview,rules,resources,updates}.txt`.
- `python3 scripts/gate.py 0` → exit 0 on 2026-12-07.
- `python3 scripts/devpost_search.py "pcr primer design"` → 5 hits, 2 winners; works for crowding.
- Quote-checking a citation: fetch, `html.unescape(re.sub(r"<[^>]+>"," ",body))`, then search for the exact substring — this is what `evidence/research/*.py` do, and `verify_out.txt`/`verify2_out.txt`/`verify3_out.txt` are their raw logs.
- `python3 scripts/gate.py 1` → exit 0 on 2026-12-07 after the cross-check, the shortlist edit and `project/brief.md`.
