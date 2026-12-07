# Mosart — Condensation & dew-point checker (Glaser)

**URL:** https://mosartgroup.com/tools/condensation-dew-point
**Captured:** 2026-12-07 (HTTP 200, title "Condensation & Dew Point Calculator (Glaser) | Mosart")
**Screenshots:** `mosart-condensation.png` (above the fold, 1366x800), `mosart-scroll1.png` (build-up editor + conditions + results), `mosart-scroll2.png` (WUFI lead-gen block and newsletter band), `mosart-scroll3.png` (site footer). All succeeded. The cookie consent bar is still present in every capture because it was not dismissed; that is the real first-load state.
**Role:** our closest incumbent. A free, zero-login, in-browser Glaser screen with a layered build-up editor. This note is the differentiation baseline, so the "what they do NOT show" section is the load-bearing part.

## Layout

Left rail = "The toolbox", a directory of sibling calculators (U-value calculator / BS EN ISO 6946, Airtightness converter, Fabric heat-loss, TFA, Condensation and dew-point, Overheating quick-check, Thermal bridge estimator, Lambda-value library), each with a small tinted "Live" pill. Main column = breadcrumb, a very large display heading, a one-line method subtitle ("Glaser method · surface & interstitial risk"), a two-sentence explainer, then three pill-shaped definitional chips. Below that the tool itself is a **two-column split**: left = "Build-up & conditions" on a white card, right = a **dark navy results panel** with a green verdict. Below the fold: an email-capture card ("Email me this result"), a "How the screen works" accordion, then a second dark navy lead-gen block ("Get it checked in WUFI", "Send to a certifier") and a newsletter band.

Above the fold at 1366x800: the heading, the subtitle, the explainer and the three chips — **the tool itself is below the fold**. The primary action ("+ Add material" / the recalculation) is not reachable without scrolling. A cookie banner occupies the bottom 60px.

## What we borrow

1. **The definitional chip row.** They put `Glaser — the steady-state screening method`, `fRsi — surface mould-risk factor checked`, `→ flags details that need full WUFI` directly under the subhead, before any number. Cheap, and it pre-empts "is this a real calculation?" We should do the equivalent with three chips that name **BS EN ISO 13788 monthly**, **fRsi ≥ 0.75**, and **sd = μ·d**, each of which is a claim we can actually prove in our solver.
2. **The per-layer property readout.** Under each layer row they print the resolved values in one line: `λ 0.036 · μ 40 · s_d 6.00 m`. That single line is what makes an editor feel like a calculator rather than a form. We should render the same line — but in tabular numerals, right-aligned, and with the **source** of λ and μ attached to it, which they do not do.
3. **The limitation footnote printed inside the results panel, not in a FAQ.** Quoted verbatim from their dark results card:

   > "A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture. Use it to flag risk, not to clear a detail for construction."

   We adopt the position (footnote sits with the answer, always visible) but not the wording — our method is the *monthly* ISO 13788 screen, which does address summer drying and the annual cycle, so our footnote must state our own real limits instead.

## What we reject

- **Cards for everything.** Each layer is its own rounded, bordered card with a select, a numeric field, a unit suffix and a `×` button; the results panel is a large rounded card; the email block is another card. It reads as a SaaS dashboard, not a datasheet. We use 1px rules and whitespace, no per-layer boxes.
- **Dark results panel with neon green text on navy.** The verdict is the only green on the page and it is a saturated mint on near-black — the AI-default look we are explicitly avoiding. Our verdict goes on the warm paper ground in ink with one reserved signal colour.
- **Tool buried below the fold behind a marketing hero.** Our first screen is the editor plus the answer.
- **Lead-gen as the answer's neighbour.** "Get it checked in WUFI →" and "Send to a certifier →" sit directly under the result, and there are three separate email captures plus a marketing checkbox. A free screening tool that keeps trying to sell a paid study erodes the credibility of the number it just produced. We keep exactly one non-intrusive "how this was calculated" link.

## What they show, and what they do NOT show (differentiation facts)

Verified against the live DOM on 2026-12-07, not from the screenshot: `document.querySelectorAll('canvas').length === 0`, no `<svg>` wider than 100px, zero elements matching `[class*="chart"|"plot"|"profile"|"glaser"]`, zero `<table>` elements, zero month-labelled elements.

**They show:**
- Element type toggle: `Wall` / `Roof / ceiling`.
- Layers, outside → inside, from a fixed dropdown of 16 materials (Brick outer leaf, Dense concrete block, Aircrete/AAC block, Reinforced concrete, Cement render, Lime render, Gypsum plaster, Plasterboard, Mineral wool, Wood fibre, EPS, XPS, PIR/PUR, OSB, Plywood, Softwood timber), thickness in mm, plus `+ Add material` and `+ Vapour control layer`.
- Default build-up on load: Brick 150 / EPS 150 / Dense concrete block 150 / Gypsum plaster 15.
- Conditions: four single number inputs only — `Internal °C` (20), `Internal RH %` (50), `External °C` (0), `External RH %` (90). DOM input names: `ti`, `rhi`, `te`, `rhe`.
- Results, four labelled figures: verdict sentence ("No interstitial condensation predicted"), `Internal surface temperature 19.4 °C`, `Surface factor fRsi 0.97`, `Internal dew point 9.3 °C`, `Worst-case margin 56 Pa`, plus a second sentence ("Surface stays above dew point, low mould risk").

**They do NOT show:**
- **No Glaser profile chart at all.** There is no temperature line, no actual vapour-pressure line, no saturation line, no plot of any kind. The method is named after the chart and the chart is absent. This is our single biggest visual and explanatory gap to fill.
- **No monthly assessment.** One design-day condition pair (0 °C / 90 % RH outside). The string "13788" does not appear anywhere in the page text, and no month name appears — so it is a design-day screen while BS EN ISO 13788 is a monthly method. There is no per-month pass/fail.
- **No climate preset / no weather data.** The user types two numbers; there is no location and no monthly dry-bulb/RH table.
- **No comparison.** One build-up only; no second or third stack, no side-by-side (body text contains no "compare", "scenario" or "side by side").
- **No U-value on this page** — it is a separate calculator in the same toolbox.
- **No source for any λ or μ.** The property line gives values with no standard, table or datasheet cited, and no per-material reference. The 16-material list is closed; there is no custom material input.
- **No clause citation.** No reference to BS EN ISO 13788 or any clause number, despite the tool implementing it.

**Consequence for our positioning:** "the free tool that draws the Glaser chart and runs the twelve months" is defensible against this incumbent, and so is "every material figure carries its source". We must not claim no free Glaser tool exists — this one does, is live, and is well made. We claim the chart, the monthly verdict, the side-by-side and the sourcing.
