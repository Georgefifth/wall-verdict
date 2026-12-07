# Design direction: Wall Verdict

Chosen with `python3 scripts/pick_direction.py --domain "building physics wall insulation condensation
calculation engineering report" --seed stem-for-tomorrow`, then adapted. Base direction id:
**`swiss-signal`** (the other two offered were `warm-workbench`, a dark pro-tool canvas, and the wildcard
`greenhouse`). Recorded with `python3 scripts/pick_direction.py --record swiss-signal`.

## Direction

**"The calculation sheet."** Three adjectives: **legible, auditable, calm.** A first-time visitor should
feel, inside three seconds, that they are looking at a piece of building-physics paperwork a professional
would sign — a warm paper document with a dimensioned wall section on it, where one red hatch means
"this is where your wall gets wet" — and not at a dashboard, a marketing calculator or an AI demo.

## Palette

Real colours, each with a job. Compiled into `design/tokens.css`.

- Canvas (the paper the whole sheet sits on): `#F4F1EA` — warm drawing-paper. Never used behind body copy
  inside a card; cards are the lighter surface.
- Surface (cards, the build-up table, the result sheet): `#FCFBF8` — used for every panel that a user
  reads or edits. Never used as the page ground, so panels stay distinguishable from it.
- Sunken / plot ground (chart field, striped table rows, code-like report block): `#EAE5DA`.
- Ink / primary text: `#1B1A17` — all body and heading text, and the fill of the primary action pill with
  `#FCFBF8` as its label colour. Never used as a large background area.
- Muted text (units, helper lines, source URLs, the saturation-pressure reference curve): `#6C675C` —
  measured 4.99:1 on canvas, above the 4.5:1 bar, so it is legal for real text and not only decoration.
  Never for a value the user must act on.
- Hairline rule (row separators, chart gridlines, decorative edges): `#DDD7C9` — 1 px only. Never for an
  input border: too low in contrast for a control to read as interactive.
- Control edge (input and button outlines, focus-adjacent strokes): `#8C8676` — 3.2:1 on canvas, so a
  field visibly looks like a field.
- Accent (primary action fill, selection, links, focus ring, and the actual-vapour-pressure curve):
  `#14516B` — deep steel blue, 8.4:1 against its own white label and 7.7:1 as text on canvas. One accent,
  and it always means "interactive or moisture". Never used for a pass/fail state.
