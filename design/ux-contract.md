# UX contract: Wall Verdict

This is the acceptance contract for the front end. The evaluator grades the product against it.
The product is one page with five panels, not a routed app: nothing here needs a second URL, an account or
a reload. Every string below is the string that ships.

## Screens

One row per panel. Every panel has exactly one primary action.

| Panel | Purpose in a sentence | Primary action (verb phrase) | Reached from |
|---|---|---|---|
| Wall sheet (landing, pre-filled) | Show the wall being judged, drawn to scale and already populated, so there is nothing to set up before an answer is possible. | Check this wall, month by month | The public URL, cold |
| Verdict | Answer the question in one sentence: which month gets wet, where, and whether it ever dries. | Compare a second build-up | After the check, auto-scrolled into view |
| Layer editor | Let the user put their own materials and thicknesses in, outside face to inside. | Done editing (closes the row focus and re-checks) | "Change these layers" on the Wall sheet |
| Month detail | Explain one month's numbers without explaining all twelve. | Back to the year | Tapping any month cell in the strip |
| Sources and method | Prove that every number came from somewhere, and print what the method cannot do. | Copy the report | "Where these numbers come from" beside the verdict |

## First 30 seconds

- **0-5s.** They see a plain headline ("Will your wall get wet inside?"), one sentence saying what the page
  does in their words, and immediately below it a drawing of a wall in section with three named layers and
  millimetre dimensions, plus one dark pill button. They understand: this checks a wall build-up for damp,
  and it has already loaded a real example so there is nothing to fill in.
- **5-15s.** They click **"Check this wall, month by month"** — the instant demo path: no account, no
  download, nothing typed. Within one second the page scrolls itself to the Verdict panel.
- **15-30s.** They read a sentence like "This wall gets wet inside from December to March, at the back of
  the insulation, and it does not fully dry out over the year." Below it, twelve month cells with the four
  wet months filled red and the worst one ringed and labelled, and a one-line "what this means for you"
  instruction ("move the insulation to the outside face, or use a more open back render"). They know what
  it means because the answer is written as a sentence about their wall, and every technical figure sits
  under the plain word it belongs to, not the other way round.

## Plain-language glossary

Every label a user will read, written the way they would say it. No internal names, no codes.

| Internal concept | What the UI says | Where |
|---|---|---|
| layer_stack | Your wall, outside to inside | Layer editor heading |
| material_row.thickness_mm | Thickness (mm) | Layer table column |
| lambda_w_mK | How fast heat passes (λ, W/m·K) | Layer table column, with a one-line gloss on first use |
| mu_vapour_resistance | How much it blocks moisture (μ) | Layer table column, same treatment |
| sd_value | Moisture blocked by this layer (m of air) | Month detail and the report |
| saturation_vapour_pressure (Psat) | How much water the air could hold | Chart legend, and the axis tooltip |
| vapour_pressure (Pv) | How much water the air is holding | Chart legend |
| condensation_interface | Where it gets wet | Verdict sentence, chart annotation, section drawing mark |
| condensed_quantity_mm | Water trapped that month (mm) | Month strip cell, month detail |
| drying_capacity_mm | How much it can dry out over the year (mm) | Verdict sub-line |
| monthly_glaser_result | Month by month | Verdict panel heading |
| fRsi_surface_fraction | Cold-surface factor (fRsi) | Surface-mould check, with "how close the inside surface is to room temperature" beside it |
| tsi_internal_surface_temp | Inside surface temperature | Surface-mould check |
| mould_threshold | Risk of black mould | Verdict sub-line and the check row |
| u_value | Heat leaking through the wall (U-value, W/m²K) | Checks list |
| climate_preset | Weather used for the outside month | Conditions row, always tagged "example data" |
| indoor_rh / indoor_temp | Room air / room moisture | Conditions row |
| limitation_notice | What this check can and cannot tell you | Printed on the Verdict panel, not in a footer |
| comparison_column | Second build-up / third build-up | Comparison band headings |
| report_text | Copy the report | Sources and method panel |
| source_citation | Where this number came from | Layer row link and report line |
| out_of_range_input | That is outside what this method can answer | Bad-input message |

## States

For every panel that loads data or accepts input: empty, slow, succeeded, failed, bad input. Each error
says what happened and what to do next.

