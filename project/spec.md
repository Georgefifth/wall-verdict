# Spec: Wall Verdict

One sentence: Wall Verdict tells a homeowner retrofitting internal insulation which month their wall
build-up will get wet inside and whether it ever dries, using the monthly method of BS EN ISO 13788,
in the browser, with no account, no install and no API key.

## Users and stories

- As a homeowner about to line a solid brick wall from the inside, I want to see whether my chosen
  layer order traps moisture before the plasterboard is fixed, so that I do not pay for a tear-out in
  two winters. Accepted when the page names the month the wall condenses and the interface it condenses
  at, in plain words, for a stack of layers I edited myself.
- As the same homeowner, I want to compare my option against the alternative the forum told me to use,
  so that I can pick between them rather than guess. Accepted when two build-ups render side by side
  with a per-month pass or fail for each, and one of them clears a flag the other does not.
- As a small practice architect writing a build-up for a client, I want the material numbers and their
  source printed beside the verdict, so that I can defend the figure to a building-control officer.
  Accepted when every layer row shows λ, μ and a citable source, and the copied report repeats them.
- As a judge with no wall of their own, I want one obvious button that produces a real result instantly,
  so that I understand the product in ten seconds. Accepted when the page loads pre-filled and one click
  draws the twelve-month verdict in under a second, with no field to complete first.
- As a user who typed something impossible (a 4000 mm layer, 0 mm plasterboard, 120 % RH), I want the
  tool to refuse rather than compute nonsense, so that I trust the answers it does give. Accepted when
  the offending field is pointed at, the message says what is allowed, and the rest of my input survives.
- As a reader who has never heard of the Glaser method, I want to know what "condensing interface" means
  without leaving the page. Accepted when every technical term on screen is either avoided or explained
  in the same sentence it appears in, per `design/ux-contract.md`.
- As a user on a phone in a garage, I want the verdict readable at 390 px without sideways scrolling.
  Accepted when the month strip, the chart and the verdict line reflow and stay legible at 390x760.

## Core flow

Matches `project/brief.md`.

1. Land on a pre-filled example wall: 275 mm solid brick, 50 mm internal insulation, 12.5 mm
   plasterboard, inside 20 °C at 60 % RH, UK winter design outside.
2. Click "Check this wall, month by month" — the instant demo path. Nothing to type, no account.
3. Read the verdict: which months condense, at which interface, how much per month against the annual
   drying capacity, and whether the internal surface passes the mould threshold.
4. Edit the build-up: change a material from the sourced list, change a thickness in mm, add or remove a
   layer, or reverse the insulation order. The result re-solves.
5. Set the room conditions (indoor temperature and relative humidity) and pick a climate preset of
   published monthly means, labelled as example data on screen.
6. Add up to two more build-ups to compare the same question across three stacks side by side.
7. Copy a plain-text report that names the method, the threshold clause it is checked against, and the
   source of every material figure, to take to a builder or a professional.

## Product value

