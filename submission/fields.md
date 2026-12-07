# Devpost submission fields — STEM for Tomorrow 2026

One final value per field, ready to paste. The single outstanding item is the YouTube video link, which only a human can supply.

## Project name
Wall Verdict

## Elevator pitch
Wall Verdict tells you which month an insulated wall build-up gets wet inside, where the water forms, and whether it dries out — solved in your browser, free, with nothing to install.

## Tracks & Prizes
- Primary track: Mathematics & Physics ("computational modeling, mathematical visualization, simulations").
- Secondary track: Environmental Science & Sustainability ("climate solutions, sustainable development").
- Also eligible for Open Innovation (Grand Prize / 2nd / 3rd) and the special awards (Excellence in Science & Mathematics, Social Impact Award). No sponsor tool is required by this hackathon.

## About the project

### Inspiration
People insulate the inside of old solid walls and only discover the mistake years later, when a lining comes off and there is black mould behind it. A homeowner on a public building forum described opening a wall "to run some conduits" and finding "mold on the plastic under the drywall". The free browser tools that exist either fix the indoor conditions so you cannot change them, or stop at a single winter design condition and say so; the tools that do the monthly work properly sit behind a licence, an install, a demo meeting or a trial. We wanted the monthly answer — which month, which layer boundary, how much, and does it dry — reachable in one click with nothing to install.

### What it does
Open the live URL and an example wall is already drawn in section: 275 mm solid brick, 50 mm internal wood-fibre board, 12.5 mm plasterboard, room at 20 °C and 60 % RH. Press "Check this wall, month by month". The answer is a sentence about your wall: which months push it past condensing, at which layer boundary, how much water is trapped against how much the assembly can dry over the year, and whether the inside surface clears the published mould-risk screen (fRsi ≥ 0.75 and Tsi ≥ 15 °C). Three linear gauges show condensation, drying and surface mould on honest scales with printed endpoints. A 12-month strip marks each month wet, drying or dry. You can change any thickness, swap any of 17 cited materials, move the insulation to the outside face, add the un-insulated baseline, or type your own twelve months of outdoor weather and re-solve offline. "Show worked equations" prints every number with its formula and this build-up's values substituted. "Copy the report" gives plain text with every λ, μ and its source, the standard named and the limitations stated.

### How we built it
A TypeScript + React single-page app built with Vite and tested with Vitest; all drawing (section, gauges, month profile) is hand-written SVG and HTML/CSS, deployed to Vercel. The physics is implemented from scratch in the browser: series heat resistance and U-value per ISO 6946, and the monthly Glaser vapour-diffusion method of BS EN ISO 13788 (section 6), solved once per month against a published climate of monthly means, with condensation summed where the vapour-pressure line crosses saturation at a layer boundary. The surface screen compares fRsi and the coldest inside-surface temperature against the fixed UK government R1_M10 thresholds. There is no model call and no backend: every solve runs offline in the page. The 2–5 minute demonstration video was assembled with Remotion from live captures of the deployed app.

### Challenges we ran into
Published design values genuinely disagree between sources — the same named brickwork appears with different conductivity and vapour resistance on different free tools — so we refused to present any single number as the truth: every material row in the picker prints its own manufacturer or published source, and anything we could not cite was left out rather than approximated. Making the gauges honest was harder than making them pretty: an early version compressed very different totals onto one another, so we rebuilt them as single linear scales with printed endpoints and the limit tick at zero. Fitting the drawing, the three layer rows and the primary action above the fold at 1366x625 and 390x760 took several layout passes. And because the method is one-dimensional and steady-state, we had to state plainly what it cannot tell you (no moisture storage, no rain, no junctions) instead of letting the interface imply more.

### Accomplishments that we're proud of
137 unit tests (Vitest) pass, covering the solver against a published worked example, the gauge scales, input validation, the custom-climate draft and the report text. The app runs entirely in the browser: zero external network requests at runtime, zero stored keys, and every solve works offline. Every material number in the picker (17 materials) carries its own published source printed beside it. The climate tables are the BRE IP 2/05 published long-term monthly means, labelled example data everywhere; the mould-risk thresholds are quoted from the UK government R1_M10 research summary under the Open Government Licence; the worked-method reference is Physibel B19. Independent evaluation of the finished build passed with zero open high-priority defects.

