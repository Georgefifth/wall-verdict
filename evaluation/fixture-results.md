# Fixture results — real observed output (never softened)

Frozen expectations: `evaluation/fixtures.md` (Case 4 carries a disclosed, dated correction block).
Runners: `src/lib/fixtures.test.ts` via `npx vitest run` (deterministic, real `glaser`/`input`/`uvalue`
solver) → observed values in `evidence/slice/fixture-runs.json` (run_at 2026-12-07T22:27:35Z, Stage 5
prep re-run against the Sprint-01 build with P3 aria-expanded + focus fixes applied);
`evaluation/scripts/fixture-live.mjs` (Playwright against the deployed build
https://stem-for-tomorrow.vercel.app) → `evidence/slice/fixture-live.json` (run at
2026-12-07T18:13:27Z, before the final redeploy; the redeploy changed only drying-gauge scale
geometry, not any verdict, U-value or refusal).

## Stage 5 prep re-run (2026-12-08)

`npx vitest run src/lib/fixtures.test.ts`: 6/6 PASS. The P3 fixes applied in this session
(`aria-expanded` on "Edit weather", focus into January temperature field on open) are UI-only and
do not affect the solver. All observed values below are unchanged from the prior run.

| Fixture | pass/fail | what happened |
|---|---|---|
| case 1 | pass | Interface temps [0.23, 1.93, 19.15, 19.26] °C within ±0.2 of published [0.2, 1.9, 19.1, 19.3]; U=0.2841 within ±0.005 of 0.284; condensing interface [1] = brickwork/mineral wool; vapour hull ≤ saturation at every node |
| case 2 | pass | 12 months solved; U=0.5597 within ±0.08 of WUFI reference 0.548; condensed 3630.1 g/m²; drying 8329.6 g/m²; retained 0; wet months Jan–Apr, Nov–Dec; fRsi 0.927; min Tsi 18.9 °C; mould pass true |
| case 3 | pass | 6 layers accepted and solved; U=0.2259 within ±0.08 of WUFI reference 0.234; condensed 170.0 g/m²; retained 0; wet months Jan, Feb, Dec; fRsi 0.971; min Tsi 19.6 °C; mould pass true |
| case 4 | pass (corrected criterion); fail (original frozen criterion) | Original criterion NOT met: condensed 0.0 g/m², wet months []. Corrected criterion met: winter interface gaps to saturation — Feb 36.0 Pa, Jan 44.0 Pa, Dec 90.5 Pa (3 months < 100 Pa), Nov 177.8 Pa; fRsi 0.926; min Tsi 15.2 °C |
| case 5 | pass | Condensing interfaces [1, 3] = brickwork/cavity and membrane/batts; interface temps [6.18, 6.89, 7.71, 7.72, 19.22, 19.40] °C; U=0.3284. Deviation: published screen also lists condensation within cavity and batts layers; this 1-D run flags 2 of 4 published interfaces |
| case 6 | pass | `validateInput` returns exactly one error, field "humidity": "That humidity is above where this screening tool is valid (up to 90 %). A wall in a wet room needs a specialist assessment." |

## Summary table

