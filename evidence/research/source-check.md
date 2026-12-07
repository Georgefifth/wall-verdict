# Stage 1 discovery — source verification log

Builder-run. Date of every fetch: 2026-12-07. Scripts in this folder are the actual code that ran
(`verify_sources.py` pass 1, `verify2.py` pass 2, `verify3.py` pass 3, `probe4..9.py` prior-art and
feasibility probes). Raw output is kept for `verify_out.txt`, `verify2_out.txt`, `verify3_out.txt`,
`probe8_out.txt` (Biopython/Glaser reference implementations, gov.uk thresholds, Mosart inputs) and
`probe9_out.txt` (SnapGene pricing text, Promega, PrecisePrimer, Better Building gating). Pass 1 and 2
were re-run before pass 3, which is where the verbatim sentences quoted in `project/ideas.md` come from.

## Method

- 5 parallel research subagents searched the domains (civil/water, building physics, molecular
  biology, aerospace/mechanics, physics/EE) and returned candidate pains with URLs.
- The builder then re-fetched every URL to be cited, independently of the agents, and checked the
  intended quote string was present in the fetched bytes (HTTP status + needle match). Quotes in
  `project/ideas.md` come from that third pass, which decodes HTML entities before matching.
- Stack Exchange HTML returns 403 to this host, and `api.<site>.stackexchange.com` does not resolve
  here. The canonical `https://api.stackexchange.com/2.3/questions/<id>?site=<site>&filter=withbody`
  endpoint does work, and is what produced the dates, scores, answer counts, view counts and body
  text quoted below.
- GitHub used through `api.github.com` (repo/issue JSON) because plain github.com HTML is blocked.

## Confirmed (HTTP 200 + quote located) — the load-bearing citations

