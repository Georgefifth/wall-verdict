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
| Wall calculations follow the monthly Glaser method of BS EN ISO 13788; it is a screening flag, not a WUFI result and not a building-control approval. | `src/lib/glaser.ts` | file |
| U-values are an ISO 6946 series calculation, printed with no regulatory pass/fail. | `src/lib/uvalue.ts` | file |
| The example climate tables are the BRE IP 2/05 published long-term monthly means, not live weather. | `src/data/climates.ts` | file |
| The surface-mould thresholds are quoted from the UK government research summary R1_M10 under the Open Government Licence. | `src/lib/report.ts` | file |
| Public worked-method reference: Physibel, "Introduction to the Glaser method" (B19). | `src/lib/report.ts` | file |
| Every material number in the picker (17 materials) has its own published source printed beside it. | `src/lib/presets.ts` | file |
| The custom monthly weather editor validates ranges, re-solves offline, resets to the preset in one click and prints "Custom monthly climate" with all twelve monthly pairs, marking edited months. | `npm run test -- src/lib/climate.test.ts` | cmd |
| The worked-equations panel prints substituted R = d/λ, R total, U, fRsi, Tsi from the named coldest month and per-layer sd = μ·d at the worst condensation month. | `npm run test -- src/lib/equations.test.ts` | cmd |
| The condensation gauge is one linear scale with printed endpoints and the limit tick at zero. | `npm run test -- src/lib/gauge.test.ts` | cmd |
| 137 unit tests (Vitest) pass. | `npx vitest run` | cmd |
| The app runs entirely in the browser: zero external network requests at runtime, zero stored keys, and every solve works offline. | `evidence/premortem.md` | file |
| The app is live at https://stem-for-tomorrow.vercel.app | `https://stem-for-tomorrow.vercel.app` | url |
| AI coding agents (models include qwen3.8-max and GLM-5.4) assisted the build via the Qoder CLI. | `STATE.md` | file |
