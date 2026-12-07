# State

- hackathon: stem-for-tomorrow
- url: https://stem-for-tomorrow.devpost.com/
- stage: 3
- status: stage_3_blocked_npm_peer_resolver_three_strikes
- human_confirmed_eligible: yes
- human_approved_idea: yes
- human_approved_slice: no
- human_approved_demo: no
- human_submitted: no
- updated: 2026-12-07T15:39:00Z

## Handoff

**Blocked during Stage 3 — not deployed and NOT ready for independent slice evaluation.**

- `python3 scripts/gate.py 2` passed at this session's start. The five frozen digest inputs were not edited; do not repeat the historical Stage 2 handoff below.
- Open postmortem: `evidence/postmortems/01-npm-peer-resolver.md`. Three dependency installs failed with npm 10.9.7 Arborist `Cannot read properties of null (reading 'edgesOut')` at `#loadPeerSet`. The three-strikes circuit breaker requires this stop. No further install attempts or validation bypasses were made.
- Next session: investigate the exact peer graph with a current npm one-shot runtime or a minimal isolated manifest, pin compatible verified versions, and get a reproducible lockfile. Then resume Stage 3 sourcing, tests and implementation. Do not launch an evaluator against this partial scaffold.
- Completed: MIT LICENSE; partial Vite/React/TypeScript/Vitest manifest and configs; existing .gitignore already excludes node_modules/dist; official Modern Web Guidance installed locally and forms/validation guides read.
- Sourcing (a) resolved: Physibel B19 page 2 Figure 2 contains the published numeric spreadsheet as an image. Exact interface temperatures and corrected/unconstrained vapour pressures were recorded in `evidence/research/material-properties.md` §3 before writing any tests. DTU returned HTTP 403. AIVC returned HTTP 200 slowly and its background download was stopped at the circuit breaker.
- Sourcing (b) incomplete: the material agent's partial fetched cache is under `evidence/research/material-source-texts/`; the agent was stopped and no verified 15–22-row audit or materials.ts was delivered. Cache contents are leads, not approved values.
- `src/lib/glaser.ts`, `uvalue.ts`, `types.ts` and `src/data/climates.ts` are untested drafts. BRE IP 2/05 Table 2 was fetched and read for London/Edinburgh climate means; reference copies retained in ignored `evidence/research/datasheets/`. No UI entrypoint, material picker, unit tests or lockfile exists yet.
- Not run: precheck, local browser flows/probe, visual_refine, benchmark, representative case, deployment/security scan, five-screenshot slice notes. No provider model call was made by the builder, so no fabricated quota diagnostics or scores were written.
- `project/config.json` live_url remains empty. Stage 3 remains open, with human_approved_slice: no.

## Previous Stage 2 handoff (historical; superseded)

**Done (Stage 2 artifacts revised for round 2 of the slice-contract review).** Every
defect in `evaluation/contract-review-slice.md` round 1 was applied as an exact rewrite.
The slice digest is now `ce6ae0e17251064737264875131f662a8f25cfb72d598862b5504a683214a955`,
so round 1's report no longer matches these inputs by design and a fresh
`/hack-review contract slice` is required.

- Defect 1 — `contracts/slice.md` Scope now says the worked example "is recorded in … §3
  before the solver tests are written", and check 5 was rewritten with the source-URL
  Given, the 0.2 °C / 3 % tolerances and the failure semantics pointing at
  `project/spec.md` Risks row 2.
- Defect 2 — check 13 now covers only the three threshold checks (condensation, drying
  capacity, surface mould) with value / limit / pass-or-fail, and states the U-value line
  carries value + unit + method label with no pass/fail glyph.
- Defect 3 — `design/direction.md` Verdict band now prints the limitation line directly
  under the verdict sub-line (and the desktop/mobile result-priority paragraphs say so),
  and check 11 took the preferred rewrite pinned to the top of the Verdict band at
  1366x625 / 390x760.
- Defect 4 — check 7 now has the operational discrimination threshold: zero net annual
  accumulation versus a positive one, or a factor of two and at least 50 g/m² difference,
  with an explicit fail otherwise.
- Defect 5 — new Scope precondition pins the picker rows (brick, rigid foam board,
  wood-fibre insulation board, lime plaster, plasterboard) to a declared λ and μ with a
  citable source; check 6 names the PIR picker row and check 7 demands a declared λD in
  0.036–0.050 W/m·K, never the solid-softwood 0.16.
