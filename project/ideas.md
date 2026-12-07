# Candidate ideas

STEM for Tomorrow 2026 — Stage 1. Built 2026-12-07 from `pipeline/templates/ideas.md` under
`idea_selection: evidence-first`. 11 days to the deadline, `slice_candidates: 1`.

The dossier was written deliberately **unranked** and given to a fresh session on a different model
family, which applied `idea-cross-check` with its own independent searches and wrote
`evaluation/idea-cross-check.md` (verdicts: A `needs validation`, B `supported`, C `contradicted`).
The human supervisor reviewed that file and chose **Idea B — Wall Verdict**. Only candidates carrying
`- Verdict: supported` may remain as candidates here (`scripts/gate.py` `evidence_first_ideas()`), so
Ideas A and C were moved into `## Search and rejections` below, with their evidence and the reviewer's
counterevidence intact. Their full pre-review dossier fields are preserved verbatim in
`evidence/research/pre-review-dossiers.md`, marked as a historical record rather than live claims.

Builder citations were re-fetched on 2026-12-07 and quote-checked against the bytes returned; the
method, the raw probe output and the links that failed are logged in
`evidence/research/source-check.md`. The reviewer independently re-verified the Idea A and Idea B
anchors verbatim (via the Stack Exchange API, since those HTML pages return 403 to this host) and
downloaded the OGL gov.uk PDF. Where a source could not be read, it is labelled unverified rather
than quoted.

## Track comparison

Official sources: `project/devpost/overview.txt`, `project/devpost/rules.txt`, and the live pages
https://stem-for-tomorrow.devpost.com/ and https://stem-for-tomorrow.devpost.com/rules/. Weights are
verbatim from "Judging Criteria": Innovation 25%, Technical Implementation 25%, Real-World Impact
20%, Functionality & Execution 20%, Presentation & Documentation 10%.

| Track or prize | Requirements | Judging criteria | Opportunity and risk | Official source |
| --- | --- | --- | --- | --- |
| Engineering & Infrastructure | "Robotics, transportation, aerospace, civil engineering, and mechanical systems." | All five; Engineering Innovation Award ($0 cash + other prizes) rides on the same entry. | Idea C (analog filter design) is squarely "engineering methodology" and its math is checkable against a published TI app note. Risk: narrower human stakes than the other two, so Real-World Impact (20%) must be argued through the cost of a respun board. | https://stem-for-tomorrow.devpost.com/ |
| Mathematics & Physics | "Computational modeling, mathematical visualization, simulations, and optimization." | Excellence in Science & Mathematics ($0 cash). Rewards visible method. | The best fit for Idea B (heat and vapour transport through a layered solid, plotted) and the honest secondary track for A and C. Risk: "mathematical visualization" tempts a pretty graph with no decision in it — the rubric's Impact weight punishes that. | https://stem-for-tomorrow.devpost.com/ |
| Environmental Science & Sustainability | "Renewable energy, climate solutions, conservation, and sustainable development." | Social Impact Award ($0 cash). | Idea B fits via retrofit energy demand and unhealthy damp homes. Risk: no climate or energy *dataset* is being modelled, so it must not be dressed up as a carbon tool. | https://stem-for-tomorrow.devpost.com/ |
| Biology & Healthcare | "Healthcare technology, biological simulations, accessibility, and public health." | Social Impact Award ($0 cash). | Idea A fits "biological simulations" and the accessibility angle (a locked-down school or lab PC still computes). Risk: any wording that hints at clinical or diagnostic use is out of scope and dangerous under the misrepresentation disqualifier. | https://stem-for-tomorrow.devpost.com/ |
| Computer Science & AI | "Software development, machine learning, automation, and emerging technologies." | Technology & AI Innovation Award ($0 cash). | Available to all three (client-side engineering is the deliverable), but deliberately not the headline: 25% of the score asks for "scientific accuracy", and this hackathon's own winner pattern is "the science is the product". An AI-wrapper pitch competes on the weakest axis. | https://stem-for-tomorrow.devpost.com/ |
| Open Innovation | "Any original STEM-related project that addresses a meaningful problem." | Grand Prize / 2nd / 3rd: $50 / $30 / $20 — the only cash on the table, and every project is eligible for it. | Highest expected value, and all three candidates are written for it. Risk: none specific to the track. | https://stem-for-tomorrow.devpost.com/rules/ |
| .XYZ domain giveaway | "$7,500 in Retail Value", "up to 350 participants will receive a free .xyz domain registration for one year", redeem by 2027-01-31. | Not judged; no extra deliverable found on any page. | Free extra outcome from the same submission. The human redeems it. | https://stem-for-tomorrow.devpost.com/ |

