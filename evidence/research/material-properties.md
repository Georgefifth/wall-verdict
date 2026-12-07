# Kill-criterion evidence: citable λ and μ material sources, and a worked Glaser example

Date: 2026-12-07 (Stage 2). Purpose: resolve the two Stage 1 kill criteria for Idea B recorded in
`project/ideas.md` — (1) can every row of a 15–25 material core set carry a citable, re-usable source for
thermal conductivity λ and vapour resistance factor μ, and (2) does a published worked Glaser / EN ISO
13788 example exist that our solver can reproduce in a test.

**Every URL below was fetched and read in this session** (curl or Playwright chromium, HTTP status given).
Nothing here is recalled from memory. A separate subagent pass that was supposed to produce this file died
on a provider quota before writing anything; its record is in `provider-errors.json` in this folder. That
pass is why this file is a *first* pass rather than the finished table: the finished per-row table is the
first task of Stage 3, and this document is what makes that task safe to start.

## 1. Sources actually read today

| # | URL | Status | What it really contains | Re-use position |
|---|---|---|---|---|
| 1 | https://assets.publishing.service.gov.uk/media/5d25e28ced915d690a4f09b9/R7_M5_Current_guidance.pdf | 200, 4,559,706 bytes, text extracted (5,467 lines) | "Research into resistance to moisture in buildings: Assessment of current moisture guidance". Header: "© Crown copyright, 2019" and "under the terms of the Open Government Licence". Contains **no** λ or μ numeric table; it repeatedly states "Please note that there is no definition of 'high' or 'low' vapour resistivity in BS 5250 (2011)". | **Open Government Licence — re-usable.** Useful for the licence and for the "guidance gives no numbers" finding, not for material data. Confirms the Stage 1 reviewer's grep of the sibling R1_M10 document: this series supplies thresholds and policy, not material properties. |
| 2 | https://help.iesve.com/ve2021/table_18_vapour_resistivities.htm | 200, 127,385 bytes | "Table 18 Vapour Resistivities", a full table of resistivity plus typical range in GN·s/kg·m for ~30 materials ("Common / facing brick 50, 25 - 100", "Lightweight / aerated blocks 30, 20 - 50", "Plasterboard 60", "Glass fibre 7", "Polystyrene - expanded bead 300"), footed "Source of data: BSI 5250". Page also states "Copyright © 2011-2021 Integrated Environmental Solutions Limited. All rights reserved." | Readable and citable, **not clearly re-publishable as a table**. Also not directly usable: it gives vapour *resistivity*, which converts to μ only by dividing by an assumed air resistivity, and that assumed constant is one of the reasons published tables disagree. Use as a cross-check, never as our printed source. |
| 3 | https://www.eota.eu/download?file=/2016/16-04-0729/for%20ojeu/ead%20040729-00-1201_ojeu2020.pdf | 200, 756,105 bytes | Official EOTA European Assessment Document for loose mineral wool insulation. Verbatim: "The water vapour permeability (water vapour diffusion resistance factor) is determined in accordance with EN 14064-1 (µ = 1 by using EN ISO 10456 instead of EN 12524)." and "The water vapour diffusion resistance factor µ is given in the ETA." λD declared per EN 12667 at 10 °C. | **Official published assessment document**, free to read and standard practice to cite. Gives a hard μ = 1 for mineral wool and shows the correct provenance chain (EN 14064-1 test, EN ISO 10456 conversion). |
| 4 | https://ensign.software/free-calculators/interstitial-condensation-calculator/ | 200 | A free in-browser Glaser calculator that **publishes λ and μ for 18 wall materials inline on the page**, verbatim: "Brickwork (outer leaf) (λ0.77, μ10)", "Brickwork (inner leaf) (λ0.56, μ10)", "Aircrete block (lightweight) (λ0.15, μ6)", "Medium-density block (λ0.51, μ15)", "Dense concrete block (λ1.13, μ120)", "Dense concrete (cast) (λ2, μ80)", "Cement render (λ1, μ6)", "Gypsum plaster (λ0.4, μ6)", "Plasterboard (λ0.21, μ4)", "Mineral wool (quilt/slab) (λ0.038, μ1)", "Glass wool (λ0.04, μ1)", "Expanded polystyrene (EPS) (λ0.038, μ60)", "Extruded polystyrene (XPS) (λ0.034, μ150)", "PIR / PUR board (λ0.022, μ60)", "Phenolic board (λ0.02, μ50)", "Timber (softwood) (λ0.13, μ20)", "Plywood / OSB (λ0.13, μ30)", "Sand/cement screed (λ1.15, μ6)". | Coverage proof, and a **cross-check set**. Not a licence: a vendor web page does not grant re-publication rights, so these numbers may not be copied into our table as our source. They are strong evidence that every core material has openly published λ and μ somewhere. |
| 5 | https://mosartgroup.com/tools/condensation-dew-point | 200 | A second, independent λ/μ set printed per layer, verbatim: "λ 1.000 · μ 25 · s_d 0.50 m" (brick, outer leaf), "λ 0.036 · μ 40 · s_d 6.00 m", "λ 1.130 · μ 80 · s_d 12.00 m", "λ 0.400 · μ 10 · s_d 0.15 m", over a 16-material list. | Same position as #4: cross-check, not licence. |