- Defect 6 — three checks added: the un-insulated baseline as a third build-up, the
  conditions row naming the climate preset with its "example data" tag and a preset switch
  that re-solves with no network request, and adding a fourth layer updating section
  drawing, solve and copied report. 17 main checks + 7 edge cases now.
- Defect 7 — `project/brief.md` instant-demo button now reads "Check this wall, month by
  month"; the same stale label in `project/spec.md` core flow step 2 was corrected too, so
  no digest input contradicts `design/ux-contract.md`.
- Defect 8 — check 4 now states the crossing coincidence within 2 px at 1366x625 on both
  the chart and the section drawing.
- Defect 9 — check 9 now reads `U equals 1 / (Rsi + Σ(dᵢ/λᵢ) + Rse)`, hand-computed in
  `src/lib/uvalue.test.ts`, labelled an ISO 6946 series calculation.
- Minor — check 6 states that opening the material picker and choosing a row counts as one
  field edit.
- Consistency follow-ons (not requested, needed so no input contradicts another): the
  `design/ux-contract.md` Verdict success order now puts the limitation line under the
  sub-line, and the direction's comparison band now gives each column its own twelve-month
  strip, matching the new three-build-up check.
- Verified: `python3 scripts/ui_lint.py --design-only` → exit 0, 0 warnings.
  `python3 scripts/gate.py 2` → exit 1 with only the two review-dependent checks failing
  (approval + digest match). No web searches were run in this revision;
  `evaluation/contract-review-slice.md` was left untouched.

**Done (Stage 2 artifacts written — awaiting the independent slice-contract review).** All Stage 2
deliverables exist and every automated Stage 2 check is green:

- `project/spec.md` — stories with acceptance lines, the seven-step core flow, the full `## Product value`
  block (current workflow / representative case / required capabilities / observable payoff / next use),
  architecture, judge-runnability, data, risks, out of scope.
- `design/direction.md` + `design/tokens.css` — base direction **`swiss-signal`** adapted as *"The
  calculation sheet"* (warm paper `#F4F1EA`, ink `#1B1A17`, one steel-blue accent `#14516B`, damp red
  `#A8322A` reserved for risk only; Fraunces / Public Sans / Spline Sans Mono bundled via `@fontsource`, not
  a CDN). Light theme, so `## Why dark` is deleted rather than argued. Contrast ratios in the doc were
  computed, not asserted. Recorded via `python3 scripts/pick_direction.py --record swiss-signal`.
  `python3 scripts/ui_lint.py --design-only` → **exit 0, 0 warnings**.
- `design/references/` — 6 committed notes with URLs and verbatim on-screen quotes (Mosart, Ensign, Better
  Building, Engineering ToolBox, Wilke ch. 3 + 23, Ladybug Tools) plus gitignored screenshots.
- `design/ux-contract.md` — 5 panels with one primary action each, the 30-second timeline, a 24-row
  plain-language glossary, all five states per panel, the 390 px rules and the stranger test.
- `contracts/slice.md` — 17 Given/When/Then checks + 7 edge cases, covering the instant demo, the
  representative case (215 mm brick + 60 mm foam + board versus 60 mm wood-fibre + lime plaster) and the
  bad-input/refusal paths.
- `project/config.json` — `processes_user_input: true`, `install/build/test/start` = `npm install` /
  `npm run build` / `npx vitest run` / `npm run dev`, `local_url: http://localhost:5173`, `app_dir: "."`,
  `quality_commands: ["npx tsc --noEmit"]`. `live_url`/`repo_url` stay empty until the Stage 3 deploy.
- `project/pitch.md` — problem, first action, visible result, and an explicit "what we will not say" list.
- `evidence/research/material-properties.md` — the Stage 1 kill criterion, first pass.

**NEXT: the independent evaluator must run `contract slice`.** Do not tick anything in
`contracts/slice.md` and do not write `evaluation/contract-review-slice.md` from a builder session. Gate 2
now fails on exactly four checks, all of them review-dependent: the report must carry
`contract: contract-review-slice`, `verdict: PASS`, `product value: PASS`,
`reviewed slice digest: ce6ae0e17251064737264875131f662a8f25cfb72d598862b5504a683214a955` (recompute it with
`python3 -c "import sys; sys.path.insert(0,'scripts'); import gate; print(gate.slice_review_digest())"`;
it is the sha256 over `project/brief.md`, `project/spec.md`, `design/direction.md`,
`design/ux-contract.md` and `contracts/slice.md` with ticked boxes normalised, so editing any of the five
invalidates the review), a `## Product value findings` section
whose kv lines name all five product-value fields, and a `contract coverage:` line mapping the useful task
to specific contract checks. Then `python3 scripts/gate.py 2` should exit 0 and Stage 3 may start.