## Search and rejections

Who and where: five parallel research passes over practitioner communities and code hosts —
Engineering / Physics / Electronics / Biology / Academia Stack Exchange, Green Building Advisor,
Heating Help, BuildHub, Green Building Forum, the EEVblog forum, GitHub issue trackers
(primer3-org, openrocket, RocketPy-Team), vendor and agency documentation (TI, FHWA, EPA, LBNL,
WUFI, SnapGene, UNAFold, Primer3, gov.uk), plus `python3 scripts/devpost_search.py` for crowding and
`api.github.com` / `registry.npmjs.org` for existing implementations. Full probe log in
`evidence/research/source-check.md`.

Scenes that failed, with the public evidence and the observation that might change the conclusion:

- **Pipe friction, culvert and NPSH sizing (hydraulics).** The pain is real and, of everything
  found, the most vivid: a designer writes "when I plug my values into the Hazen-Williams equation,
  I get a water head loss of 1002m per 100m of pipe, which seems highly improbable!"
  (https://engineering.stackexchange.com/questions/45508, 2021-08-08, 3,069 views, one answer) and a
  utility engineer's unsteady Colebrook problem sits unanswered for years
  (https://engineering.stackexchange.com/questions/23953, https://engineering.stackexchange.com/questions/44765).
  The government tools are Windows-only and need admin rights ("only compatible with 64-bit
  Windows-based operating systems … usually this requires administrator permissions",
  https://www.fhwa.dot.gov/engineering/hydraulics/software/hy8/), and a free NPSH page hides behind
  "Sign in / Register — Create free account" (https://mepcalculators.com/calculators/npsh-suction-lift-calculator/).
  **Rejected as the shortlisted idea, not as a finding:** the decisive input is the visitor's own
  pipe geometry, roughness and pump curve — a judge with no pump in front of them gets an answer
  about nothing, and a defensible NPSH verdict needs a manufacturer pump-curve dataset we cannot
  licence. The *mechanism* is kept and absorbed into all three candidates: refuse to compute outside
  a formula's validity range and say so. What would change this: a public, licensed pump-curve set,
  or reframing to a teaching case where the numbers are given.
- **Model rocketry flight prediction.** Strongest first-hand technical evidence of any domain:
  "Identical settings produce a full ~590 m flight on one run and a ~1 m apogee on the next,
  depending only on the turbulence seed"
  (https://github.com/openrocket/openrocket/issues/3183, 2026-07-16), ground-hit velocity contradicting
  hand calculation (https://github.com/openrocket/openrocket/issues/2892), three simulators disagreeing
  on weathercocking (https://github.com/openrocket/openrocket/issues/2489), and a reported model error
  inflated 10x by an AGL/ASL datum mix-up (https://github.com/RocketPy-Team/RocketPy/issues/1241).
  Rejected because OpenRocket is free, mature and desktop-installed
  (https://openrocket.info/, "Windows macOS Linux JAR Download") while RocketPy already does 6-DOF
  Monte-Carlo (https://rocketpy.org/, `pip install`, Python ≥ 3.10): a browser version of either is a
  port, not a new idea, and the differentiator we would actually be selling — "the number is
  defensible" — is a claim about rigour that is hard to show in ten seconds. Needs an atmosphere and
  motor-thrust dataset with usable licensing. What would change this: a scenario no desktop tool
  covers, e.g. a club's pre-flight safety-code check computed from a phone in the launch field.
- **Uncertainty propagation for student lab reports.** Highest community signal in the physics set:
  "What is better, to first calculate the average of distance and time and then the velocity, or to
  calculate the velocity ten times and then average the velocity?"
  (https://physics.stackexchange.com/questions/457280, score 15, 8 answers, 2,857 views), with the
  authority available as public-domain (NIST TN 1297,
  https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1297.pdf). Rejected because the payoff
  is an *explanation* of a method choice, which is closest to an LLM-shaped answer and thinnest on
  Innovation (25%); the tool would compete with a textbook. What would change this: pairing it with a
  decision the data cannot otherwise support.
- **Mains/DIY-solar voltage drop and cable sizing.** Genuine numeric contradiction between a free
  calculator and the code table, on a fire-safety question
  (https://www.eevblog.com/forum/beginners/transporting-12v-10a-over-about-10-meters/, and
  https://up.codes/s/conductor-properties for NEC Ch. 9 Table 8). Rejected on risk, not demand:
  jurisdiction-specific code tables plus a safety verdict means an unsourced or out-of-date row
  becomes either a misrepresentation or a hazard, and we cannot licence the standard text.
- **qPCR efficiency and ΔΔCq.** A person reporting "I have struggled with my qPRC results for over 5
  months" with zero answers (https://biology.stackexchange.com/questions/114209) is exactly the scene
  we want, but the input is the visitor's own Cq plate export — no outsider can try it in ten seconds
  — and the instrument vendors already ship it. Kept as evidence that the *displayed-equation* gap in
  Idea A is real, not as a candidate.
- **Thermal-bridge Ψ and 2-D fRsi.** Real, and priced out of reach
  ("calculating thermal bridge psi values themselves or … having an inexpensive service calculate
  those for you?", https://forum.buildhub.org.uk/topic/39826-thermal-bridge-calculations/, 2024-07-30).
  Rejected as a standalone product because the authority forbids it: the UK government's own summary
  states BS EN ISO 13788 is "a one-dimensional steady-state assessment method", so a 1-D browser tool
  cannot honestly produce a junction Ψ (LBNL THERM, https://windows.lbl.gov/software/therm, is the
  real answer). The 1-D surface-temperature verdict that *is* defensible (fRsi ≥ 0.75, Tsi ≥ 15 °C)
  is folded into Idea B.
- **"AI STEM tutor" and lab-simulation-with-an-AI shapes.** Excluded on the rubric's own wording, not
  on taste: 25% of the score is "scientific accuracy, engineering methodology", and the
  `AGENTS.md` product bar rejects "generic chat wrappers around an LLM". No LLM appears in any candidate.
- **Fetch-blocked communities.** Reddit (`www` and `old`, both hosts), `biostars.org`,
  `seqanswers.com`, `eng-tips.com`, `rocketryforum.com` and `structx.com` all returned 403/404/DNS
  failure to this machine, so no quote from them is used. If a human can read those threads in a
  browser, the strongest lead to check there is whether wet-lab users already run a batched
  OligoAnalyzer workflow that would make Idea A feel like a copy.
- **Most promising untested lead.** The validity-flag mechanism itself — a calculator that refuses to
  answer when the input is outside the equation's published range (the 1002 m/100 m case) — is
  absorbed into all three candidates and is the single most reusable piece of this research.

### Idea A — Primer Deck: dropped, `needs validation` in the independent review

- Verdict and decision: `needs validation` in `evaluation/idea-cross-check.md` §Idea A; the human supervisor accepted the review on 2026-12-07 and Idea A is not built. The original dossier fields are preserved verbatim in `evidence/research/pre-review-dossiers.md`.
- The pain is real and was re-verified verbatim by the reviewer through the Stack Exchange API: "I attempted PCR a total of 17 times, and I have not found the correct length of sequence in electrophoresis" (https://biology.stackexchange.com/questions/82562/gene-cluster-of-interest-not-being-amplified-in-pcr, 2019-04-06) and someone comparing "Forward Tm: 50.14 … Reverse Tm: 51.67" against "the 57C that I used in my reaction" with no gradient thermocycler (https://biology.stackexchange.com/questions/866/does-an-annealing-temp-higher-than-primers-tm-contribute-to-primer-dimer, score 13, 22,607 views).
- Rejection reason — the dossier's central claim is false as written. Nothing in the free path failing to tell you whether two primers in the same tube anneal is contradicted by **Thermo Fisher Multiple Primer Analyzer**: free, no login, and computing entirely client-side (the reviewer read the page source — the nearest-neighbour tables and the pairwise dimer search run in the tab, updating on keyup), accepting a pasted multi-primer table and reporting "Self-Dimers" and "Cross Primer Dimers" across all N(N−1)/2 pairs with ASCII alignment diagrams. https://www.thermofisher.com/us/en/home/brands/thermo-scientific/molecular-biology/molecular-biology-resource-library/thermo-scientific-web-tools/multiple-primer-analyzer.html Both headline differentiators — set-level cross-dimer output and "the sequence never leaves the tab" — are matched by a mainstream incumbent, so "no free browser tool answers it in one go" must never appear in any copy.
- What survives is narrower and costs a validation round first: Thermo's verdict is a heuristic alignment flag on 1986-era modified Breslauer parameters, dialled by a 1–10 "sensivity [sic]" control, described by its own page as "a preliminary guide… not conclusive data", and it has documented false negatives — Meagher et al. 2018 wrote "The multiple primer analyzer did not identify any problematic self-dimers involving the DENV1/3 BIP" and fell back to their own ΔG thermodynamics (https://pmc.ncbi.nlm.nih.gov/articles/PMC5922443/). Quantitative SantaLucia-1998 duplex ΔG at the user's own annealing temperature with the equation and parameter table printed is a genuine gap, but it only becomes a product after a demonstrable case where the ΔG verdict and the free incumbent **disagree** exists in the repo.
- Citation corrections the reviewer caught, recorded so they are not repeated: primer3 issue #12 "Batching multiple sequences in ntthal" (2018-07-29) is closed with 3 comments, not unanswered (https://github.com/primer3-org/primer3/issues/12), and issue #94 (2026-03-14) is titled "SunOS header workaround breaks compilation with gcc-15" (https://github.com/primer3-org/primer3/issues/94). The feasibility anchors held: the parameter paper is open access (https://pmc.ncbi.nlm.nih.gov/articles/PMC19045/) and the BSD reference implementation is reachable (https://raw.githubusercontent.com/biopython/biopython/master/Bio/SeqUtils/MeltingTemp.py).
- What would revive it: the positioning rewrite naming Thermo as the best free alternative, a built-in disagreement fixture (the Meagher DENV1/3 self-dimer case), and parity with Biopython `Tm_NN` inside ±0.5 °C / ±0.3 kcal/mol. Roughly half a day of validation before a 3–4 day build — not worth taking from Idea B inside 11 days.

### Idea C — Real Filter: dropped, `contradicted` in the independent review

- Verdict and decision: `contradicted` in `evaluation/idea-cross-check.md` §Idea C; the human supervisor accepted it. Idea C is not built and no EE copy will reference it. Its original dossier fields are preserved verbatim in `evidence/research/pre-review-dossiers.md`.
- Evidence retained: the 2016 incident is genuine and quoted verbatim — a wizard that plots 80 dB where the bench gives 60, "the first stage does a fine 40dB job, the second does only 20" (https://www.eevblog.com/forum/projects/sallen-key-hp-filter-driving-me-nuts/), and an engineer rebuilding the calculator in unlocked Excel in 2026 (https://www.eevblog.com/forum/projects/free-analog-filter-design-tool-spreadsheets-for-sallen-key-and-mfb-filters/).
- Rejection reason — the mechanism sold as the gap already ships in the tools this dossier itself cites. A reply inside the anchor thread states "Actually, the wizard simulates the influence of component spread and with 1% res and 5% caps it's not all that bad", i.e. the free browser tool the user was already using on that exact occasion does tolerance analysis. ADI documents a "Component Values (Standard)" step (https://www.analog.com/en/resources/app-notes/an-649.html) and states the behaviour outright: rounding to the closest standard value, and a realised response "slightly different from the ideal transfer function if resistor and capacitor tolerances other than 0% are chosen" (https://jimsquire.com/teaching/ee230/materials/AFD%20User%20Guide.pdf). TI FilterPro likewise "selects capacitors from standard E6... E12, E24 values" (https://www.ti.com/lit/an/sbfa001c/sbfa001c.pdf). And the community workaround already implements the core feature: the 2026 workbooks publish a "Final-check section: plug in rounded E96 resistors to see actual fc and Q" step.
- Second defect: the causal story was the builder's hypothesis presented beside an anecdote that does not diagnose itself. The 2016 thread never rules out op-amp gain-bandwidth, capacitor temperature/voltage coefficient or stage interaction, so "E-series rounding silently changed each stage's fc and Q" cannot be claimed as that incident's cause — the first-hand source does not describe the occasion the product answers.
- Per `idea-cross-check` calibration the Excel workbook alone would not have been enough to reject (different ecosystem, install friction). What did it was the mainstream, free, browser incumbent the same user was already on. The residual deltas — browser instead of Excel, ideal-vs-realised overlay, per-stage attribution, printed equations — are presentation on an existing workflow, which cannot be scored honestly against a 25% Innovation weight.
- What would revive it: all three of (a) a human confirming in a real browser that ADI Filter Wizard cannot snap to standard values or re-plot the realised response — analog.com is network-blocked from this host (HTTP 000), so neither builder nor reviewer could test it; (b) a reproducible case where rounding rather than GBW is the demonstrated root cause; and (c) repositioning as an explicit teaching/transparency tool.

## Idea B: Wall Verdict — condensation and mould risk through a wall build-up, monthly not just design-day

- User: a homeowner doing a solid-wall internal insulation retrofit, or the small practice architect writing the build-up for them, before the plasterboard goes up.
- Problem: whether a build-up will get wet inside, and grow mould, is decided from steady-state guesswork. The free calculators either hard-code the exact inputs that matter or stop at one dew-point number; the tools that answer it properly are paid, Windows-only, or a sales funnel. The failure surfaces as black mould behind a finished lining, months later.
- First-hand evidence: https://www.greenbuildingadvisor.com/question/mold-inside-cavity-wall (2024-09-02) — an owner who insulated their house writes "when I opened the wall from outside to run some conduits and to my surprise found mold on the plastic under the drywall. The mold is on the outside facing side of the plastic and also on the fiberglass insulation"; and https://www.greenbuildingadvisor.com/question/condensation-calculator-by-ci-construction-instruction (2022-03-29) — a builder using a free online condensation calculator reports "the interior RH and Temp is set 30% and 70°F ( I didn't see a way to change)" and concludes "one must follow code or perform an independent ASHRE Fundamentals or WUFI analysis to be sure". These establish both halves: the incident happened to a real finished assembly, and the free tool's locked inputs are what sends people away from it.
- Today they: read forum threads and copy a detail that "seems right", or self-design a stack of layers (documented at https://www.greenbuildingadvisor.com/question/brick-house-insulation, 2017-12-29, an owner specifying 2×6 plus 2 in polyiso plus mineral wool plus a smart membrane alone), or commission a paid report. Where a heat-loss number is involved, the workaround is a contractor calculation they cannot audit — "You can always make the manual J come out to the BTU that you need it to, by increasing the infiltration number to 2 or 3 air changes per hour" (https://forum.heatinghelp.com/discussion/202627/manual-j-heat-loss-calculation), and "His report does not show the design temps, so I am trying to work backwards through the calculations" (https://www.greenbuildingadvisor.com/question/help-me-bust-this-comical-manual-j-calculation). Cost: tear-out and mould remediation, a held-up certification, or a life spent with damp.
- Best alternative: WUFI (https://wufi.de/en/products/ — sold as "1-year license and 5-year license"; even the free WUFI Light needs "your name and email address", is "limited to 1 year", and has "export functions are limited", while a student licence requires applying, an agreement of use and manual review); LBNL THERM (https://windows.lbl.gov/software/therm, Windows desktop); the Passive-House-affiliated SINFONIA condensation tool, distributed as a document/spreadsheet whose own page concedes "the moisture transfer theory is complex and requires information that is typically hard to gather" (http://www.sinfonia-smartcities.eu/en/knowledge-center/condensation-tool); Better Building, which is exactly our product in a browser — "hygrothermal modelling … to ISO 13788, ASHRAE 160" and "Validated against WUFI" — behind Login / Plans / Book a Demo (https://betterbuilding.io/hygrothermal-moisture-modelling-better-building); and, closest of all, Mosart's free no-install Glaser screen with a layered build-up editor (https://mosartgroup.com/tools/condensation-dew-point), whose own footnote states "A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture" and "we run it in WUFI over a full year to see if it dries". There are also hobby implementations, e.g. https://github.com/bztes/vibes-imma (Svelte, created 2026-10-25, "Dew point calculator for wall build-ups using the Glaser method"), plus Octave and Jupyter versions with no declared licence (https://github.com/michele-libralato/glaser_method_octave, https://github.com/SustainableUrbanSystemsLab/GlaserMethod).
- Reason to switch: the gap that Mosart's own copy admits is the product. Between a free steady-state screen and a paid, install-and-email-to-get WUFI run sits the monthly method of BS EN ISO 13788 — twelve steady-state solves over monthly conditions, giving condensed quantity against available drying capacity, plus the surface mould threshold. That is implementable in the browser, is named in a public-domain government document, and no free hosted tool found in this search does it, or lets you compare two candidate build-ups side by side.
- Try-it moment: input — a one-click preset: 275 mm solid brick, 50 mm internal insulation, 12.5 mm plasterboard, 20 °C / 60% RH inside, UK winter design outside. Action — the page draws the temperature line and the vapour-pressure line against the saturation-pressure curve across the layer stack, in under a second. Result — the interface where vapour pressure crosses saturation is highlighted, with a verdict line citing the standard, and a comparison column showing the same wall with the insulation moved to the outside face, which clears the flag. Intended reaction: the visitor drags a layer or flips the order and watches the risk change — the moment the physics becomes theirs. Observed or hypothesis: hypothesis, though the Mosart page proves practitioners already accept a browser Glaser screen as a "flag it, don't clear it" tool.
- Core flow: 1. Choose a preset or edit a layer stack (material, thickness in mm, order outside → inside). 2. Set indoor temperature and RH, the outdoor design condition, and pick a climate preset (published monthly means, labelled as example data). 3. Solve series conduction for layer temperatures, then vapour diffusion using each layer's vapour resistance sd = μ·d, per month. 4. Verdicts: interstitial condensation plane and annual condensed quantity against drying capacity (ISO 13788 monthly method), internal surface temperature and fRsi against the published mould threshold, and U-value per ISO 6946 — each printed with the clause it is being checked against and the material source. 5. Compare up to three build-ups side by side and copy a text report. Every material row shows λ, μ and its citation; the limitation (1-D, steady-state per month, no moisture storage, no rain) is stated on the result screen, not buried.
- Feasibility: two dependencies. First, a *licensed and citable* material property table for λ and μ — this is the risk; the fallback is a curated ~25-material table drawn only from public-domain or openly published sources, each row carrying its citation, and dropping any material we cannot source. Second, monthly climate data — solved by shipping a small built-in set of published monthly means as labelled presets rather than calling a weather API (which would break the no-key rule). Verification anchors: reproduce a published worked Glaser example and cross-check against the Octave ISO 13788 implementation's outputs, plus a hand-computed two-layer wall asserted in a test fixture; the thresholds themselves come verbatim from https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf, which states that at 20 °C inside and 0 °C outside "all surface temperatures (Tsi) should have a minimum temperature of 15°C and a minimum internal surface temperature factor (fRsi) value of 0.75 in order to minimize the risk of mould growth", and that Category 4 assemblies are "by definition 'risky' build-ups [that] require specialist assessment, potentially with some transient hygrothermal modelling". 4 days of the 11.
- Rubric fit: Environmental Science & Sustainability (primary), Mathematics & Physics (secondary — "computational modeling, mathematical visualization"), Open Innovation. Innovation (25%) — the monthly verdict and the three-build-up comparison at zero install, zero email, zero licence, against a paid/incumbent field; explicitly *not* claimed as the first browser Glaser tool, because it is not. Technical Implementation (25%) — an ISO-named method with published thresholds, and its own limitations printed. Impact (20%) — damp and mould in real homes is a health and money problem, and the retrofit wave is national policy. Functionality (20%) — closed-form physics, fixture-testable, no external calls.
- Kill criterion: if in one day we cannot assemble a material table in which **every** row has a citable, re-usable source, or if our steady-state output cannot be made to reproduce a published worked Glaser example within tolerance, Idea B is cut. It is also cut if the honest 1-D verdict reads as a shrug — "your wall might get damp, talk to a specialist" — rather than a decision a retrofit owner can act on; that would fail the truthfulness bar without adding value over the government's own advice.

### Absorb and beat (Idea B)

- Absorb: Mosart's layered build-up editor with the per-interface Pv/Psat comparison and its "flags details that need full WUFI" honesty; WUFI's material-database and profile-graph presentation; Better Building's standards-compliance framing (ISO 13788 / ASHRAE 160 named in the result); the paid consultant report's structure (https://www.feaservices.co.uk/app/download/27339754/Example+THERMAL+PERFORMANCE+CALCULATION+condensation.pdf, which cites "condensation risk analysis as stated in ISO 13788" — fetched 200, 6.1 MB).
- Beat: no licence term, no name-and-email registration, no install, no 10-minute "build your first model", and the ability to put two or three build-ups side by side and see which one dries — which none of the free pages found here offer.
- Honest positioning: we are a screening tool, exactly as the government document frames ISO 13788, and we say so on the result screen. We do not claim WUFI, THERM or 2-D equivalence.

## Recommendation

- Decision: shortlist

Shortlisted: **Idea B — Wall Verdict**, monthly BS EN ISO 13788 condensation, drying and surface-mould
screening for a layered wall build-up, with up to three build-ups compared side by side in the browser.
Chosen by the human supervisor on 2026-12-07 after reading
`evaluation/idea-cross-check.md` (independent evaluator, fresh session, its own public searches,
verdicts A `needs validation` / B `supported` / C `contradicted`); `human_approved_idea: yes` in
`STATE.md`. Per `scripts/gate.py` `evidence_first_ideas()` only a block the review marks
`- Verdict: supported` may stay as a candidate, which is why A and C now live in
`## Search and rejections` with their evidence rather than above.

**Why Idea B won.** It is the only candidate whose differentiation survived adversarial independent
search untouched. Every quote the review checked came back verbatim; the authority is genuine and
openly reusable (the Crown-copyright Open Government Licence research summary states "all surface
temperatures (Tsi) should have a minimum temperature of 15°C and a minimum internal surface temperature
factor (fRSi) value of 0.75 in order to minimize the risk of mould growth" and defines
fRsi = (Tsi – Te) / (Ti – Te),
https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf);
and the reviewer's *own* counter-searches over the free browser condensation tools — Mosart, Borst
Engineering & Construction, nanoHUB thermalcond, CCHRC — returned only design-condition single-point
Glaser screens, with the closest incumbent's own copy conceding "A steady-state Glaser screen, not a
WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture". No free, no-login
browser tool doing the twelve monthly solves (condensed quantity against available drying capacity) or
multi-build-up comparison was found. Incumbent friction is documented rather than assumed: WUFI needs a
licence and registration, LBNL THERM is Windows desktop, Better Building — our product, to ISO 13788 —
sits behind Login / Book a Demo. The physics is closed-form and fixture-testable, which answers the 25%
Technical Implementation weight with computation rather than a prompt, and damp, mouldy homes answer the
20% Impact weight with evidence already in the dossier. Four estimated build days against 11 remaining
leaves room for the second slice, validation, demo video and submission.

**Why Idea A lost.** Its headline claim is contradicted by the mainstream incumbent: Thermo Fisher's free
Multiple Primer Analyzer already runs set-level cross-dimer analysis entirely client-side, so "no free
browser tool answers it in one go" cannot be said. What is left — quantitative SantaLucia-1998 duplex ΔG
at the user's own annealing temperature, against a heuristic flag with a documented false negative
(https://pmc.ncbi.nlm.nih.gov/articles/PMC5922443/) — is scientifically sound and salvageable, but only
after a positioning rewrite plus a disagreement fixture, i.e. validation work ahead of a 3–4 day build.

**Why Idea C lost.** Harder: the mechanism it sells already exists in the tools its own evidence names —
ADI Filter Wizard simulates component spread (stated inside the anchor thread) and documents standard
value rounding with a changed realised transfer function, TI FilterPro picks from standard E6/E12/E24
values, and the free 2026 Excel workbooks publish a "plug in rounded E96 resistors to see actual fc and
Q" final check. The causal story was also the builder's hypothesis, not the thread's finding. The
remaining differences are presentation, which cannot carry 25% Innovation honestly.

**Key claim still needing a test (Idea B's own kill criterion, run first, before any UI work).**
Whether a λ + μ material table can be assembled in which every row of a ~15–25 material core set
carries a citable, re-usable source. The reviewer's grep of the OGL R1_M10 summary found **no**
vapour-resistance (μ) tables in that document — it supplies thresholds, not material data — so μ and λ
must be sourced row by row from Open Government Licence publications or openly published manufacturer
data. Secondary tests: the solver must reproduce a published worked Glaser example within tolerance, and
the rendered verdict must read as a decision a retrofit owner can act on (which month fails, which
interface condenses, which build-up clears it) rather than the government's own "Category 4 … requires
specialist assessment" shrug. If the table cannot be sourced within one day, or the Glaser reproduction
fails, Idea B is cut per `AGENTS.md` rule 7 — code, README, claims and video alike.

**Two config values the next stage must decide**, left untouched here:
`project/config.json` `processes_user_input` is still `false` although Wall Verdict does take user input
(layer stack, indoor conditions, climate preset), and setting it `true` makes `scripts/gate.py:591`
demand real-input fixtures; `local_url` still points at the Vite default because no app exists yet.

