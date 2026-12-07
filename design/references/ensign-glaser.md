# Reference: Ensign Software — Interstitial Condensation Risk Calculator (free, in-browser)

URL: https://ensign.software/free-calculators/interstitial-condensation-calculator/
Captured: 2026-12-07, read in a real browser (Playwright chromium, 1366x800, HTTP 200, title
"Interstitial Condensation Risk Calculator | ISO 13788 | Ensign").
Screenshot (local, gitignored): `ensign-glaser.png`.
Why this one: it is the **closest free incumbent to our own claim** — a zero-login, in-browser Glaser
calculator that says "Everything runs in your browser. Nothing is uploaded." It is therefore both a layout
reference and the page that decides what we are allowed to say about our novelty.

## Layout

Dark navy site header with a red "FREE DEMO" button; then a white document area with a very large black
headline and a two-line plain-English explainer in which only the key terms are bold: "Checks a wall, roof
or floor build-up for **interstitial condensation risk** using the **Glaser method**: the temperature and
vapour-pressure profile through every layer, and where (if anywhere) vapour pressure would exceed
saturation." Immediately under it, one line of method provenance: "Method per **BS EN ISO 13788:2012**.
Single winter design condition, not monthly cycling." The form itself is a pale grey panel with a 3-column
grid of labelled fields, each carrying a unit *inside* the field (°C, %, days, m²K/W) and a helper line
under it ("Sets the default ISO 6946 surface resistances", "ISO 13788 Humidity Class 2: ordinary dwelling",
"Accumulation period for the condensation mass figure"). Below, a section label and a dark "+ Add layer"
button, then layer rows under the column headings PRESET / THICKNESS (MM) / Λ (W/M·K) /
Μ (VAPOUR RESISTANCE FACTOR).

## What we borrow

- **The unit inside the field.** A suffix rendered in the input, not in a separate label column, keeps the
  number and its unit as one object. Our mm and °C fields do this.
- **The helper line under every field.** One short sentence saying what the value is for, in the user's
  words. Our conditions row adopts it, which is also how we explain RH without a glossary page.
- **The method line directly under the explainer.** "Method per BS EN ISO 13788:2012" before any result.
  We put the method and its limitation beside the verdict instead of above the form, because our answer is
  the thing that needs the credential.
- **The preset dropdown that fills λ and μ in one motion**, leaving them visible and editable — the exact
  interaction our layer editor needs, with our own sourced numbers and a source link added.

## What it does NOT show, in its own words (this is the differentiation evidence)

- **No months.** "Single winter design condition, not monthly cycling." And under Limitations: "This is a
  single design-month check (steady-state, one winter condition). It does not model summer drying-out or
  annual moisture balance. Where the result is close to the threshold, or the construction is unusual,
  commission a full monthly-cycling hygrothermal assessment (e.g. WUFI)."
- **No surface-mould check.** "It does not currently model airgap/cavity layers, thermal bridging, or
  surface condensation (a separate ISO 13788 check based on internal surface temperature and humidity)."
- **No comparison.** One build-up, one answer.
- **No instant demo.** Every condition field is an empty `e.g. 20` / `e.g. 60` / `e.g. 0` / `e.g. 90`
  placeholder: a first-time visitor must type six numbers before anything happens.
- **No material source.** λ and μ are printed per material with no citation, and the values differ from
  another free tool's table for the same named material (see `evidence/research/material-properties.md`:
  brickwork outer leaf λ 0.77 μ 10 here versus λ 1.000 μ 25 on Mosart's screen).
- Useful method detail it publishes, for our own test fixtures: "temperature profile
  Tk = Ti − (Ti−Te)·(Rsi+ΣR)/Rtotal; vapour profile driven by cumulative equivalent air-layer thickness
  sd = μ·d … condensation plane = the interface of maximum (Pv − Psat). Saturation pressure via the
  Alduchov–Eskridge Magnus form. Surface resistances from ISO 6946 Table 7."

## What we reject

- ALL-CAPS section labels and Greek-letter column headings (`Λ (W/M·K)`, `Μ (VAPOUR RESISTANCE FACTOR)`) as
  the primary label. Our bar is what a person would say, so the column reads "How fast heat passes (λ)"
  with the symbol explained where it first appears.
- A blank form as the first screen. Ours opens pre-filled and already solved.
- The red "FREE DEMO" button sitting above the free tool: a funnel competing with the product.

## Consequence for our own copy

A free, no-login, in-browser Glaser calculator **does** exist, and it names ISO 13788 openly. So the
sentence "no free browser tool does the Glaser method" is false and banned. The true, evidenced sentence is
the one this page itself supplies: the free options stop at a single winter design condition, and the
monthly method with the mould check and the side-by-side comparison is what nobody free is doing.