**Four findings the reviewer should see before grading the innovation claim.** The first three were read
from live pages on 2026-12-07 and are recorded in `design/references/`:

1. **A free, in-browser, no-login Glaser calculator already exists** (Ensign, `ensign.software`), and it
   prints "Method per BS EN ISO 13788:2012". So "first free browser Glaser tool" is false and is already
   banned in `project/pitch.md`. What survives is what its own copy concedes it lacks: "Single winter design
   condition, not monthly cycling", "does not model summer drying-out or annual moisture balance", no
   surface-condensation check, no comparison, and six empty fields before any answer.
2. **Better Building already does the monthly method in a browser** ("Set the monthly outdoor climate",
   "Find where interstitial condensation forms through the year"), so the novelty is access, not the method:
   their path is a form, a demo meeting and a 30-day trial on monthly or annual pricing.
3. **Published λ and μ values disagree between sources for the same named material** (brickwork outer leaf
   λ 0.77 / μ 10 versus λ 1.000 / μ 25). This is why every layer row prints its own source, and it is now a
   contract check rather than a style preference.
4. **The material-data story in the spec is an open blocker, not a solved task.** §Data of `project/spec.md`
   and `evidence/research/material-properties.md` §6 record that the per-row licence route is blocked by
   image-only certificates and a missing OCR step. If the reviewer judges that a slice contract whose
   central claim is "every row prints its source" cannot be honoured without new tooling, that is a
   product-value finding worth raising now rather than after Stage 3 builds UI on top of it.

**Kill-criterion status (Idea B).** Coverage looks solvable, licence does not yet: two openly published
λ-plus-μ sets were read in full (18 materials at Ensign, 16 at Mosart), an official EOTA document gives
μ = 1 for loose mineral wool with its test chain, and the OGL gov.uk moisture publications were read and
confirmed to carry thresholds and guidance but **no** material numbers. The Physibel "Introduction to the
Glaser method" PDF fixes a reproducible basic case (brick wall with interior insulation, 0 °C / 90 % out,
20 °C / 60 % in) but keeps its numbers in an `.xlsx` and GLASTA `.glp` files that were not located; two
open-repository candidates (DTU Rode 2003, AIVC Pedersen 1992) are recorded for Stage 3. **Stage 3's first
task is the per-row datasheet provenance plus the worked-example fixture**, before any UI is trusted. If the
per-row licence cannot be produced in a day, `AGENTS.md` rule 7 applies and the idea is cut.