- Current workflow: today they read forum threads and copy a detail that "seems right"
  (https://www.greenbuildingadvisor.com/question/brick-house-insulation, 2017-12-29, an owner specifying
  stud plus 2 in polyiso plus mineral wool plus a smart membrane alone), abandon a free calculator whose
  locked inputs they cannot change ("the interior RH and Temp is set 30% and 70°F ( I didn't see a way to
  change)", https://www.greenbuildingadvisor.com/question/condensation-calculator-by-ci-construction-instruction,
  2022-03-29), or commission a paid report. Repeat the comparison by timing the same three questions
  against the nearest free screen (https://mosartgroup.com/tools/condensation-dew-point) and recording
  whether a month-by-month answer is reachable at all. The two free browser options that a homeowner finds
  today both answer for one winter design condition and both say so on the page: Ensign's calculator prints
  "Method per BS EN ISO 13788:2012. Single winter design condition, not monthly cycling." and Mosart's
  footnote prints "A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer
  drying and built-in moisture." Neither offers a second build-up to compare, and Ensign's first screen is
  six empty fields.
- Representative case: a 1930s mid-terrace owner with 215 mm rendered solid brick lines the two cold
  walls and must choose between 60 mm rigid foam plus plasterboard and 60 mm wood-fibre board plus lime
  plaster. Entered as build-up B (215 mm brick, 60 mm PIR, 12.5 mm plasterboard) and build-up C
  (215 mm brick, 60 mm wood-fibre, 12.5 mm lime plaster) against the un-insulated 215 mm brick +
  plasterboard baseline, at 20 °C / 55 % RH with the built-in UK monthly preset. This is a different
  stack, room condition and climate from the bundled example wall, so it exercises the editor rather
  than the preset.
- Required capabilities: edit an arbitrary layer stack (material from the sourced list, thickness in mm,
  order outside to inside, add and remove rows); set indoor temperature and relative humidity; choose a
  climate preset; run the twelve monthly solves; show per-month pass or fail with the failing month
  named; show the condensing interface on a profile chart through the build-up; show annual condensed
  quantity against available drying capacity; check internal surface temperature against fRsi >= 0.75 and
  Tsi >= 15 °C; show the ISO 6946 U-value; show λ, μ and the source for every layer; compare up to three
  build-ups; copy a text report. All of these are needed for the case above, so all are in the slice.
- Observable payoff: the owner leaves with a named month, a named interface and a choice between two
  build-ups, in about a minute and for free, where today the equivalent answer is a paid report or a
  guess. The claim is falsified if a judge entering their own stack cannot tell which option to install,
  or if every build-up returns the same hedge ("possible risk, consult a specialist") — a verdict that
  does not discriminate between clearly different stacks is a failure of this product, not a modest
  success.
- Next use or one-off payoff: the payoff lands in one session — the decision is made and the text report
  is pasted into an email to the builder or a forum thread, which is the follow-on use. A second use
  inside the same visit is the comparison column: the owner returns to it when the installer quotes a
  thinner board, edits one thickness and re-runs without starting over.

## Architecture

Smallest stack that runs on a judge's machine with no keys.

- Vite + React + TypeScript: a judge opens a public HTTPS URL, and `npm install && npm run dev` works on
  a clean machine. Runs in the browser. Chosen because it is the default, boring, fast-to-verify toolchain
  and the whole product is a single page.
- Solver in plain TypeScript modules under `src/lib/` (no numerics library): the monthly Glaser solve is
  series thermal resistance, linear temperature drop across the stack, saturation vapour pressure from
  the Magnus/Tetens equation, sd = μ·d diffusion, and a per-month crossing test. Written as pure functions
  so Vitest can assert against a published worked example. Runs in the browser.
- Vitest: unit tests for the physics, the input validation range and the report text. Runs on the command
  line, and is the evidence behind every accuracy claim in `project/claims.md`.
- Hand-rolled SVG chart, no chart library: the profile is three polylines across the layer stack with a
  hatched condensation zone, and exact control of the annotation matters more than a legend component.
  Runs in the browser. Zero extra bundle weight, and no library default styling to fight.
- Lucide React icons, one stroke width: the pipeline forbids model-drawn icons. Runs in the browser.
- Fonts bundled from `@fontsource` npm packages, not a Google Fonts CDN tag: the local run and the public
  URL must both work with no network dependency at runtime. Runs in the browser.
- No state server, no accounts, no database: the build-up lives in React state; the report is copied as
  text. Nothing third party.
- Vercel free-tier static deploy, zero environment variables: satisfies the rubric's "working prototype or
  live demonstration" plus our own probe requirement. Fallback if Vercel is unavailable: GitHub Pages via
  `gh`, same static output.

## Judge-runnability

- Public URL, no login: the deployed static site on a `https://` Vercel URL, recorded in
  `project/config.json` → `live_url`. No sign-in, no cookie wall, no API key prompt, no extension. First
  paint already contains a full answered example, so the judge sees the product before clicking.
- Local run: `npm install`, `npm run dev` (opens at `http://localhost:5173`), `npx vitest run`.
- Quality: `npx tsc --noEmit`.
- External services on the critical path: **none.** No weather API (climate is a built-in labelled table),
  no LLM, no analytics, no font CDN, no licence check. Quota risk is therefore zero, which is the point.
  If the deploy host is down during judging, the fallback is the same static bundle on GitHub Pages, and
  the repo ships `npm run dev` as a third path.

## Data

- Material property table: roughly 15 to 25 real wall materials, each row carrying λ (W/m·K), μ
  (vapour resistance factor), the density where the source gives it, the source URL and a re-use licence
  note. This table is Idea B's kill criterion from `project/ideas.md`, so it is verified before the UI is
  trusted, and the verification log with verbatim quotes and failed URLs lives at
  `evidence/research/material-properties.md`. Any material we cannot source is dropped from the picker
  rather than approximated; the tool only offers materials it can cite.
  Status after the Stage 2 pass (2026-12-07): coverage looks solvable — two independent openly published
  λ-plus-μ sets were read in full (18 materials on the Ensign calculator page, 16 on the Mosart screen), an
  official EOTA assessment document supplies μ = 1 for loose mineral wool with its test chain named
  ("determined in accordance with EN 14064-1 (µ = 1 by using EN ISO 10456 instead of EN 12524)"), and a
  Crown-copyright Open Government Licence publication is available for the threshold side. Licensing is
  **not** yet solved: a vendor web page grants no re-publication right and the IES table says "All rights
  reserved", so Stage 3's first task is one datasheet per row. The pass also produced a design rule, not
  just a table: the same named material carries different published values (brickwork outer leaf λ 0.77 μ 10
  versus λ 1.000 μ 25 across two free tools), which is why every row prints its own source.
  Status after the same-day provenance audit (`evidence/research/material-properties.md` §6): a research pass
  claimed eleven verified datasheet rows, and **none of its URLs survived re-fetching** — six returned
  404/403, and the three Warmcel documents actually found by crawling the vendor site (DoP, ETA, technical
  data sheet) are office-scanner image PDFs whose text layer extracts to zero characters. The one openly
  hosted λ-plus-μ set that matters, Physibel's free reproduction of EN 12524 Tables 1–3, extracts as prose
  only: the tables are images, and this host has no OCR. So the licence half of the kill criterion is still
  open, with a named blocker: **either an OCR step (a vision-capable session, or `tesseract-ocr` installed by
  the human) or a table built only from sources that publish the numbers as HTML text.** Quoting a single
  declared value with its URL remains ordinary citation; lifting a whole EN 12524 table out of a brochure
  does not. One value in the representative case is explicitly **not yet safe**: λ 0.16 W/m·K has been
  published for "wood fibre" in generic tables, but that is solid softwood, not insulation-grade board
  (Ensign prints "Wood fibre board, medium density (λ 0.07, μ 4)"; IWA boards declare λD 0.036–0.050). At
  60 mm that is a factor of ~3 in layer resistance and it can flip the comparison verdict, so the wood-fibre
  row must be pinned to a named product with a declared λD and μ before the UI is trusted.
- Derived constants: the mould threshold (fRsi >= 0.75, Tsi >= 15 °C, with the definition
  fRsi = (Tsi − Te) / (Ti − Te)) is quoted verbatim from the Open Government Licence research summary
  https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf,
  which supplies thresholds and not material data. Its sibling publication
  https://assets.publishing.service.gov.uk/media/5d25e28ced915d690a4f09b9/R7_M5_Current_guidance.pdf was
  read in full and confirms the gap: it states "there is no definition of 'high' or 'low' vapour resistivity
  in BS 5250 (2011)" and contains no material numbers at all.
- Climate presets: a small built-in table of published monthly mean indoor-outdoor conditions for one or
  two reference climates, labelled on screen as example data, never presented as the visitor's live
  weather. Any month we cannot cite is not shipped.
- Calculation reference values: a published worked Glaser example used as a test fixture, plus a
  hand-computed two-layer wall asserted in a unit test. The best candidate read so far is
  https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf, which fixes the case
  precisely ("a brick wall with interior insulation", outdoors "0°C and relative humidity 90 %", indoors
  "20°C and relative humidity 60 %") but keeps its interface-by-interface numbers in a spreadsheet and
  GLASTA data files that this pass did not locate; two open-repository candidates are recorded in
  `evidence/research/material-properties.md` for Stage 3. The licence-independent fallback already written
  into `contracts/slice.md` is the identity fRsi = 1 − U·Rsi, which gives fRsi 0.909 and Tsi 18.2 °C for
  U = 0.7 W/m²K with Rsi = 0.13 m²K/W at 20 °C inside and 0 °C outside.
- Nothing about the user is stored, sent or logged. No localStorage persistence is required for the slice;
  the copyable text report is the output artifact.
- Real-input fixtures for `processes_user_input` (five or more, at least one negative, each citing a
  public source) are written in Stage 3/4 to `evaluation/fixtures.md` with results in
  `evaluation/fixture-results.md`, as gate 5 requires.

## Risks

| Risk | Likelihood | Mitigation | Cut line |
|---|---|---|---|
| Not every λ and μ row can be sourced with a re-usable licence | Medium-high, and now with a named blocker: the obvious declarations are scanned image PDFs and the open EN 12524 reproduction is images too, with no OCR on this host | Source row by row from HTML-published declarations and manufacturer PDFs that carry a text layer; use the free tools' tables only as cross-checks; add an OCR step (vision session or `tesseract-ocr`) only if the human approves it; drop unsourcable materials | Per `AGENTS.md` rule 7, if the core set cannot be sourced, the whole idea is cut: code, README, claims and video |
| Solver cannot reproduce a published worked Glaser example within tolerance | Medium | The Physibel basic case is fixed and citable; two open-repository candidates remain to read, plus the hand-computed two-layer fixture and the licence-independent fRsi = 1 − U·Rsi identity | Ship only the surface-mould and U-value verdicts (ISO 6946 plus fRsi) and remove every condensation claim |
| A free browser Glaser calculator already exists, so an innovation claim is false | High if careless | Ensign's page names ISO 13788 and runs client-side today; our copy therefore claims only the monthly cycling, the mould check, the comparison and the printed sources, all of which its own text concedes it lacks | Lead with the decision the design-day tool cannot give (which month, how much, does it dry) rather than with "first in the browser" |
| The verdict reads as a hedge ("might get damp, ask a specialist") rather than a decision | Medium | Verdict must name a month, an interface and a quantity; the comparison column must be able to show one build-up clearing another | Cut the multi-build-up comparison and deepen the single-build-up month strip |
| Judges do not know what a Glaser diagram is, so ten-second clarity fails | Medium | Plain-language glossary in `design/ux-contract.md`; every term explained where it appears; verdict sentence in everyday words above the chart | Add an annotated "how to read this" state to the chart, drawn from the same data |
| Twelve months times three build-ups is too dense at 390 px | Medium | Month strip collapses to a compact segmented bar with the worst month expanded; one column per stack, stacked vertically | Drop the third comparison slot on mobile and cap at two |
| Claiming ISO 13788 conformance we cannot make (the standard is paywalled) | High if careless | We cite the method by name and quote thresholds from an OGL government summary; we never reproduce clause text we did not licence, and we print our limitations on the result screen | Restate copy as "the monthly Glaser method as described in a public government research summary" |
| Method over-claim: 1-D steady state per month is not WUFI | High if careless | Limitation line prints on the result screen beside the verdict, in the incumbent's own honest style | Nothing to cut; the limitation is the product's honesty claim |

## Sponsor tool plan

None. `project/config.json` → `sponsor_tech` is empty and the rules page places no obligation on any
sponsor product ("Participants may use any programming language, framework, software, or appropriately
licensed development tool").

## Out of scope

- 2-D thermal-bridge and junction psi values. BS EN ISO 13788 is one-dimensional, so a 1-D tool cannot
  honestly produce a junction result; we say so instead of faking one.
- Transient hygrothermal behaviour: capillary moisture storage, diffusion-dependent storage functions,
  built-in construction moisture. This is a monthly steady-state screen, explicitly not a WUFI result.
- Driving rain, wind-driven pressure, air leakage and live weather. No meteorological API.
- Structural load, fire, acoustic and ventilation calculation, and anything reading as building-control
  approval or professional sign-off.
- Price, U-value optimisation, payback and carbon modelling. U-value appears only because ISO 6946 falls
  out of the same layer resistances.
- Accounts, saved walls, PDF export, multi-user sharing and server-side anything. A copyable text report
  covers the hand-off.
