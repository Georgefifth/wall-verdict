# Ladybug Tools — home page

**URL:** https://www.ladybug.tools/
**Captured:** 2026-12-07 (HTTP 200, title "Ladybug Tools | Home Page")
**Screenshots:** `ladybug-tools.png` (above the fold, 1366x800). Succeeded.
**Failed sub-page:** `https://www.ladybug.tools/epw-map/` returned **HTTP 404** ("Ladybug Tools | Page not found"); `ladybug-epw-map.png` is that 404 page and must not be used for calibration. The climate-map product is apparently at `EPWMap` per their own tool list, so the URL guess was wrong rather than the site being down.
**Role:** the best-known *free and open* building-physics toolset our target user already respects. Captured mainly as a **rejection** reference and for one positioning line; it is not a layout model.

## Layout

Sticky white nav bar with a red ladybird mark, wordmark, and all-caps menu items (TOOLS / RESOURCES / PRODUCTS / ABOUT). Then a **full-viewport hero carousel** whose background is a saturated false-colour urban CFD/heat render (red–orange–yellow with purple), white centred text floating on top of it, prev/next chevrons at the sides, carousel dots at the bottom. Below: "What is Ladybug Tools?" as a plain prose section, then a tool grid (LADYBUG / HONEYBEE / DRAGONFLY / BUTTERFLY), then an interactive "web of interoperability" diagram, then a testimonial carousel, then a four-column all-caps footer.

Above the fold at 1366x800: nav plus the hero image plus the mission sentence. **Nothing computational is visible without scrolling**, and what is below is a diagram of software relationships, not a result.

## What we borrow

1. **The mission sentence, as product framing rather than marketing.** "Making environmental design knowledge and tools freely accessible to every person, project and design process." That is the same claim we are making, and it is the register to use: one plain sentence about access, said once. We put ours in the README/submission copy — "no licence, no account, runs in your browser" — and on the product itself we say it as a single short line beside the first result, not as a hero.
2. **"Free computer applications… connecting CAD interfaces to a host of validated simulation engines."** Their credibility comes from naming the *validated engine* (EnergyPlus, Radiance, OpenFOAM). Our equivalent is naming **BS EN ISO 13788** and the **fRsi ≥ 0.75** threshold as the authority, instead of asserting that the numbers are right.

## What we reject

- **White body text on a saturated rainbow render.** At 1366x800 the headline "Ladybug Tools" and the two-line mission statement sit directly on a red/orange/purple heatmap; the contrast is marginal and the image is doing all the talking while saying nothing about the product. This is the exact opposite of a datasheet. Our hero is the real interface on warm paper with ink text, per the human's taste bar ("real interface shown as the hero").
- **Internal codenames as the product vocabulary.** `LADYBUG`, `HONEYBEE`, `BUTTERFLY`, `DRAGONFLY`, `EPWMap`, `Pollination`, `gbXML`. A first-time visitor cannot tell which of these computes what; the page even has to explain the metaphor ("Browse the features of each application using the web of interoperability below"). Our rule is that the UI never contains a name the target user would not say out loud. Ours: "Wall build-up", "Months", "Verdict", "Report".
- **Interaction instructions printed as UI copy.** "Double click an image to read more. Press Ctrl + Click to pan. Press Ctrl + Scroll to zoom." If the interface needs a keyboard cheat sheet above it, the affordance is missing. Our one interactive figure (the profile chart) shows its tooltip on hover with no instructions, and everything essential is also printed as text so the chart is never the only route to the answer.
- **All-caps nav and section labels everywhere** (TOOLS, RESOURCES, PRODUCTS, ABOUT, LADYBUG, WHO IS USING LADYBUG TOOLS?). Combined with a small point size it reads as a directory, and it is one of the AI-default tells our direction explicitly avoids. Sentence case, real size.
- **A testimonial carousel and a "used by…" logo wall** in place of showing a worked example. The strongest possible proof for a screening tool is one screened wall. Ours is pre-filled and answered on load.
