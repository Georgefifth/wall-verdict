# Brief

- Selected idea ID: B
- One-sentence pitch: Wall Verdict helps a homeowner retrofitting internal insulation see whether a wall build-up will condense and grow mould each month, without paid software.
- Primary user: A homeowner planning to insulate the inside of an existing solid brick wall, who has to decide the layer order and thickness before the plasterboard is fixed, without a hygrothermal consultant on the budget.
- Problem: Whether that build-up gets wet inside and grows mould is currently guessed from a single design-day dew point, because the free calculators hard-code the indoor conditions that matter and the tools that answer it properly need a licence, an install or a sales call — so the failure is discovered months later, behind a finished lining.
- Core flow: 1. Pick an example wall or edit the layer stack (material, thickness in mm, order outside to inside). 2. Set indoor temperature and relative humidity and choose a climate preset of published monthly means. 3. The page solves heat conduction and vapour diffusion through the stack for each of the twelve months. 4. It returns a pass or fail per month with the failing month named, the condensation interface marked on the profile, the annual condensed quantity against available drying capacity, and the internal surface temperature checked against fRsi >= 0.75 and Tsi >= 15 C. 5. Add up to two more build-ups to compare side by side and copy a plain-text report that names the standard clause and the source of every material figure.
- Instant demo path: The page opens on a pre-filled example — 275 mm solid brick, 50 mm
  internal insulation, 12.5 mm plasterboard, 20 C and 60% RH inside — and one button
  labelled "Check this wall, month by month" draws the twelve-month verdict with the
  condensing interface highlighted in under a second, with no account, no install and
  nothing to type. A second button drops the same wall into the comparison column with
  the insulation moved to the outside face, so the visitor sees the flag clear.
- Track: Mathematics & Physics ("computational modeling, mathematical visualization") as the headline, Environmental Science & Sustainability as the honest secondary, and Open Innovation for the only cash prize. No prize is gated on the track itself, so the entry checkbox is the human's final call at submission.

## Out of scope
- 2-D thermal-bridge and junction psi values (LBNL THERM territory). BS EN ISO 13788 is a one-dimensional method, so a 1-D tool cannot honestly produce a junction result; we say so instead of faking one.
- Transient hygrothermal behaviour: capillary moisture storage, diffusion-dependent storage functions, built-in construction moisture. This is a monthly steady-state screen, explicitly not a WUFI result, and the result screen prints that limitation rather than burying it.
- Driving rain, wind-driven pressure, air leakage and the actual weather: no live meteorological API. Climate comes from a small built-in table of published monthly means, labelled as example data on screen.
- Structural load, fire, acoustic and ventilation calculation, and anything that reads as a building-control approval or a professional engineering sign-off. The verdict is a screening flag, not a warrant.
- Price, U-value optimisation, payback and carbon modelling. U-value is shown because ISO 6946 falls out of the same layer resistances; a cost model would need data we cannot licence.
- Project accounts, saved walls, PDF export and multi-user sharing. A copyable text report covers the hand-off to a professional.

## What a judge should remember
Twelve months, not one design day: this tool tells you which month the wall gets wet and which build-up lets it dry, in the browser, for free, with the standard and the material source printed beside every number.

## Approval
- Human supervisor approved Idea B on 2026-12-07 after reading `evaluation/idea-cross-check.md` (independent verdict: `supported`). `human_approved_idea: yes` in `STATE.md`.
- Still to be approved by the human, later: the Stage 2 slice (`human_approved_slice`) and the demo video (`human_approved_demo`).

## Mentor questions worth asking
1. Which openly published, re-usable source do you reach for when you need a vapour resistance factor (mu) for a specific insulation product, and would an Open Government Licence publication or a manufacturer datasheet be defensible in a calculation you sign? This decides the material table, which is Idea B's kill criterion.
2. In your experience, at what point does an ISO 13788 monthly screen change a real retrofit decision — and how would you phrase the verdict so a homeowner acts on it instead of forwarding it to someone else?
3. What do you see in Category 4 / "risky" build-ups that makes the standard refuse a screening answer, and is there a middle output (for example a named month and interface) that stays honest while still being a decision?
