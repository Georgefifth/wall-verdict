# Evaluation: contract-review-sprint-01 round 4

- contract: contract-review-sprint-01
- round: 4
- verdict: PASS
- scores: n/a (contract review — the product was not opened, per the contract-review procedure; no browser check was run or permitted for this target)
- p0: 0
- p1: 0
- p2: 0
- stranger_test: n/a
- builder_model: Qwen3.8-Max
- evaluator_model: GLM-5.4

Method: this round asks one question — is the single remaining defect from Round 3 (defect 1, the
3334.7 g/m² gauge anchor naming the wrong stack) fixed cleanly, and does the fixed wording match
the solver evidence. I read `contracts/sprint-01.md` in full (11 checks + 6 edge cases) against the
Round-3 report and the "exact rewrite" block it prescribed. To test the numbers the contract cites
I ran the shipped solver read-only with one evaluator script,
`evaluation/scripts/contract-r4-solver-check.ts` (`npx vite-node`), and saved its output to
`evidence/eval/contract-sprint-01-r4/solver-check.json`. I did not reuse the Round-3 result file as
proof of this round's number; I re-ran the solver and then compared the two files value by value.
No browser was opened; no product code, contract or design file was edited. The Round-2 and
Round-3 evidence files were left untouched.

Result: **the defect is fixed cleanly and the wording is true.** The 3334.7 g/m² anchor now names
the stack that the shipped solver solves to 3334.7 g/m², described layer by layer in the same form
as the two anchors beside it, and the stale "row 2" phrasing is gone. Two evaluators following the
text now reach the same stack and the same number. Nothing else in the contract needed to change,
and nothing else did. The contract passes.

## Defects first

None. No P0, P1 or P2 defect is open on this contract.

## The Round-3 defect

| Round-3 defect | Fixed | Where | How it was checked this round |
|---|---|---|---|
| 1 (P2) The 3334.7 g/m² anchor named "row 2 changed to lime plaster", a stack that solves to 0 g/m² | **Yes, cleanly** | `contracts/sprint-01.md` lines 41-44 | Compared line by line with the exact rewrite Round 3 prescribed. The parenthesis now reads "275 mm brick, 50 mm wood-fibre board, 12.5 mm lime plaster, 20 °C / 70 % RH, London — the bundled example with its plasterboard row changed to lime plaster". Built exactly that stack and solved it with the shipped solver: **3334.7 g/m² over the year**, worst month January, condensing at 275 mm (the brick / wood-fibre interface) (`evidence/eval/contract-sprint-01-r4/solver-check.json`, key `B`). |

How I know the fix matches the evidence rather than merely sounding right:

- **The described stack is the one that was solved.** The contract lists the layers in order from
  outside to inside (275 brick, 50 wood-fibre, 12.5 lime plaster) and gives the room conditions
  (20 °C / 70 % RH) and the climate (London). The evaluator script builds precisely that list and
  passes 70 % RH with the London preset. There is no other reading of the sentence that yields a
  different stack.
- **The change description is also true.** The bundled example is 275 mm brick, 50 mm wood-fibre
  board, 12.5 mm plasterboard (`src/lib/presets.ts:19`). Its plasterboard row is therefore the third
  row, and changing that row to lime plaster gives the stack above. Both halves of the parenthesis
  say the same thing.
- **The number is exact, not rounded into agreement.** 3334.7 is the solver's own one-decimal
  output for this stack. The stack Round 3 rejected (wood-fibre replaced by lime plaster) was not
  re-run this round; its 0 g/m² result stands in the Round-3 evidence and is the reason the old
  wording was wrong.
- **The fix changed only the sentence it had to.** The old text "row 2 changed to lime plaster"
  appears nowhere in the contract. The contract is still 168 lines with 17 unticked boxes (11
  checks + 6 edge cases), and every other block reads as it did in Round 3, when all of them were
  found verifiable.
- **This round's solver run reproduces Round 3 value for value.** For all three anchors the
  annual total, worst month, coldest month, wet interface and twelve monthly figures are identical
  between `contract-sprint-01-r3/solver-check.json` and `contract-sprint-01-r4/solver-check.json`.
  The evidence the fix was checked against has not drifted.

## Truth review (of the contract document)

Run this round with the shipped solver (`evidence/eval/contract-sprint-01-r4/solver-check.json`):

- 763.2 g/m² — 215 mm brick, 60 mm wood-fibre board, 12.5 mm lime plaster, 20 °C / 55 % RH,
  London: exact. Worst month January.
- 3334.7 g/m² — 275 mm brick, 50 mm wood-fibre board, 12.5 mm lime plaster, 20 °C / 70 % RH,
  London (the bundled example with its plasterboard row changed to lime plaster): **exact.** Worst
  month January. This is the sentence that was wrong in Round 3 and is now right.