| Idea | URL | Establishes |
| --- | --- | --- |
| A | biology.stackexchange.com/questions/82562 | 2019-04-06, 17 failed PCR attempts, verbatim quote located |
| A | biology.stackexchange.com/questions/866 | 2012-01-31, score 13, 22,607 views; Tm 50.14/51.67 vs "54-55" vs "the 57C that I used"; no gradient cycler |
| A | biology.stackexchange.com/questions/114209 | 2024-02-29, 0 answers, "struggled ... over 5 months" |
| A | biology.stackexchange.com/questions/23818 | 2014-11-07, score 8, "without doing any empirical calibration" |
| A | academia.stackexchange.com/questions/126826 | 2019-03-21, score 55, 14,446 views, "no administrator rights, I cannot install what I need" |
| A | github.com/primer3-org/primer3/issues/12 | 2018-07-29 (closed), "100K+ invocations of ntthal" |
| A | github.com/primer3-org/primer3/issues/18 | 2019-01-11, Windows build failure `sys/mman.h` |
| A | github.com/primer3-org/primer3/issues/94 | 2026-03-14, "compilation error on Archlinux with gcc-15" |
| A | pmc.ncbi.nlm.nih.gov/articles/PMC19045/ | SantaLucia 1998 unified nearest-neighbour tables, open access |
| A | raw.githubusercontent.com/biopython/biopython/master/Bio/SeqUtils/MeltingTemp.py | BSD-3 dual-licensed reference tables (`DNA_NN3`, Allawi & SantaLucia 1997) to validate against |
| A | snapgene.com/pricing | "Academic Users Per Year 1 $360", "Annual Student $149 Per Year" |
| A | unafold.org/DNA_form.php | server-side single-sequence folding form |
| A | pmc.ncbi.nlm.nih.gov/articles/PMC4086104/ | PrecisePrimer, an example of the server-side web design pattern |
| B | greenbuildingadvisor.com/question/mold-inside-cavity-wall | 2024-09-02, "found mold on the plastic under the drywall", on the insulation too |
| B | greenbuildingadvisor.com/question/condensation-calculator-by-ci-construction-instruction | 2022-03-29, "the interior RH and Temp is set 30% and 70°F ( I didn't see a way to change)" |
| B | forum.buildhub.org.uk/topic/39826-thermal-bridge-calculations/ | 2024-07-30, asking to compute Psi values themselves or via an inexpensive service |
| B | greenbuildingadvisor.com/question/brick-house-insulation | 2017-12-29, owner self-designing a multi-layer retrofit |
| B | forum.heatinghelp.com/discussion/202627/manual-j-heat-loss-calculation | "You can always make the manual J come out to the BTU that you need it to, by increasing the infiltration number" |
| B | greenbuildingadvisor.com/question/help-me-bust-this-comical-manual-j-calculation | "trying to work backwards through the calculations" of a report with no design temps |
| B | wufi.de/en/products/ | "Available as 1-year license and 5-year license"; free WUFI Light needs name + email, "limited to 1 year", "export functions are limited"; student licence needs apply/agreement/review |
| B | betterbuilding.io/hygrothermal-moisture-modelling-better-building | in-browser ISO 13788 / ASHRAE 160 HAMT, "Validated against WUFI", behind Login / Plans / Book a Demo |
| B | mosartgroup.com/tools/condensation-dew-point | free browser Glaser screen with layered build-up editor; own copy: "A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture." and "we run it in WUFI over a full year to see if it dries" |
| B | sinfonia-smartcities.eu/en/knowledge-center/condensation-tool | Passive-House-adjacent tool shipped as a document/spreadsheet; "the moisture transfer theory is complex and requires information that is typically hard to gather" |
| B | assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf | Crown/OGL: BS EN ISO 13788 = "one-dimensional steady-state assessment method"; BS EN 15026 = 1-D transient with WUFI; "minimum temperature of 15°C and a minimum internal surface temperature factor (fRsi) value of 0.75 in order to minimize the risk of mould growth"; Category 4 "risky build-ups ... require specialist assessment, potentially with some transient hygrothermal modelling" |
| B | windows.lbl.gov/software/therm | THERM is Windows desktop software |
| C | eevblog.com/forum/projects/sallen-key-hp-filter-driving-me-nuts/ | 2016, "I fiddled with the wizard untill it gave me a 4th order Butterworth with 2 active stages" ... "It's not 80dB. It's 60dB ... the first stage does a fine 40dB job, the second does only 20" |
| C | eevblog.com/forum/projects/free-analog-filter-design-tool-spreadsheets-for-sallen-key-and-mfb-filters/ | 2026-02-17, an engineer rebuilt filter design as unlocked Excel workbooks |
| C | ti.com/lit/an/snoa224b/snoa224b.pdf | AN-779 (Sallen & Sallen-Key), worked tables usable as a numeric fixture |
| C | ltspice.analog.com/, qucs.github.io/ | incumbent simulators, desktop install (Qucs last release 2017) |
| rejected | engineering.stackexchange.com/questions/45508 | 2021-08-08, 3,069 views, "head loss of 1002m per 100m of pipe, which seems highly improbable!" |
| rejected | engineering.stackexchange.com/questions/44765 | 2021-06-21, 0 answers, "barked up the wrong tree using Hazen-Williams" |
| rejected | engineering.stackexchange.com/questions/28139 | 2019-04-28, "the necessary Net Positive Suction Head cannot exceed that which is required" |
| rejected | engineering.stackexchange.com/questions/23953 | 2018-09-27, 0 answers, Colebrook-White unsteady outflow |
| rejected | engineering.stackexchange.com/questions/61908 | 2024-11-04, continuous multi-span non-prismatic beam in Excel |
| rejected | diy.stackexchange.com/questions/231378 | 2021-08-04, 0 answers, leach-field sizing with no code traceability |
| rejected | fhwa.dot.gov/engineering/hydraulics/software/hy8/ | "only compatible with 64-bit Windows-based operating systems", "usually this requires administrator permissions" |
| rejected | mepcalculators.com/calculators/npsh-suction-lift-calculator/ | free NPSH page gated behind "Sign in / Register ... Create free account" |
| rejected | physics.stackexchange.com/questions/457280 | 2019-01-28, score 15, "average of distance and time and then the velocity, or ... average the velocity?" |
| rejected | nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1297.pdf | NIST TN 1297, GUM uncertainty propagation |
| rejected | electronics.stackexchange.com/questions/681391 | 2023-09-14, Webench returned "2.2µH with an inductor ripple current percentage of 257%" |
| rejected | electronics.stackexchange.com/questions/744339 | 2025-04-20, Smith-chart matching-location confusion (geometry, not arithmetic) |
| rejected | up.codes/s/conductor-properties | NEC Ch. 9 Table 8 conductor properties |
| rejected | github.com/openrocket/openrocket/issues/3183 | 2026-07-16, "~590 m flight on one run and a ~1 m apogee on the next, depending only on the turbulence seed" |
| rejected | github.com/openrocket/openrocket/issues/2892 | 2025-09-19, ground hit velocity wrong vs 22.02 and hand calculation |
| rejected | github.com/openrocket/openrocket/issues/2489 | 2024-05-31, weathercocking differs between OpenRocket, RockSim, RASAero |
| rejected | github.com/RocketPy-Team/RocketPy/issues/1241 | 2026-11-27, "The two numbers are measured from different zero points" (AGL vs ASL) |
| rejected | nar.org/ModelRocketSafetyCode, nakka-rocketry.net/articles/Barrowman.NARAM-8.pdf, openrocket.info, rocketpy.org | safety code rule, Barrowman caliber rule, desktop install path, pip/Python-3.10 requirement |

