# Evaluation: contract-review-slice round 2

- contract: contract-review-slice
- round: 2
- verdict: PASS
- product value: PASS
- reviewed slice digest: ce6ae0e17251064737264875131f662a8f25cfb72d598862b5504a683214a955
- scores: n/a (contract review — no product exists; `project/config.json` `live_url` is empty and no browser check was possible or permitted for this target)
- p0: 0
- p1: 0
- p2: 1
- stranger_test: n/a
- builder_model: Efficient
- evaluator_model: Qwen3.8-Max

Method: read `project/brief.md`, `project/spec.md` (incl. Product value and Risks),
`design/direction.md`, `design/ux-contract.md`, `contracts/slice.md`, `taste/mine/mine.md`,
`evidence/research/material-properties.md` (§1–§6) and `evaluation/bugs.md`, plus the
evaluator agent spec and the browser-verification / customer-clarity / design-direction
skills. Ran `python3 scripts/gate.py slice-review-digest` → the digest above; it matches
the digest the builder recorded in `STATE.md`. The product was not opened, per the
contract-review procedure. No screenshots exist to compare side-by-side with
`taste/mine/`, so no visual side-by-side was done and no design score is issued at this
target; the visual review below is of direction.md's written priorities only. Every
round-1 defect was verified line-by-line against the current files, and all cross-file
consistency claims below were re-checked in this session, not taken from the builder's
handoff note.

## Round 1 defect verification (all 9 resolved)

1. **Defect 1 (P1, worked-example precondition) — RESOLVED.** Scope now says the
   published reference example "with its URL and interface-by-interface numbers, is
   recorded in `evidence/research/material-properties.md` §3 before the solver tests are
   written; the two open-repository candidates already listed there are the starting
   point" — the prescribed rewrite, and §3 does list the DTU (Rode 2003) and AIVC
   (Pedersen 1992) candidates, so the pointer is real. Check 5 carries the source-URL
   Given, the 0.2 °C / 3 % tolerances, "the test names the source URL", and the failure
   semantics: "If no such example can be recorded, this check fails and the cut line in
   `project/spec.md` Risks row 2 applies." Risks row 2 exists and names the cut (ship
   only surface-mould and U-value verdicts). The check is now a dated Stage 3 deliverable
   with defined failure behaviour rather than a citation of a missing artifact.
2. **Defect 2 (P1, U-value limit contradiction) — RESOLVED.** The check now reads
   verbatim as prescribed: three threshold checks (month-by-month condensation, drying
   capacity, surface mould) each print value / limit / pass-or-fail without relying on
   colour, and "The U-value line prints the computed value with its unit and method
   label and carries no pass/fail glyph". This no longer contradicts "Not in this
   contract" (no building-control approval, no U-value optimisation).
