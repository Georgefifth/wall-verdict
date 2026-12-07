# Claims ledger

Every number, benchmark, accuracy figure or "works with X" statement in the README, the Devpost text
or the video narration must have a row here. `python3 scripts/audit_claims.py` runs the evidence.
If you cannot write a row, you cannot make the claim.

Kind is one of: `cmd` (command that must exit 0), `file` (path that must exist), `url` (must return 200).

| Claim (exactly as written in public copy) | Evidence | Kind |
|---|---|---|
| Wall calculations use a TypeScript implementation of series heat resistance and monthly Glaser vapour diffusion, not a transient hygrothermal simulation. | `src/lib/glaser.ts` | file |
| The text report names each layer's conductivity, vapour resistance factor and source, with the climate and screening limitations. | `npm run test -- src/lib/report.test.ts` | cmd |
| Invalid thicknesses and room conditions are refused without changing the draft inputs. | `npm run test -- src/lib/input.test.ts` | cmd |
| The two example climate tables are published long-term monthly means, not live weather or moisture-design years. | `src/data/climates.ts` | file |
| The surface screen uses fixed fRsi ≥ 0.75 and Tsi ≥ 15 °C thresholds; it is not a humidity-dependent mould model or construction approval. | `src/lib/report.ts` | file |