## 2. The disagreement that decides our design, not just our table

Sources #4 and #5 give **different numbers for the same named material**:

- Brickwork, outer leaf: λ 0.77 with μ 10 (Ensign) versus λ 1.000 with μ 25 (Mosart).
- Dense concrete block: λ 1.13 with μ 120 (Ensign) versus λ 1.130 with μ 80 (Mosart).
- Gypsum plaster / render: λ 0.4 with μ 6 (Ensign) versus λ 0.400 with μ 10 (Mosart).

This is not an error to be averaged away. Published design values legitimately differ by source, density
and moisture condition, and it is the single strongest argument for the product rule already written into
`contracts/slice.md`: **every material row must print its own named source beside its λ and μ**, and the
picker must not offer a number we cannot attribute. A tool that shows one unattributed number is making a
claim we cannot defend, and a judge who spots the disagreement between two tables loses the rest of the
answer.

## 3. Published worked Glaser example

### Stage 3 resolved fixture — recorded before solver tests (2026-12-07)

Verified HTTP 200, 130,552 bytes: https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf . The earlier text-only pass missed the spreadsheet screenshot in **page 2, Figure 2**. Read visually in this session; no spreadsheet download or OCR is needed. This is an openly published worked Glaser example, not our own generated reference.

Outside → inside: brickwork 0.300 m, λ 1.000 W/mK, μ 20; mineral wool 0.100 m, λ 0.033, μ 1; gypsum 0.010 m, λ 0.500, μ 10. Outside 0 °C / 90% RH, inside 20 °C / 60% RH. Rse 0.040, Rsi 0.130 m²K/W; reference total R 3.520 and U 0.284. Spreadsheet includes small vapour surface resistances sd,e = 0.0014 m and sd,i = 0.0084 m; these must be included for its corrected vapour pressures (especially the gypsum face).

| Position, outside → inside | Temperature °C | Saturation Pa | Unconstrained vapour Pa | Corrected vapour Pa |
|---|---:|---:|---:|---:|
| Outside air | 0.0 | 611 | 550 | 550 |
| Outside brick face | 0.2 | 620 | 550 | 550 |
| Brick / mineral wool | 1.9 | 701 | 1373 | 701 |
| Mineral wool / gypsum | 19.1 | 2209 | 1387 | 1038 |
| Gypsum / room face | 19.3 | 2237 | 1400 | 1374 |
| Inside air | 20.0 | 2336 | 1402 | 1402 |

The saturation-limited solution touches 701 Pa at the brick/mineral-wool interface; the unconstrained 1373 Pa exceeds saturation there. Compare all four material interfaces within 0.2 °C and 3%; do not compare the hypothetical unconstrained line with the corrected one. This fixture validates the steady-state profile only, not the annual accumulation algorithm.

DTU Rode URL returned HTTP 403 here. AIVC Pedersen download returned HTTP 200 but was slow (partial download resumed); neither is needed to invent replacement reference numbers.

### Earlier Stage 2 search record