| Fixture | verdict | observed (exact) | source URL |
|---|---|---|---|
| 1 Physibel B19 | PASS | interface temps [0.23, 1.93, 19.15, 19.26] °C vs published [0.2, 1.9, 19.1, 19.3] (all within ±0.2); U = 0.2841 vs 0.284 (±0.005); condensing interface [1] = brickwork/mineral wool; vapour hull [549.5, 701.8, 1037.9, 1373.9] Pa ≤ saturation [620.7, 701.8, 2216.5, 2232.2] Pa at every node | https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf |
| 2 SRE Wall Type 1 (deterministic) | PASS | 12 months solved; U = 0.5597 vs WUFI reference 0.548 (band ±0.08); condensed 3630.1 g/m²; drying capacity 8329.6 g/m²; retained 0 g/m²; wet months Jan, Feb, Mar, Apr, Nov, Dec; fRsi 0.927; min Tsi 18.9 °C; mould pass true | https://docs.planning.org.uk/20251107/28/T45WB7TYGB700/035nnrrw3jzn3l94.pdf |
| 2 SRE Wall Type 1 (live build) | PARTIAL — U deviation recorded | four layers entered, verdict rendered: "November to April: water forms between the lime plaster and the blown glass mineral wool, and it dries out again within the year."; wall auto-renamed "Custom wall"; live U = 0.498 W/m²K vs deterministic 0.5597 — the frozen "same U to ±0.001" is NOT met, cause: the live picker only offers the catalogue blown mineral wool (λ 0.034, Knauf Supafil 034); the published λ 0.04 cannot be entered through the UI, so the live wall is not the same wall | same |
| 3 SRE Wall Type 4 (six layers) | PASS | 6 layers accepted and solved; U = 0.2259 vs WUFI reference 0.234 (band ±0.08); condensed 170.0 g/m²; retained 0 g/m²; wet months Jan, Feb, Dec; fRsi 0.971; min Tsi 19.6 °C; mould pass true | https://docs.planning.org.uk/20251107/28/T45WB7TYGB700/035nnrrw3jzn3l94.pdf |
| 4 SPAB wood-fibre retrofit | PASS on corrected criterion; original frozen criterion NOT met | condensed 0.0 g/m², retained 0.0, wet months [] → original expectation ("condensation at the masonry/wood-fibre interface in at least one winter month") NOT met. Corrected criterion met: winter interface gaps to saturation — February 36.0 Pa, January 44.0 Pa, December 90.5 Pa (3 months < 100 Pa), November 177.8 Pa; fRsi 0.926; min Tsi 15.2 °C. See correction disclosure below | https://www.spab.org.uk/sites/default/files/documents/MainSociety/Advice/SPAB%20Hygrothermal%20Modelling%20Report%2031.pdf |
| 5 AMBA negative (condensation-positive wall) | PASS | condensing interfaces [1, 3] = brickwork/cavity and membrane/batts boundaries; interface temps [6.18, 6.89, 7.71, 7.72, 19.22, 19.40] °C; U = 0.3284. Deviation recorded: the published screen also lists condensation "Yes" within the cavity and batts layers themselves; this 1-D run flags two of the published interfaces, not all four | https://australianmodernbuildingalliance.org.au/images/amba/resources/Condensation_control_in_energy_efficient_Australian_residential_buildings_Info-8.pdf |
| 6 95 % RH refusal (deterministic) | PASS | `validateInput` returns exactly one error, field "humidity": "That humidity is above where this screening tool is valid (up to 90 %). A wall in a wet room needs a specialist assessment." | constructed on the Physibel case, authorized by contracts/slice.md:132-135 |
| 6 95 % RH refusal (live build) | PASS | refusal panel rendered with the same validity explanation plus the concrete next step; `.verdict-sentence` count = 0 — a refusal, not a result | same |

## Case 4 — correction disclosure (required by the frozen file)

The originally frozen criterion equated the published WUFI finding of 80–87 % interface RH (below
saturation) with Glaser condensation. An exploratory run predicted no condensation anywhere in the
year, so the criterion was mis-specified and was corrected in `evaluation/fixtures.md` BEFORE
results were recorded (dated correction block, 2026-12-08): the directional analogue is
near-saturation, not condensation. Both criteria are reported above with the exact observed
margins; no observed number was altered. `evidence/slice/fixture-runs.json` records
`originalExpectationMet: false`.

## Case 2 live deviation — what it means

The live editor is a picker over the cited catalogue; it has no free-entry λ/μ, so a published wall
whose mineral wool λ (0.04) differs from the catalogue entry (0.034) cannot be reproduced exactly
in the live build. The deterministic runner constructs the published λ directly and is the
authoritative comparison. The live check still proves: four-layer entry works, the verdict
renders, the wet-month span (Nov–Apr) matches the deterministic wet months, and the auto-rename
to "Custom wall" works. The ±0.001 U expectation is recorded as NOT met rather than reworded.