3. **Defect 3 (P1, limitation-line placement conflict) — RESOLVED, preferred rewrite.**
   `design/direction.md` Verdict band now prints the limitation line "directly under
   that sub-line — one plain line inside the panel, not in a footer and not below the
   fold", and both result-state priority paragraphs (desktop: "the verdict sub-line
   with the limitation line printed directly under it … first things in view … pinned to
   the top of the verdict band"; mobile: "inside the Verdict panel with no click and no
   disclosure") say the same. Contract check 14 took the preferred rewrite pinned to the
   top of the Verdict band at 1366x625 / 390x760, and adds the placement sentence. The
   follow-on edit to `design/ux-contract.md` Verdict success state ("One sentence, then
   the sub-line with the limitation line printed directly under it") keeps the third
   input consistent. No digest input contradicts another on this point now.
4. **Defect 4 (P1, discrimination threshold) — RESOLVED.** Check 7's Then clause is the
   prescribed operational form: zero net annual accumulation versus positive net
   accumulation, or a factor of two and at least 50 g/m² difference, with an explicit
   "If neither form of discrimination holds with the sourced material values, this check
   fails." Two evaluators now reach the same pass/fail. Minor note, no rewrite required:
   the threshold is in g/m² while the ux-contract glossary expresses monthly quantities
   in mm; 1 mm = 1000 g/m² exactly, so the conversion is unambiguous, but the builder
   should print both units (or g/m²) wherever this threshold is judged.
5. **Defect 5 (P1, unpinned/unsafe materials) — RESOLVED.** The new Scope precondition
   pins the five picker rows (brick, rigid foam board, wood-fibre insulation board, lime
   plaster, plasterboard) to a declared λ and μ with a citable source per
   `evidence/research/material-properties.md` §6, with "amended by agreement before
   building, never approximated" as the escape. Check 6 names the PIR picker row with a
   declared λD and μ from a named product source; check 7 demands a declared λD in
   0.036–0.050 W/m·K and explicitly bans the solid-softwood 0.16 figure. I verified the
   ban is honoured in spirit: λ 0.16 appears in `contracts/slice.md` and `project/spec.md`
   only as the named forbidden value, never as a case input, which is what §6.3 requires.
   The sourcing blocker itself (§6: image-only PDFs, no OCR on this host) is unchanged —
   but it is now a pre-build gate with defined failure semantics instead of a silent
   assumption, which is the most a contract can do. See invalidation list below.
6. **Defect 6 (P1, unexercised capabilities) — RESOLVED.** All three prescribed checks
   exist: the un-insulated baseline as a third build-up (three columns each with its own
   twelve-month strip at 1366x625, segmented control at 390x760, no horizontal
   overflow); the conditions row naming the active climate preset tagged "example data"
   with a preset switch that re-solves with no network request; and adding a fourth
   layer updating section drawing, solve and copied report. Count verified: 17 main
   checks + 7 edge cases. The follow-on edit to direction.md's comparison band ("each
   with its own twelve-month strip on the shared month row") keeps the design input
   consistent with the three-column check.
7. **Defect 7 (P2, button-label mismatch) — RESOLVED.** `project/brief.md` instant-demo
   path and `project/spec.md` core-flow step 2 both now read "Check this wall, month by
   month", identical to contract check 2 and the ux-contract's shipped string. I grepped
   all five inputs for the stale label "See this wall month by month": zero occurrences.
8. **Defect 8 (P2, crossing tolerance) — RESOLVED.** Check 4 now requires the crossing
   coincidence "within 2 px at 1366x625, on both the chart and the section drawing" —
   measurable from a screenshot at a named viewport.
9. **Defect 9 (P2, garbled U-value formula) — RESOLVED.** The check now reads
   `U equals 1 / (Rsi + Σ(dᵢ/λᵢ) + Rse)`, hand-computed for a two-layer wall in
   `src/lib/uvalue.test.ts`, labelled an ISO 6946 series calculation — the standard
   series-resistance form, correct as written. Check 11's arithmetic anchors re-verified
   independently in this round: fRsi = 1 − U·Rsi = 1 − 0.7 × 0.13 = 0.909;
   Tsi = Ti − U·Rsi·(Ti−Te) = 20 − 0.7 × 0.13 × 20 = 18.18 ≈ 18.2 °C. Both match.
10. **Minor note (edit budget) — APPLIED.** Check 6 states "Opening the material picker
    and choosing a row counts as one field edit", so the 4-click / 6-edit bound is
    countable identically by any evaluator.

## New findings this round

1. **P2 — The brief's second demo button is promised by a digest input but exercised by
   no check.** `project/brief.md` instant-demo path: "A second button drops the same wall
   into the comparison column with the insulation moved to the outside face, so the
   visitor sees the flag clear." No contract check, ux-contract screen row or first-30-
   seconds step names that button; the comparison checks (7, 8) reach the comparison
   band through user-entered build-ups instead. If the slice ships without it, the
   submission copy written from the brief would claim a feature the product does not
   have (AGENTS.md rule 1). Non-blocking, and deliberately resolvable **without editing
   any digest input** (which would invalidate this review): ship the button as a
   one-click preset of the comparison column and fold it into check 8's evidence at
   slice review, or drop the sentence from the brief at the next planned digest change.
   The builder must not quietly do neither.
2. **Recommendation (not a defect) — check 1 could assert direction.md's stronger
   first-state claim** that the section drawing and the pre-filled layer table are fully
   above the fold at 1366x625, since direction.md states it and check 1 currently only
   pins the pill. Carried over from round 1; still non-blocking, and adding it now would
   change the digest, so leave it unless another edit forces a round 3 anyway.

No other contradiction found across the five inputs this round. Spot-checks that passed:
pre-filled example identical in brief, spec step 1 and check 1 (275 mm brick, 50 mm
insulation, 12.5 mm plasterboard, 20 °C / 60 % RH); representative case identical in
spec and checks 6–8 (215 mm brick; 60 mm PIR + 12.5 mm plasterboard vs 60 mm wood-fibre
board + 12.5 mm lime plaster; un-insulated baseline; 20 °C / 55 % RH); edge case 2's
95 % refusal consistent with the ux-contract's "above 90 %" validity message; edge
case 1's 1–400 mm / under-1000 mm ranges match the ux-contract's error strings; the
"example data" tag is now required by brief, spec, the ux-contract glossary **and**
contract check 9; mobile comparison (segmented control, no horizontal overflow)
consistent across direction.md, the ux-contract mobile section and check 8.

## Check-by-check verifiability

All 17 main checks and all 7 edge cases are now verifiable with a clear pass/fail, in a
browser or on the command line, matching the contract's own no-network scope. 1: browser
at both viewports. 2: timing + network log. 3: DOM order + month-cell inspection (word +
icon, colour never alone). 4: unit test + screenshot overlay at a named tolerance and
viewport. 5: `npx vitest run` against a recorded example whose precondition is a dated
Stage 3 deliverable with explicit failure semantics — testable structure, honest about
today's gap. 6: click/edit counting with the picker-selection budget defined. 7:
operational discrimination threshold (two numeric forms, explicit fail otherwise).
8: browser at both viewports, overflow measurable. 9: DOM text ("example data" tag,
preset name) + network log on preset switch. 10: add a layer, inspect drawing, solve and
clipboard. 11: browser + unit test with hand-verifiable anchors (re-verified above).
12: unit test + on-screen label. 13: clipboard read in Playwright + confirmation text.
14: browser at both named viewports, no-scroll/no-click assertion, placement sentence
matches direction.md. 15: row inspection + same-material consistency across build-ups.
16: result-sheet inspection, glyph + word + limit, U-value exempt — internally
consistent with "Not in this contract". 17: `python3 scripts/gate.py` probe command.
Edge cases 1–7 unchanged from round 1, where they were found verifiable; edge 3 is
provable by enumerating the picker against the sourced table. No check depends on server
state.

## Visual priority review (direction.md against the ux-contract)

`design/direction.md` "Visual priority at 1366x625 and 390x760" gives concrete, testable
priorities for all four states (first/desktop: headline top-left, drawing + pre-filled
table + ink pill fully above the fold; result/desktop: verdict sentence, sub-line with
the limitation line under it, month strip first in view, scroll pinned to the Verdict
band; first/mobile: headline, purpose, drawing, sticky thumb-reachable pill;
result/mobile: verdict, limitation line inside the panel with no disclosure, failing-
month-first 4x3 grid, 358 px chart, segmented comparison). The round-1 contradiction
(limitation-line placement) is gone: direction.md, the ux-contract's Verdict success
state and contract check 14 now all put the line directly under the verdict sub-line,
inside the panel, at both viewports. These priorities support the ux-contract's
first-30-seconds script and mobile section, and check 1 plus check 14 make them
enforceable. The direction also respects `taste/mine/mine.md`: light warm-paper ground,
real document feel rather than dark AI-default canvas, one accent with one job, no
model-drawn illustration (SVG material patterns are texture fills, not doodles), Lucide
as the single icon set, @fontsource bundling. The side-by-side screenshot test against
the three taste references is scheduled in direction.md for Stage 3 and must actually be
run there; this review could not perform it because no UI exists.

## Product value findings

Independently re-traced this round, not copied from the spec or from round 1. The trace
no longer rests on an unpinned picker: the Scope precondition guarantees the case's five
materials exist with declared values before the editor is built, or the case is amended
by agreement.

- current workflow: Documented and traceable, not inferred from the plan. The baseline
  evidence stands as recorded and internally consistent in
  `evidence/research/material-properties.md` §1–§2: two real practitioner threads
  (GreenBuildingForum/GBA 2017-12-29, an owner specifying polyiso + mineral wool alone;
  2022-03-29, "the interior RH and Temp is set 30% and 70°F ( I didn't see a way to
  change)") hit exactly the two claimed failure modes — guessing from forums, and
  abandoning a free calculator with locked inputs. The nearest free screens were fetched
  same-day with recorded HTTP 200s and verbatim self-concessions (Ensign: "Single winter
  design condition, not monthly cycling"; Mosart: "A steady-state Glaser screen, not a
  WUFI result"), and Better Building's monthly method sits behind a form, a demo meeting
  and a trial. §2's same-material λ/μ disagreement (brick λ 0.77 μ 10 vs λ 1.000 μ 25)
  independently motivates the per-row-source rule that check 15 enforces. I did not
  re-fetch these pages in this round; the recorded fetches are same-day, quote-level and
  mutually consistent, and nothing in the revised inputs overclaims beyond them.
- representative case: A 1930s mid-terrace owner with 215 mm rendered solid brick,
  20 °C / 55 % RH, UK monthly preset, choosing build-up B (215 mm brick, 60 mm PIR,
  12.5 mm plasterboard) against C (215 mm brick, 60 mm wood-fibre board with declared
  λD 0.036–0.050, 12.5 mm lime plaster), with the un-insulated 215 mm brick +
  plasterboard baseline as the third column. Independent trace from the user's real
  starting point (they arrive with their own wall, not the bundled example): land →
  "Change these layers" (click 1) → brick 275→215 (edit 1) → insulation material →
  picker row "a rigid foam insulation board, e.g. PIR" (edit 2, per the new budget
  rule) → 50→60 mm (edit 3) → room RH 60→55 (edit 4) → "Done editing" (click 2) →
  "Check this wall, month by month" (click 3) → verdict names month, interface,
  quantity, with the limitation line directly under it → "Compare a second build-up"
  (click 4) → swap foam→wood-fibre board and plasterboard→lime plaster (edits 5–6) →
  re-solve → side-by-side strips that must discriminate per check 7's threshold → add
  the baseline as the third column (check 8) → "Copy the report" (check 13). Ends in a
  usable, paste-ready result naming method, layers with λ/μ/source, failing months and
  the limitation, inside the same session, inside check 6's 4-click / 6-edit budget.
  The wood-fibre physics risk that broke round 1's trace (λ 0.16 ≈ 3× wrong layer
  resistance, enough to flip the verdict) is now contractually excluded.
- required capabilities: Twelve capabilities in the spec; all twelve are now exercised.
  Edit own stack (6, 10), set indoor conditions (6), choose a climate preset with the
  "example data" label (9 — new), twelve monthly solves (2, 3), failing month named (3),
  interface on profile chart (4), condensed quantity vs drying capacity (3, 7, 16),
  fRsi ≥ 0.75 / Tsi ≥ 15 °C (11, 16), ISO 6946 U-value (12), λ/μ/source per layer (15),
  compare up to three build-ups (7, 8 — new third column), copy report (13), add/remove
  rows (10, edge 4). Solver accuracy against a published example (5) has its missing
  precondition converted into an explicit pre-test deliverable with a cut line, which
  was the round-1 requirement. The spec's "All of these are needed for the case above,
  so all are in the slice" is now true of the contract as written.
- observable payoff: Named month + named interface + a discriminating three-way choice,
  in about a minute, for free, versus a paid report, a locked calculator or a forum
  guess today. The slice can now test the promise: discrimination has a numeric
  threshold (check 7), the materials are pinned before building (Scope), the comparison
  the case actually needs (B vs C vs baseline) is exercised (check 8), and the honesty
  furniture — limitation line beside the answer (14), per-row sources (15), "example
  data" tag (9), refusal states (edges 1–3) — is all under contract. What would
  invalidate the proposed advantage: (1) sourcing fails for the PIR, wood-fibre or
  lime-plaster rows and the case is not amended → the tool answers only its bundled
  example, not the user's wall (the §6 OCR/HTML blocker makes this the live risk; the
  contract's amend-by-agreement clause is the trigger to use, early); (2) both candidate
  stacks fail check 7's discrimination forms with the sourced values → the spec's own
  falsifier, and the comparison payoff dies; (3) the solver misses a recorded worked
  example beyond 0.2 °C / 3 % → every named month is untrustworthy and Risks row 2's cut
  applies; (4) an incumbent free calculator adds monthly cycling (neither does today, on
  their own pages' recorded text); (5) the climate table ships unlabelled → a truth
  violation that poisons the payoff (now prevented by check 9). Adoption itself — that
  homeowners trust a browser flag over a forum thread — remains an assumption no
  document review can evidence.
- next use or one-off payoff: One-off, verified in the same session: the decision lands
  and the report is pasted into an email to the builder (check 13 covers the copy and
  its on-screen confirmation). The spec's second in-visit use (installer quotes a
  thinner board; edit one thickness, re-run without starting over) is implicitly
  exercised by the check 6 → 7 → 8 sequence, which requires state to persist across
  re-solves. No cross-session dependency exists, so nothing further needs exercising.
- Contract coverage: Supporting checks — 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 15, 16
  and edge cases 1, 2, 3, 4, 5, 6, 7 (instant demo, own input within a counted budget,
  monthly verdict, interface marking, three-way comparison with a numeric discrimination
  threshold, climate preset with its mandatory label, add-a-layer, mould thresholds,
  U-value, per-row sources, report, refusal and accessibility states). Check 5 is
  coverage with a precondition: it is sound as written but only becomes runnable once
  Stage 3 records the worked example in material-properties.md §3 — track it as the
  first Stage 3 deliverable alongside the per-row sourcing. Remaining gap: the brief's
  second demo button (P2 above) is promised by submission copy but covered by no check;
  ship it and evidence it under check 8, or amend the brief at the next digest change.
  Verdict on product value: PASS — the round-1 mismatch between the spec's "all of these
  are … in the slice" and what the contract exercised is closed, and every capability
  the representative case needs now has a check with a countable pass/fail.

## Truth review (of the contract documents)

The revised inputs are honest and mutually consistent. The two round-1 truth risks are
gone: the Scope no longer claims the worked example already exists (it is now a
deliverable "before the solver tests are written"), and the "example data" label is
enforced by check 9. The contract forces per-row sources (15), prints the limitation
beside the answer (14), refuses out-of-validity input (edge 2), forbids unsourced
materials (edge 3), and bans the one value the project's own evidence flagged as unsafe
(λ 0.16 in check 7). The material-licence blocker in §6 is still real and still open;
the documents say so plainly rather than papering over it, which is the correct posture
— the risk is execution in Stage 3, not truth in Stage 2.

## What to do first in Stage 3 (advisory, not blocking)

1. Record the worked Glaser example (DTU Rode 2003 and AIVC Pedersen 1992 are the
   logged starting points) in material-properties.md §3 — check 5 and Risks row 2 both
   hang on it, and the solver tests are gated behind it by the Scope.
2. Resolve the five pinned picker rows per §6 via the HTML-text route or a
   vision-capable session; if any row cannot be sourced, invoke the amend-by-agreement
   clause immediately rather than approximating.
3. Ship the brief's second demo button (or amend the brief at the next digest change) so
   the submission copy cannot outclaim the product.

## Evidence

- `python3 scripts/gate.py slice-review-digest` → `ce6ae0e17251064737264875131f662a8f25cfb72d598862b5504a683214a955` (recorded in the header; matches STATE.md).
- `contracts/slice.md` — all 17 checks + 7 edge cases read in full this round; defect rewrites verified verbatim against round 1's prescriptions.
- `project/spec.md` — Product value, Data (§ status paragraphs), Risks rows 1–2, core-flow step 2 label.
- `project/brief.md` — instant-demo path (label fixed; second-button finding), out-of-scope "example data" promise.
- `design/direction.md` — Verdict band order, both result-state priority paragraphs, comparison band, "Visual priority at 1366x625 and 390x760".
- `design/ux-contract.md` — shipped strings, Verdict success order, glossary rows (climate_preset, limitation_notice, condensed_quantity_mm), mobile section, stranger-test task.
- `evidence/research/material-properties.md` — §1 rows 4–5 (incumbent concessions), §2 (λ/μ disagreement), §3 (worked-example status + candidates), §6.1–6.3 (provenance audit, wood-fibre λ warning).
- `taste/mine/mine.md` — read; no UI exists yet to compare side by side (Stage 3 test is scheduled in direction.md).
- `evaluation/bugs.md` — read; no product defects to file at this target (nothing is built).