- 5901.6 g/m² — the bundled example, 80 % RH, London: exact. Worst month January.
- The three anchors are separable on one linear scale. On a 0 to 6000 g/m² scale, taken only to
  test the contract's "at least 10 percentage points apart" requirement, they land at 12.7 %,
  55.6 % and 98.4 % — gaps of 42.9 and 42.8 percentage points. The contract does not fix the
  endpoints; the build prints them, so the printed endpoints may differ and the check measures
  against whatever is printed.

The edge-case-4 figures (622.4 g/m², worst month January, wet at 15 mm of 77.5 mm) were verified in
Round 3 and their wording is unchanged, so they were not re-run.

## Check-by-check verifiability

| # | Check | Verifiable as written | Note |
|---|---|---|---|
| 1 | Wet label does not overlap "Outside" / "Room" | Yes | |
| 2 | Picker shows all 17 labels complete | Yes | |
| 3 | Condensation gauge proportional | **Yes** | Fixed since Round 3. All three anchors name a stack that reproduces their number. |
| 4 | Disclosure expands to twelve rows, keyboard and `aria-expanded` | Yes | |
| 5 | January −5 °C re-solves offline | Yes | |
| 6 | Reset returns to preset | Yes | |
| 7 | Report marks custom climate | Yes | |
| 8 | Worked equations print substituted values | Yes | |
| 9 | Panel updates after edit; toggle keyboard, focus, collapse | Yes | |
| 10 | Regression: fold, no horizontal scrolling, one filled pill | Yes | |
| 11 | Disclosure at 390x760 fits, 44 px fields, 16 px text | Yes | |
| E1 | Invalid climate values | Yes | |
| E2 | Comparison columns use the custom climate | Yes | |
| E3 | Choosing a preset replaces custom values | Yes | |
| E4 | Wet boundary near the outside face | Yes | |
| E5 | Gauge at extremes | Yes | |
| E6 | Worst month changes | Yes | |

## Consistency with design/ux-contract.md and design/direction.md

Unchanged from Round 3 and still consistent. The fix is one parenthesis inside an existing check;
it adds no control, screen or state, so it cannot affect the design contracts. The Round-3 note
for the build still applies: at 1366x625 the primary pill's bottom edge is about 22 px above the
fold today, so the new "Customise monthly weather" disclosure has that much room before check 10
fails. That is a build constraint, not a contract defect.

## Advisory, not blocking

Carried from Round 3; none blocks this contract and none was needed for the pass.

- The "Not in this contract" list still leaves out the open Round-2 P3 "Compact comparison card
  says 'Fails limits'" (`evaluation/bugs.md`). Raised in Rounds 1 to 3. Add it so it is not
  assumed fixed.
- In the worked-equations panel, sd = μ·d does not depend on the month, so in edge case 6 only the
  month named above the sd table can change.
- When a custom climate is active, the Sources panel line "Outside weather: … example data"
  (`src/components/SourcesPanel.tsx:74`) is not covered by any check; check 7 covers the copied
  report only. The builder should make that line follow the tag.
- "Show worked equations" could be "Show how these numbers are worked out", and the tag "custom
  climate" could use the same word as the disclosure ("your own weather"). Builder's choice.

## What to do first

Nothing further on this contract. It is ready to build. Tick its boxes only from a post-build
evaluation report.

## Evidence

- `evidence/eval/contract-sprint-01-r4/solver-check.json` — evaluator run of the shipped solver this round: the three gauge anchors as the contract now words them, and their separation on a linear scale (script: `evaluation/scripts/contract-r4-solver-check.ts`).
- `evidence/eval/contract-sprint-01-r3/solver-check.json` — Round-3 solver run, including the 0 g/m² result for the wrongly named stack (`B1`) that this fix removes. This round's three anchors are identical to it value for value.
- `evidence/eval/contract-sprint-01-r2/solver-check.json` — Round-2 solver run. Its "row 2" label is wrong; the computation used the third row.
- `evidence/eval/slice-r2/gauge-autofit.json` — the 82.8 % pinned position the gauge check removes.
- `contracts/sprint-01.md`, `contracts/slice.md`, `design/direction.md`, `design/ux-contract.md` — read in full or at the cited lines.
- `src/lib/presets.ts` (line 19, the bundled example), `src/lib/glaser.ts`, `src/data/materials.ts`, `src/data/climates.ts` — read only, to build and solve the described stack.
- `evaluation/contract-review-sprint-01.md` (Round 3, as read before this rewrite), `evaluation/bugs.md` — the defect and the open items.