- Pass (a month or check that clears its threshold): `#2F6B45`.
- Watch (within the method's own tolerance of a threshold, or a flagged Category 4 note): `#8A5A12`.
- Fail / damp (a condensing month, a mould-threshold breach, the hatched wet interface): `#A8322A` — the
  only colour permitted to mean risk. 5.9:1 on canvas, and never used alone: it always carries a word and
  an icon.
- Data, heat (the temperature line across the build-up): `#B45309`.
- Selection tint (the current layer row, the active build-up column): `#E4EBF0`.

## Fonts

Two reading faces plus a data face, all bundled from npm `@fontsource` packages so nothing is fetched at
runtime.

- Display: `Fraunces` — the product name, the one-line headline, the verdict sentence and the month-strip
  number. A variable serif with real optical size and a soft, printed feel: it says "report", not
  "startup". Weight 600 to 700 for headings; never used below 20 px.
- Text and UI: `Public Sans` — every label, input, button caption, table cell and paragraph. Chosen for
  its plain, extremely legible lowercase forms; it is the voice of the label, not of the brand.
- Data (numbers, units, the copied text report): `Spline Sans Mono` with tabular figures — used only for
  λ, μ, mm, °C, %, W/m²K, sd and the report block. Never for sentences.
- Stacks carry graceful fallbacks (`Fraunces` then `Georgia`, `Public Sans` then a neutral sans,
  `Spline Sans Mono` then any monospace) so a font load failure degrades, it does not break.
- Size scale: body 17 px (16 px floor, never below 14 px for readable text), small 14 px, label 12 px
  floor, section heading 22 px, verdict sentence 26 to 32 px, display headline 40 px desktop / 30 px
  mobile. Line height 1.5 for prose, 1.15 for the serif display.

## Layout archetype

One scrolling calculation sheet, max width 1180 px, centred, in three horizontal bands separated by
whitespace and a single hairline rather than by boxes:

1. **Build-up band (the input is also the drawing).** A two-column row: on the left, the wall drawn in
   section to scale, outside face on the left and room on the right, each layer a real band whose height
   is its thickness; on the right, the layer table sharing exactly those rows — material picker, thickness
   in mm, λ, μ, and a source link. Editing a row redraws the section, so cause and effect are on one
   screen. The room and outside conditions sit above the table as two short labelled fields.
2. **Verdict band (the answer, before the proof).** The single verdict sentence in
   `Fraunces` at 26 px, then the verdict sub-line (how much water the year traps against
   what the wall can dry out, and the mould result), then the limitation line printed
   directly under that sub-line — one plain line inside the panel, not in a footer and
   not below the fold, because the tool states what it cannot do beside the answer. Only
   then the twelve-month strip: twelve equal cells, one per month, filled only where the
   wall condenses, the worst month outlined and named. Below that, the profile chart with
   its three curves and the hatched crossing, then the four numbered checks
   (condensation, drying capacity, surface mould, U-value), each printed with the clause
   it is checked against.
3. **Comparison band.** Up to three sheets as vertical columns under one heading, each
   with its own twelve-month strip on the shared month row, so the difference is visible
   without reading numbers.

The single primary action, **"Check this wall, month by month"**, sits at the right end of the layer table
as an ink pill, is the only filled dark button on the page, and is repeated as a sticky full-width pill at
the bottom of the sheet on mobile. Everything else is an outlined pill or a plain text link.

## Signature element

**The section drawing doubles as the input, and the damp wedge breaks it.** Each layer is a rectangle
whose height is `thickness / total thickness`, labelled with its mm on a real dimension line, with
material-identifying fills drawn as SVG patterns rather than illustration (brick as a running-bond hatch,
food-free flat tints for insulation, a thin double rule for board). When the solve says the wall
condenses, a small `#A8322A` hatched wedge is stamped at that exact interface, with a leader line to the
words "gets wet here — January, between the insulation and the plasterboard". One red mark on a calm
paper sheet: that is the frame a judge remembers, and it is generated from the computed interface
position, not drawn by hand.

## Why this fits the user

The primary user is deciding whether to spend four thousand pounds on an internal insulation job, often
standing in a cold room with a tape measure, sometimes on a phone, sometimes emailing the result to a
builder the same evening. They are not a building physicist, and they are being asked to trust a
conclusion about a wall they cannot see inside. A warm paper ground with a printed-feeling serif and
tabular figures looks like the documents they are already trying to obtain (a government research summary,
a manufacturer datasheet, a consultant's report), which makes the verdict credible enough to act on, and
printable or screenshot-able into an email. Thin rules instead of heavy cards keep the numbers adjacent to
their sources, because the thing they actually need is to audit one line, not to browse a dashboard. One
reserved red carries the entire emotional weight of the page: it is the answer, not a decoration.

## Visual priority at 1366x625 and 390x760

**First state, desktop 1366x625.** The headline and one-sentence purpose occupy the top-left; the section
drawing and the pre-filled layer table with its ink pill must both sit fully above the fold, since the
fold in this archetype is where editing begins. Secondary actions ("Add a layer", "Compare another
build-up", "Use your own wall") stay as quiet outlined pills below and to the right of the primary pill.
Nothing scrolls horizontally; the verdict band is allowed below the fold because the click that produces
it is visible.

**Result state, desktop 1366x625.** The verdict sentence, the verdict sub-line with the
limitation line printed directly under it, and the twelve-month strip must be the first
things in view after the click, so the chart's scroll position is pinned to the top of
the verdict band; the profile chart, the four checks and the sources follow on scroll.
The red condensing month and the verdict words, not the chart, are what should catch the
eye first.

**First state, mobile 390x760.** The headline, the one-sentence purpose, the pre-filled section drawing at
its narrow aspect and the ink pill must be visible without scrolling; the layer table collapses to one row
per layer with the mm input and the verdict-relevant numbers stacked, and λ/μ with sources fold into a
"Where these numbers come from" disclosure. Primary pill becomes sticky at the bottom, thumb-reachable.

**Result state, mobile 390x760.** The verdict sentence, then its sub-line with the
limitation line directly under it, inside the Verdict panel with no click and no
disclosure; then the twelve-month strip as a wrapped 4x3 grid of month cells with the
failing month first; the chart scales to 358 px wide with the axes kept at 12 px minimum
and the hatched wedge still legible. The comparison band stacks one build-up per screen
with a segmented control, rather than three unreadable columns.

## What this is not

- Not a dark pro-tool canvas. A warm near-black editor with a floating palette would be the Figma-shaped
  default answer for "engineering tool", but this sheet is read in daylight, in a cold room, and
  screenshotted into an email to a builder — and a dark ground muddies which of three curves is the danger
  line. Rejected outright; `## Why dark` is therefore deleted rather than argued.
- Not an analytics dashboard: no tile grid of summary cards, no left navigation chrome, no translucent
  panels, no sparkline row, no drop-shadow soup. The page has one subject (a wall), so it reads as one
  document.
- Not a friendly consumer calculator: no mascot, no hand-drawn illustration, no pastel gradient, no emoji,
  no rounded-blob hero. The taste bar in `taste/mine/mine.md` calls that "a baby drawing", and a hedged,
  cute page would destroy the authority a build decision needs.
- Not an academic paper or a LaTeX reprint: no justified wall of serif text, no numbered section headings
  as decoration, no small-caps jargon. Typography borrows the *credibility* of a technical document, not
  its density.
- Not a generic green sustainability site: the eco palette of leaf greens and beige (the `greenhouse`
  wildcard) is rejected because the product's subject is moisture risk, not environmental imagery, and a
  decorative leaf would be exactly the "decoration instead of interface" the taste bar forbids.

## Lessons carried from earlier builds (`scripts/benchmark_ux.py history`)

Three measured lessons from prior hackathon evaluations shape this layout rather than being decoration:

- **Payoff above the growing content** (from `build4all`, where moving the summary above a 30-row trace
  took the end-of-task payoff from ~1400 px below the fold to ~93 px and it was *still* open at 1366x625).
  The chart and the source table are the parts that grow, so the verdict sentence and the twelve-month
  strip are placed above them and must be fully visible at 1366x625, not nearly visible.
- **Rows are the jump targets** (same lesson): each month cell is a button that opens that month's
  numbers, so reading one month costs one press instead of a scroll hunt through a twelve-row table.
- **The top card must be the operative finding, not a cross-reference** (from `devwoc`, where an
  announcement card above the real clause dropped the reviewer's feedback score to 3): the Verdict panel
  leads with "January to March, at the back of the insulation", and the name of the method and the standard
  sit *below* it in the check rows. The copy action gets a visible confirmation for the same reason.
- **One primary press, no preconditions** (from `minimum-hack`): "Check this wall, month by month" always
  answers the press — after bad input it points at the offending field rather than becoming a dead button,
  and no state gates a re-check.

## References

Real products studied; captures and per-product notes live in `design/references/`. Each note carries its
URL, the HTTP status actually returned on 2026-12-07, and verbatim on-screen text. Screenshots are
gitignored private calibration material; the notes are the committed record.

- **`mosart-condensation.md` — Mosart's free browser Glaser screen** (closest free incumbent). Borrowed: the
  term-plus-gloss outlined pill ("fRsi — surface mould-risk factor checked"), per-layer λ and μ printed in
  the row being edited, and a verdict sentence at the head of the result block. Rejected: the lead-gen
  funnel wrapped around the tool and a dark result card on a light page. Its own footnote sets our honesty
  bar: "A steady-state Glaser screen, not a WUFI result."
- **`ensign-glaser.md` — Ensign's free interstitial condensation calculator** (free, in-browser, names ISO
  13788 openly). Borrowed: the unit rendered inside the field, a one-line helper under every input, and a
  preset dropdown that fills λ and μ in one motion. Rejected: an all-blank form as the first screen, and
  ALL-CAPS Greek column headings. Its own copy is our differentiation evidence: "Single winter design
  condition, not monthly cycling."
- **`better-building.md` — Better Building** (the paid product that does our exact method). Borrowed: its
  threshold gauge — one rule, the limit ticked and captioned, the achieved value in a flag bubble, ✓ at one
  end and ✕ at the other — which maps directly onto fRsi ≥ 0.75 and Tsi ≥ 15 °C and is why colour is never
  the only carrier in our checks; its verdict grammar (one sentence naming the failing layer, then the
  criteria it did not meet); and its habit of naming the standard in the first sentence. Rejected: form →
  demo call → 30-day trial as the price of an answer.
- **`engineering-toolbox.md` — The Engineering ToolBox λ table** (where a practitioner looks a number up
  today). Borrowed: a dense table carried by 1 px bottom rules only, no vertical rules and no cards, with
  the unit in the column header. Rejected: small centred digits — ours are right-aligned tabular numerals at
  16 px or above.
- **`wilke-dataviz.md` — Wilke, *Fundamentals of Data Visualization*, chapters 3 and 23** (free online).
  Borrowed as drawing rules for the profile chart: maximize data-ink within reason, an open grid at major
  ticks with no frame, gridlines only perpendicular to the compared variable, larger axis labels, redundant
  coding so the damp state is colour plus word plus icon, and line labels written into the plot with a
  leader line at the crossing instead of a legend to decode.
- **`ladybug-tools.md` — Ladybug Tools** (the best-designed free site in this field). Borrowed: the computed
  artefact as the hero and a mission line said once. Rejected: a directory of tools instead of a working
  tool, and a rainbow ramp as the brand.

Side-by-side test to run in Stage 3: screenshot our first and result states at 1366x625 and 390x760 next to
`taste/mine/chatgpt-web.png`, `taste/mine/kiro-site.png` and `taste/mine/kiro-docs.png`. If ours looks less
finished than those three, the direction is fixed before any feature work, per `taste/mine/mine.md`.