### What we learned
A screening tool earns trust by naming its limits, not by hiding them: the sentence "it is a screening flag, not a WUFI result and not a building-control approval" appears on the result screen and in the copied report. Showing the working (substituted equations, per-layer sources) made the numbers checkable by a sceptical reader, which mattered more than any visual polish. And honest scales — one linear axis, printed endpoints, the limit tick where it really is — communicate risk better than a dial that flatters the result.

### What's next
Future work, not claimed as built: transient hygrothermal simulation with moisture storage and rain (WUFI-grade), more climate datasets and moisture-design years, junction and thermal-bridge (psi) values from a two-dimensional method, and saving or sharing a build-up by link.

## Acknowledgments
Built with the Qoder CLI; AI coding and evaluation models include Efficient, Sonus, Qwen3.8-Max and GLM-5.4, which assisted the research, build and evaluation pipeline. Open-source packages: React, TypeScript, Vite, Vitest, Lucide (icons), Remotion (video assembly) and Fontsource (self-hosted Fraunces, Public Sans and Spline Sans Mono). Public worked-method reference: Physibel, "Introduction to the Glaser method" (B19). Climate means: BRE IP 2/05, Table 2. Surface-mould thresholds: UK government research summary R1_M10, under the Open Government Licence. Material numbers come from the cited manufacturer datasheets and published tables listed beside each row in the app (Wienerberger, STEICO, Rigips and others). The demonstration video opens with a brickwork photograph by John S Turner, licensed CC BY-SA 2.0 (attribution recorded in demo/remotion/public/attribution.json). No pre-existing project code was submitted as new work; everything above was produced during the hackathon period.

## Built with
TypeScript, React, Vite, Vitest, SVG, HTML/CSS, Vercel, Remotion

## Try it out
- Live: https://stem-for-tomorrow.vercel.app
- Code: https://github.com/Georgefifth/wall-verdict
- Judge instructions: Open the live URL — an example wall is already loaded, no login or key needed. Press "Check this wall, month by month" and read the verdict and the three gauges. Then try "Same wall, insulation outside" to compare, or "Customise monthly weather" and change January to re-solve offline.

## Video
TODO(human): Upload submission/assets/demo.mp4 (146.3s) to YouTube (unlisted or public) and paste the watch URL here.

## Image gallery
| File | Caption (max 140 chars) |
|---|---|
| submission/assets/thumbnail.png | Wall Verdict: an example wall in section, its three cited layers, and the plain-language verdict one click later — 1347.8 g/m² trapped. |
| submission/assets/gallery-01-landing.png | Landing at 1366x625: the loaded example wall drawn in section, three cited material layers, and the one primary check button. No login. |
| submission/assets/gallery-02-verdict-gauge.png | Solved result: plain-language verdict, linear condensation gauge (1347.8 g/m²), drying and surface-mould gauges, and the 12-month strip. |
| submission/assets/gallery-03-custom-weather-equations.png | Custom weather: January set to −5 °C flips to custom climate (2011.1 g/m²), with worked equations substituting R, U, fRsi, Tsi and sd. |
| submission/assets/gallery-04-comparison.png | Side by side: Example wall (1347.8 g/m²) vs the same wall insulated outside (0 g/m²) vs the un-insulated baseline, in the same weather. |
| submission/assets/gallery-05-report-sources.png | Plain-text engineering report and per-layer cited sources, beside the same app at 390x760; all 17 picker materials carry a citation. |

## Notes for judges (private)
No credentials are needed; the app is fully client-side. Known limits are stated in-product and in the copied report: one-dimensional steady state per month, no moisture storage, no rain, no junctions; a screening flag, not a building-control approval. Start with the live URL and the single primary button.