- Best candidate found: https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf
  (200, 130,552 bytes, "PHYSIBEL KNOWLEDGE BASE - 2022"). It defines the exact basic case we need — "a brick
  wall with interior insulation", outdoors "0°C and relative humidity 90 %", indoors "20°C and relative
  humidity 60 %" — and states the physics we implement: "At the interface where the vapour pressure equals
  the saturation vapour pressure interstitial condensation occurs."
- **What is missing:** the numeric table lives in `Glaser_method_example.xlsx` and in GLASTA data files
  (`*.wal`, `*.boc`, `PPB_Wall1.glp`) that the document says "should be in the same folder as this
  document"; the PDF text carries no interface-by-interface numbers, and this pass did not locate the
  spreadsheet or the `.glp` file. So we have the case, not yet the published intermediate values.
- Second candidates, found and not yet read: https://orbit.dtu.dk/files/128165520/Spreadsheets_281003.pdf
  (Rode 2003, DTU open repository, "The Use of Spreadsheets to Calculate Water Vapour Diffusion According to
  the Glaser Method") and https://www.aivc.org/sites/default/files/airbase_6445.pdf (Pedersen 1992, AIVC
  airbase). Both are open repositories and both are described as containing worked examples. Not yet
  fetched — recorded here so Stage 3 continues from this point rather than restarting the search.
- The independent fallback already committed in `contracts/slice.md`: a hand-computed two-layer wall
  asserted in a unit test, plus the arithmetic identity fRsi = 1 − U·Rsi checked against the Open Government
  Licence thresholds (U = 0.7 W/m²K with Rsi = 0.13 m²K/W gives fRsi 0.909 and Tsi 18.2 °C at 20 °C / 0 °C).
  That test does not depend on any third-party licence.

## 4. Verdict on the kill criterion

**Not yet satisfied, and no longer likely to be fatal.** The coverage half of the criterion looks solvable:
two independent openly published sets (18 and 16 materials) cover every material in our core list, an
official EOTA document supplies a hard μ = 1 with its provenance chain, and a Crown-copyright OGL
publication is available for the threshold side. The licence half is **not** solved by anything read today:
a vendor web page is not a re-usable licence, and the IES table says "All rights reserved" on itself. The
honest path is therefore per-row provenance from manufacturer datasheets and European Technical Approval /
assessment documents (one fetch per material, ~18 fetches), with the web sets used only as cross-checks, and
any material whose datasheet we cannot read dropped from the picker. That is a day of Stage 3 work, not a
day of risk.

Two consequences are already carried into the Stage 2 artifacts: the material table is described in
`project/spec.md` as "only materials with a published source are offered", and
`design/references/ensign-glaser.md` records that a free browser Glaser calculator already exists and
concedes in its own copy that it is a "Single winter design condition, not monthly cycling" — which is where
our differentiation now has to be argued, not assumed.

## 5. Sources that failed or remain unverified

- https://www.ladybug.tools/epw-map/ — **404** (attempted as a design reference; the parent site
  https://www.ladybug.tools/ returned 200 and is used instead).
- https://best-practice-and-impact.github.io/ons-dataplaybook/ — **404** as fetched by the failed subagent
  pass; its claimed capture of the ONS Data Playbook could not be reproduced, so no ONS claim is used
  anywhere in the Stage 2 artifacts.
- ISO 13788 itself, BS 5250 and CIBSE guides — paywalled; **not fetched, not quoted**. We cite the method by
  name and quote thresholds only from the OGL government summary.
- Physibel `Glaser_method_example.xlsx` and `PPB_Wall1.glp` — referenced by the fetched PDF, not located in
  this pass.
- Manufacturer datasheets (Kingspan, Celotex, Rockwool, British Gypsum, Ytong, Xtratherm) — **not yet
  fetched**. These are the primary licence route for the finished table and are Stage 3's first task.

## 6. Audit of the per-row provenance pass (2026-12-07, later the same day)

A background research agent reported an eleven-row verified table (Warmcel, Rockwool, Kingspan PIR,
Kingspan GGP, Celotex, Greenboard, wood fibre, lime plaster, aerated concrete, plasterboard) with quoted
lines and claimed HTTP 200 for each document. **None of it survives independent re-fetching, so none of it
is usable as evidence.** Re-ran its six headline URLs from this host on 2026-12-07:

| URL the pass reported | Result here |
|---|---|
| `warmcel.co.uk/wp-content/uploads/2025/03/Warmcel-White-DoP.pdf` | **404** |
| `kingspan.com/contentassets/7c9f84ea.../bba-certificate-247080.pdf` | **404** |
| `kingspan.com/contentassets/4bacc8f2.../ggp-dop.pdf` | **404** |
| `kingspan.com/contentassets/84b0d5e6.../ggp-diffusion-resistance-datasheet.pdf` | **404** |
| `lime.org.uk/pdfs/Lime-Plaster-and-Paints-3-Resistance-to-moistuer-vapour-163.pdf` | **403** |
| `codeforlife.co.uk/upl/library/2014-12-19_hiw_aircrete_literature_profile.pdf` | **404** |

Crawling the vendor's own site instead of trusting the reported paths found the real Warmcel documents on
`https://www.warmcel.co.uk/products/warmcel/technical/` (HTTP 200, links verified):

- `https://www.warmcel.co.uk/wp-content/uploads/2018/05/Warmcel-Declaration-of-Performance.pdf` — 200,
  674,486 bytes. **`pdfinfo` Creator: "RICOH MP C3003", 3 pages; `pdftotext` yields 3 characters.** It is a
  2016 office-scanner image PDF with no text layer.
- `https://www.warmcel.co.uk/wp-content/uploads/2024/06/Warmcel-ETA.pdf` — 200, 440,602 bytes. Creator
  "KONICA MINOLTA bizhub C284e", 9 pages, **no extractable text**.
- `https://www.warmcel.co.uk/wp-content/uploads/2025/08/Warmcel-PYC-Technical-Data-Sheet-2023.pdf` — 200,
  159,744 bytes, **`pdftotext` yields 0 characters**.