## Checked and rejected as evidence (recorded so nobody re-uses them)

- `promega.com/resources/tools/biomath/` — 200, but the page body contains no "Melting", "Tm
  calculator", "primer" or "GC" text; it is concentration/unit conversions. Do not cite it as a Tm
  tool.
- `thermtest.com/u-value-calculator` — 200, no calculator present (instrument marketing page).
- `skyciv.com/free-beam-calculator/` — 200, free single-span beam page; fine as prior art only.
- `eu.idtdna.com/calc/analyzer` — HTTP 302 to a regional host, form never read programmatically.
  Treated as *unverified* and flagged as such wherever it appears in `project/ideas.md`.
- `openrocket.sourceforge.net/techdoc.pdf` — 403 from this host; the RK4 statement was not
  independently confirmed and is not quoted.
- `en.wikipedia.org/wiki/Glaser_method`, `/wiki/Magnus_formula`, `engineeringtoolbox.com/dew-point-d_408.html`,
  `biostars.org`, `seqanswers.com`, `eng-tips.com`, all Reddit URLs (www and old), `structx.com`,
  `rftools.net` — 403/404/DNS-fail from this host. Nothing in `project/ideas.md` rests on them.

## Crowding checks

- `python3 scripts/devpost_search.py "primer dimer"` → `total_matches=0`.
- `... "PCR primer design"` → 5 hits, 2 of them winners, all agentic/AI-framed
  (SeqCraft "browser-native DNA engineering workspace where AI agents use WebMCP", Callio Labs
  "Agentic Genomics", "Algorithmic Primer Design" tagged claude/cursor) or a Flask primer finder.
  None is a deterministic set-level dimer report.
- `... "dna melting temperature"` → 5 hits (two C calculators, UniBio, the claude/cursor primer tool).
- `... "wall condensation"` → 6 hits, none a physics calculator (nearest is MOULDERGEIST, a damp
  *rights and remedy* tool — evidence that damp is judged to be a real problem, not that the physics
  tool exists).
- `... "thermal bridge"` → 287 hits (phrase-split noise), none relevant. `... "active filter design"`
  → 977 hits (noise), none relevant. `... "primer dimer check calculator"`,
  `... "sallen key active filter design E-series"` → 0 hits.
- GitHub code/repo search: `glaser condensation` → 6 repos, of which `bztes/vibes-imma`
  (Svelte, created 2026-10-25, 0 stars, no hosted homepage) is *"Dew point calculator for wall
  build-ups using the Glaser method"* — disclosed as prior art in Idea B.
  `michele-libralato/glaser_method_octave` (EN ISO 13788:2013 in Octave, 2018, no licence file) and
  `SustainableUrbanSystemsLab/GlaserMethod` (Jupyter, pushed 2025-10-19, no licence file) are
  validation anchors, not copy sources, because neither declares a licence.
- npm `primd` → 404 (the 2026 paper's claimed browser library was not found under that name; the
  "first browser oligo tool" claim is therefore NOT made anywhere in the dossier).