| Panel | Empty | Loading (over 1s) | Success | Error / bad input |
|---|---|---|---|---|
| Wall sheet | Never empty by design: it opens pre-filled. If the user removes every layer, the drawing shows a dashed outline with "Add your first layer (start with the outside brick or block)" and the primary button is disabled with that reason under it. | Not applicable on first paint; a 150 ms redraw fade on the section drawing is the only motion. | The pre-filled wall, drawn and labelled, with a "this is an example you can edit" tag on the headline row. | Thickness blank or zero in a row: the field gets a red edge, the row shows "Enter a thickness between 1 mm and 400 mm", the value the user typed stays in the field and focus moves to it. |
| Layer editor | With one layer only: "A wall needs at least two layers to compare outside with inside. Add a layer, or load the example wall." | n/a (synchronous solve). | Each row shows material, mm, λ, μ and its source link; the drawing re-scales live. | Non-numeric thickness: field keeps the text, message says "Thickness is in millimetres, for example 50". Total thickness over 1000 mm: "That is thicker than any real wall we checked against — keep the total under 1000 mm." A μ or λ that cannot be sourced: the material is absent from the picker, so the user cannot select an unsourced number. |
| Verdict | Before the first check: one quiet line "Your answer will appear here, month by month." Never a spinner on load. | For a three-build-up re-solve the strip shows twelve grey placeholder cells with "Solving 12 months…" — under 200 ms in practice, so this is a state that exists and is tested, not one a judge will normally see. | One sentence, then the sub-line with the limitation line printed directly under it, then twelve month cells, then the four checks each with the clause named. The failing month is named in words, not only coloured. | If a build-up produces no crossing in any month, the answer is still a verdict: "No month in this climate pushes the surface past the mould threshold either" or a clean pass — never a blank chart. If the indoor RH is above 90 % the solve refuses: "That humidity is above where this method is valid (up to 90 %). A wall in a wet room needs a specialist assessment." |
| Month detail | n/a; only reachable from a filled month cell. | n/a. | That month's interface-by-interface table: temperature, what the air could hold, what it is holding, and the crossing depth, plus one sentence "This is where water appears, and how much." | A pass month opened from the strip says so plainly: "Nothing condenses this month." with the nearest-miss margin, so the empty-looking table still answers. |
| Sources and method | n/a (always populated). | n/a. | Table of every material used with λ, μ, source URL and licence note; the method paragraph naming the monthly Glaser method and the threshold source; the copied-report confirmation "Copied — this text is safe to paste into an email" with the report still visible. | A source link that fails to open is still shown as text with its URL printed, and the panel says "If a link does not open, the URL is printed here." The copy button falls back to selecting the text with a note when the clipboard is blocked, and says which happened. |

## Mobile (390 px)

No horizontal scrolling anywhere, at 390 px or 360 px. The headline, the section drawing, the conditions
and the primary pill fit in the first screen; the primary action becomes a sticky full-width ink pill
anchored above the keyboard and at least 44 px tall, so it stays thumb-reachable while the user types a
thickness. The layer table becomes one card-row per layer: material name and mm input on the first line,
λ and μ with their sources folded behind "Where these numbers come from". The twelve-month strip wraps to
a 4 by 3 grid of cells with the month abbreviation and the quantity, and tapping a cell opens the month
detail as a full-height sheet with a close button at the top, not a tooltip. The profile chart scales to
the content width with 12 px minimum tick labels, and the comparison band becomes a segmented control that
switches one build-up at a time, with a "Show all three" table below it that fits by dropping units into
column headings. Body text stays 16 px or larger; tap targets 44 px; the red damp state is always paired
with a word and an icon so colour is never the only signal.

## Stranger test

The evaluator receives ONLY the live URL and this one-sentence pitch: "Wall Verdict tells you which month a
wall build-up will get wet inside, and whether it dries out, without any software to install."

Task, in the user's words: **"Find out whether insulating the inside of a 215 mm solid brick wall with
60 mm foam board and plasterboard will cause damp, and if it does, try a different build-up until the
answer changes."**

Pass = the tester completes it in under 3 minutes with no more than 1 hesitation (a pause over 5 seconds or
a wrong click), can state out loud which month fails and at which layer boundary, and can produce the
copied report. Then run it again at 390 px. After 5 seconds on the cold landing page, the tester writes one
sentence describing what the product is: it must match the pitch above, not a generic description like "an
insulation calculator" or "a dashboard". Record the timeline in the evaluation report. A stranger who
completes the task but describes the product as a U-value calculator or an energy tool fails.