The same wall appears from the other direction: https://www.physibel.be/uploads/knowledge_bases/document/124/A13-Vapour_resistance_factor.pdf
(HTTP 200, 627,252 bytes) is the free Physibel knowledge-base document that reproduces **EN 12524 Table 1
(general building materials), Table 2 (thermal insulation and masonry) and Table 3 (foils)** — exactly the
standardised λ-plus-μ set this product needs. Its prose layer extracts cleanly ("This documents lists
standardised water vapour transport properties from EN 12524 … accessible in TRISCO via Colour → Load
Material… → EN 12524"), but **the tables themselves are images**: extraction returns only stray glyphs and
the Table 3 sd column (50, 100, 50, 30, 1500, 8, 2, 10, 0,2, 0,1, 3, 2). This host has **no OCR tooling** —
no `tesseract`, no `ocrmypdf`, no `pytesseract` — so those numbers cannot be read here.

Consequences, recorded so Stage 3 does not re-litigate them:

1. **The provenance half of the kill criterion is still open**, and the blocker is now concrete and of two
   kinds: (a) manufacturer declarations are usually *scans* of certificates, and (b) the one openly hosted
   standard table (EN 12524 via Physibel) is also an image. Either Stage 3 gets an OCR step (human installs
   `tesseract-ocr`, or a vision-capable model session reads the pages) or the table is built from
   **HTML** sources that publish the numbers as text.
2. **Quoting one declared number with its URL is different from re-publishing a table.** A row reading
   "λD 0.033 W/m·K, μ 1 — Warmcel Declaration of Performance, <url>" is ordinary citation. Copying an
   entire EN 12524 table out of a vendor brochure is not. Stage 3 builds row by row, one document per row.
3. **The wood-fibre number in the representative case is not safe yet.** The pass reported λ 0.16 W/m·K for
   wood-fibre board from a generic table. 0.16 is *solid softwood* perpendicular to grain, not
   insulation-grade wood fibre: boards sold for internal wall insulation declare λD around 0.036–0.050
   (Ensign's own list prints "Wood fibre board, medium density (λ 0.07, μ 4)"). At 60 mm the difference is
   roughly a factor of three in layer resistance, which changes the comparison verdict the product is
   built on. **Before any UI work, pin the representative-case wood fibre to a named product with a
   declared λD and μ, or change the case.** Nothing in `project/spec.md` or `contracts/slice.md` may cite
   λ 0.16 for wood-fibre insulation board.
4. Every figure in the agent's report is treated as a **lead, not a source**, until re-fetched in the
   session that uses it. The URLs above are the corrected starting points.

## 7. Stage 3 completed material-source audit (2026-12-07)

**Material sourcing completed: 17 named product rows, including all six required core materials.**
This supersedes the sourcing blockers above, not the historical record or the app's Stage 3 status.
The worked-example fixture in §3 was not changed. Solver, comparison, UI and deployment validation
remain the coordinating builder's work.

Deliverables:

- `src/data/materials.ts`: exports `materials: Material[]`; every row has its citation, source label,
  licence note and product/condition caveat. No other application code was changed by this task.
- `evidence/research/material-source-audit.json`: each row's URL, HTTP result and retrieval time,
  exact supporting quotes and page/section positions, selected numbers, selection basis and caveats.
- `evidence/research/material-source-texts/verified-*`: fresh HTTP records (including final URL,
  content type, size and SHA-256), fetched documents and extracted text. Earlier cache files remain
  untouched leads, not verification. No source numbers were accepted from search snippets alone.

### Verified rows

λ is in W/(m·K); μ is dimensionless. These are fixed screening inputs, not installation specifications.
The audit links each ID below to its individual primary publication. Merchant-hosted documents are
identified as such rather than passed off as manufacturer-hosted URLs.

| ID | Named product / material | λ | μ | Selection or limitation |
|---|---|---:|---:|---|
| `brick` | Wienerberger Sandown Class B solid brick | 0.72 | 10 | Dry unit value; higher endpoint of tabulated 5/10; October 2007 sheet |
| `pir` | Ediltec POLIISO EXTRA foil-faced PIR | 0.022 | 89000 | Declared λD; published μ ≈ 89,000 for the aluminium-faced product, **not bare PIR** |
| `wood-fibre` | STEICOinternal internal insulation board | 0.038 | 5 | Declared λD, 160 kg/m³ insulation board; never the solid-timber 0.16 |
| `lime-plaster` | Baumit Klima RK 70 N lime plaster | 0.93 | 10 | Uses dry P90 bound ≤ 0.93; μ approximately 10 |
| `plasterboard` | Rigips Die Leichte 25 MR gypsum plasterboard | 0.25 | 10 | Dry μ; wet μ is 4; supplied board is 25 mm |
| `mineral-wool` | Knauf Supafil Cavity Wall 034 blown glass mineral wool | 0.034 | 1 | Declared λD at nominal 35 ± 5 kg/m³; wall-fill product |
| `cellulose` | Warmcel blown cellulose | 0.038 | 2 | ETA declared λ at 23 °C / 50% RH; wall density at least 50 kg/m³ |
| `aircrete` | H+H Celcon High Strength block | 0.17 | 10 | Archived DoP; dry P50 λ, 750 kg/m³; higher endpoint of μ 5/10 |
| `eps70` | Jablite EPS 70 expanded polystyrene | 0.038 | 40 | 10 °C conductivity; upper endpoint of μ 20–40 |
| `xps` | JACKODUR KF 300 Standard extruded polystyrene | 0.035 | 140 | Pair applies to **100–180 mm only**; other thickness columns differ |
| `osb` | EGGER OSB 3 E0 CE ELS sheathing, recipe 735 | 0.13 | 200 | Dry-cup μ; wet-cup value 150; not generic plywood/OSB |
| `gypsum-fibre` | fermacell standard gypsum fibreboard | 0.32 | 13 | Not paper-faced plasterboard or the coated Vapor variant |
| `calcium-silicate` | Clima Redboard basic calcium silicate board | 0.075 | 3 | Declared 23/50 λ; rated value 0.080; capillary behaviour not modelled |
| `hemp-jute` | THERMO HEMP COMBI JUTE flexible insulation | 0.038 | 2 | February 2026 declaration; upper endpoint of μ 1–2 |
| `cork` | Amorim expanded insulation corkboard | 0.040 | 20 | Explicit ACERMI declared λ; published MU20 declaration |
| `wood-fibre-rigid` | STEICOtherm dry rigid insulation | 0.037 | 3 | Distinct dry-process 110 kg/m³ board for supported wall/roof use; not weatherproof sheathing |
| `cement-lime-render` | Baumit SEP decorative cement-lime topcoat | 0.89 | 20 | P90 tabulated λ; approximate μ; not a generic basecoat |

No duplicate labels or thickness variants were added to inflate the count. The two STEICO rows are
separate products with different processes, densities, μ values and intended wall applications.
The EPS, plasterboard and mineral-wool rows each select one identifiable product, not a family average.

### Important corrections and modelling limits

- **Physibel A13 does not contain λ.** A fresh HTTP-200 fetch and visual reading of all five pages
  showed μ/density tables and foil sd values only. The earlier §6 description of a “λ-plus-μ set” was
  mistaken. None of that table was copied into the module.
- **The image-only blocker is resolved by visual reading, not invented OCR.** Warmcel ETA-15/0875
  page 6 supplies λD,23,50 = 0.038 and μ = 2.0. H+H HHUK-003 page 1 supplies dry λ = 0.17 and μ 5/10.
  Both were fetched HTTP 200 in this session. Their text extraction is still essentially empty.
- **PIR facings matter.** POLIISO EXTRA explicitly has two multilayer aluminium facings. Its approximate
  μ 89,000 must not be described as foam-core μ 60. A homogeneous layer cannot locate the two foils
  separately; the datasheet does not state the μ test specimen thickness. Joints, punctures and air
  leakage are outside the calculation. No desired verdict was used to choose or alter these values.
- **One number does not remove uncertainty.** Higher μ is not universally conservative for condensation
  or drying. Dry/wet alternatives, bounds, approximate numbers and thickness-specific pairs are stated
  in the module notes and audit. Declared/dry λ is not automatically in-service design λ. The present
  `Material` type has no range/conditioning/thickness fields; consumers must preserve the notes rather
  than presenting each pair as universally valid. XPS requires particular attention to its 100–180 mm
  range; the Rigips source specifies a 25 mm product.
- A readable source does not prove current supply performance. The older brick and aircrete documents
  are clearly labelled archival. The table is not a substitute for the actual installed product's data.

### Reuse and licence position

This delivers **individually attributed numeric facts**, not an open-licensed copy of the manufacturers'
publications and not a wholesale competitor table. No open document licence was found or invented.
The original owners retain copyright; linked documents, artwork and trademarks are not relicensed by
this project's MIT licence. Research caches are not imported into the app. Warmcel's ETA page 2 limits
partial reproduction; its row explicitly says numeric fact citation only, not an approved ETA extract.
Knauf's source also expressly reserves reproduction rights. This is an honest reuse record, not legal
clearance to redistribute the source PDFs. The old “licence solved” interpretation must not reappear.

### Checks and handoff to the solver/UI builder

- `node_modules/.bin/tsc --strict --noEmit --skipLibCheck --target ES2022 --module ESNext
  --moduleResolution bundler src/data/materials.ts` → **exit 0** for the 17-row module and its type dependency.
- Runtime extraction of the module and comparison to the JSON audit → **PASS**: 17 unique IDs/names,
  identical URLs and λ/μ pairs, six core IDs present, every row has a note/licence/source label, and
  the core wood-fibre λ is in 0.036–0.050.
- All **17** row citations have fresh **HTTP 200** records; all **17** cached raw files match their
  recorded SHA-256 and byte count. **102** whitespace-normalized quotes match extracted source text;
  **22** short quotes were verified visually (including four labels interrupted by table columns in
  text extraction). No quote remains unverified.
- No npm install, provider retries, secret access, contract/spec/config/AGENTS edits, app implementation,
  commit or deployment was performed. The full Stage 3 gate was not run for this sourcing-only task.
- Core IDs for integration: `brick`, `pir`, `wood-fibre`, `lime-plaster`, `plasterboard`, `mineral-wool`.
  Use the exported `materials` array. Keep names, citations and notes visible and revalidate the actual
  representative comparison rather than assuming generic material values still apply.
- Scope deliberately leaves `STATE.md` and `project/memory.md` to the coordinating builder. Source data
  is available before UI reliance; this section is the sourcing handoff, not approval of the slice.
