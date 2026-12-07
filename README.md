# Wall Verdict

Wall Verdict is a browser tool that tells you in plain language whether a wall build-up traps water or risks black mould — month by month, using the monthly Glaser method of BS EN ISO 13788 (heat conduction and vapour diffusion through the layers, solved once per month against a published climate of monthly means). It is a screening flag, not a WUFI result and not a building-control approval.

Live: https://stem-for-tomorrow.vercel.app
Source: https://github.com/Georgefifth/wall-verdict

## See it work in ten seconds

1. Open the live URL — an example wall is already loaded.
2. Press “Check this wall, month by month”.
3. Read the verdict: which months get wet, where the water forms, how much, and whether the inside surface clears the mould-risk screen (fRsi ≥ 0.75 and Tsi ≥ 15 °C).

No account, no setup, no data of your own.

## Run it locally

Three commands:

```
npm install
npm run dev
npm run test
```

## What it checks

- **Interstitial condensation** — how much water forms and at which layer boundary, on one linear gauge with printed endpoints; the limit tick sits at zero.
- **Drying** — whether the wall dries out again within the annual cycle.
- **Surface mould risk** — fRsi and the coldest inside surface temperature against the fixed government thresholds.
- **U-value** — an ISO 6946 series calculation, printed with no regulatory pass/fail.
- **Worked equations** — “Show worked equations” prints every number on the sheet with its formula and this build-up's own values substituted: R = d/λ per layer, R total, U = 1/R total, fRsi, Tsi taken from the coldest month (named; an explicit line appears when the coldest month differs from the worst condensation month; sub-zero outdoor temperatures print as “20 °C − (−5 °C)”, never a double negative), and per-layer sd = μ·d at the worst condensation month — with plain words beside every symbol.
- **Custom monthly weather** — “Customise monthly weather” expands twelve month rows of outdoor temperature and relative humidity with validated ranges. The tag flips from “example data” to “custom climate”, the check re-solves offline, “Back to <preset>” resets in one click, and the copied report prints “Custom monthly climate” with all twelve monthly pairs, marking edited months.
- **Side-by-side comparison** — up to several build-ups in the same weather, each column equal to a fresh solve of that column's stack.

## Real data vs example data

- The example climate tables are the BRE IP 2/05 published long-term monthly means, labelled “example data” everywhere they appear — they are not live weather and not moisture-design years.
- Every material number in the picker (17 materials) has its own published source printed beside it; anything we cannot cite is left out rather than approximated.
- The surface-mould thresholds are quoted from the UK government research summary R1_M10 under the Open Government Licence.
- Public worked-method reference: Physibel, “Introduction to the Glaser method” (B19).

## Tests

137 unit tests (Vitest) cover the solver against published fixtures, the gauge scales, input validation, the custom climate draft (including every comparison column re-solved with the custom months), the worked-equation strings and the report text.

## License

MIT

## Acknowledgments

Built with the Qoder CLI; AI coding agents (models include qwen3.8-max and GLM-5.4) assisted the research, build and evaluation pipeline. Material numbers come from the cited manufacturer datasheets and published tables listed beside each row in the app; climate means from BRE IP 2/05; mould-risk thresholds from the gov.uk R1_M10 research summary; the worked-method reference is Physibel B19.