**Correction the next session must know (do not re-run that agent).** A background provenance agent later
reported eleven verified datasheet rows with quoted lines. **None of it survived re-fetching**: its six
headline URLs returned 404 or 403 here, and the Warmcel documents actually found by crawling
`warmcel.co.uk/products/warmcel/technical/` (DoP 2018, ETA 2024, technical data sheet) are office-scanner
image PDFs — `pdfinfo` shows "RICOH MP C3003" / "KONICA MINOLTA bizhub C284e", and `pdftotext` returns 3
and 0 characters. Physibel's free reproduction of **EN 12524 Tables 1–3**
(https://www.physibel.be/uploads/knowledge_bases/document/124/A13-Vapour_resistance_factor.pdf, HTTP 200,
627 kB) is the right table for this product but its **tables are images**, and this host has no OCR
(no `tesseract`, no `ocrmypdf`, no `pytesseract`). So the blocker is now precise, and Stage 3 has three
routes, in order of honesty: build the table from sources whose numbers are in **HTML text**; read the
certificate pages in a **vision-capable session**; or ask the human to install an OCR package. Full audit in
`evidence/research/material-properties.md` §6. One value in the representative case is explicitly unsafe and
must be pinned before UI: λ **0.16** has been published for "wood fibre" in generic tables but that is solid
softwood, not insulation-grade board (λD ≈ 0.036–0.050, or λ 0.07 / μ 4 in Ensign's list), and at 60 mm the
difference is about a factor of three in layer resistance — enough to change which build-up wins the
comparison.

**Provider note (do not silently retry).** The subagent that was supposed to build the material-property
evidence died on `Qoder API error 402 (pricing_code 110) ProviderApiKeyQuotaLimit`; diagnostics are in
`evidence/research/provider-errors.json`. The builder session completed the pass with direct curl and
Playwright fetches instead, which cost no LLM quota. Subagent runs may still be blocked until a key is
topped up or another family is selected.

**Hard facts the later stages must respect** (authority = `project/rubric.md`): deadline
`2026-12-18T23:59:00-08:00`, **11 days left as of 2026-12-07**, feature freeze 2026-12-15, video day
2026-12-16, human submits 2026-12-17. Weights Innovation 25 / Technical 25 / Impact 20 / Functionality 20
/ Presentation 10. Video is a **range: 120s–300s**. Seven mandatory artifacts; Acknowledgments must
disclose AI tooling. No sponsor tech required (`sponsor_tech: []`). Tracks are not prize-gated.
Because `processes_user_input` is now `true`, gate 5 will additionally demand `evaluation/fixtures.md`
(≥ 5 sourced real-input cases, at least one negative) and `evaluation/fixture-results.md` with one row per
case — plan those into Stage 3/4 rather than discovering them at gate 5.

## Log

Newest first. One line per meaningful step: date, stage, what changed, which command proved it.

- 2026-12-07 stage 3 blocked: `python3 scripts/gate.py 2` passed; recorded Physibel page-2 worked-example numeric fixture, added MIT LICENSE and partial app/solver scaffold; three `npm install` attempts failed in Arborist #loadPeerSet with null edgesOut. Open postmortem 01, updated handoff/memory, stopped before UI/tests/deploy. No frozen slice input changed.

- 2026-12-07 stage 2 contract revision (round 2): applied all nine defects plus the
  check-6 edit-budget note from `evaluation/contract-review-slice.md` to
  `contracts/slice.md` (Scope preconditions, checks 4/5/6/7/9/11/13 rewritten, three
  checks added for the third build-up, the climate preset with its "example data" tag and
  adding a fourth layer), moved the limitation line under the verdict sub-line in
  `design/direction.md`, and corrected the stale button label in `project/brief.md` and
  `project/spec.md`. No web searches; `evaluation/contract-review-slice.md` untouched.
  `python3 scripts/ui_lint.py --design-only` exit 0; new slice digest `ce6ae0e1…`;
  `python3 scripts/gate.py 2` exit 1 on the two review-dependent checks only. Stopped for
  the round-2 `/hack-review contract slice`.
- 2026-12-07 provenance audit (same day, after the artifacts above): the background material-datasheet agent reported an eleven-row verified table, and **all six of its headline URLs returned 404/403 on re-fetch**; the three real Warmcel PDFs found by crawling the vendor site are scanner images with no text layer, and Physibel's free EN 12524 tables are images too, with no OCR on this host. Wrote `evidence/research/material-properties.md` §6, updated `project/spec.md` §Data and §Risks, flagged the wood-fibre λ 0.16 error as unsafe, ignored local PDF copies. `python3 scripts/ui_lint.py --design-only` exit 0; slice digest is now `7bce24b3…` (spec.md changed).
- 2026-12-07 stage 2 artifacts written: `project/spec.md`, `design/direction.md` (+ `design/tokens.css`, `swiss-signal` adapted and recorded), `design/ux-contract.md`, `contracts/slice.md` (14 checks + 7 edge cases), `project/pitch.md`, 6 notes in `design/references/`, `evidence/research/material-properties.md`, config filled (`processes_user_input: true`). `python3 scripts/ui_lint.py --design-only` exit 0; `python3 scripts/gate.py 2` exit 1 with only the four `evaluation/contract-review-slice.md` checks failing. Stopped for the independent evaluator.
- 2026-12-07 stage 1 → 2: human approved Idea B (Wall Verdict). `project/ideas.md` finalised (A and C moved into `Search and rejections` with rejection reasons citing `evaluation/idea-cross-check.md`, `Decision: shortlist`); `project/brief.md` written from the template (23-word pitch, 6 out-of-scope items, instant demo path, mentor questions). `python3 scripts/gate.py 1` exit 0.
- 2026-12-07 stage 1 Part A: `project/ideas.md` written (3 unranked candidates, 53 public URLs, `Decision: pending cross-check`) + `evidence/research/source-check.md`; all citations independently re-fetched and quote-checked. `python3 scripts/gate.py 1` exits 1 with only the 5 review-dependent checks failing. Stopped for the independent evaluator.
- 2026-12-07 stage 0 → 1: rubric written with all 11 sections, config verified; `python3 scripts/gate.py 0` exit 0.
