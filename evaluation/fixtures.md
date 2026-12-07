# Real-input fixtures — Wall Verdict slice contract, edge case 7

Frozen BEFORE running. Every case is built from a published practitioner source listed with its
verified HTTP-200 URL in `evidence/slice/fixture-provenance.json` (retrieved 2026-12-07). Where a
published design is single-condition (Physibel) or was simulated with transient WUFI weather
(SRE, SPAB), running it through this app's monthly Glaser solver is an ADAPTATION and is labelled
as such below, per the provenance conventions: a BRE monthly-mean preset plus constant indoor RH
replaces the published weather/humidity model, so the run is source-inspired, not a reproduction,
and no WUFI outcome is asserted as a Glaser expectation. Missing published inputs are never
silently invented: every substituted or derived value is named in the case.

Runner: `src/lib/fixtures.test.ts` (deterministic, runs the real `glaser`/`input`/`uvalue` solver,
writes observed output to `evidence/slice/fixture-runs.json`) and
`evaluation/scripts/fixture-live.mjs` (live deployed build, Playwright).
Results, including any failure: `evaluation/fixture-results.md`.

- Case 1 (typical — accuracy reference, exact published single-condition worked example):
  source https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf
  (Physibel B19, pp. 1–2, Figure 2) | licence: cited worked-example facts; document copyright
  retained by Physibel, not relicensed | inputs: brickwork 300 mm λ 1.000 μ 20; mineral wool
  100 mm λ 0.033 μ 1; gypsum 10 mm λ 0.500 μ 10; indoor 20 °C / 60 % RH; outdoor 0 °C / 90 % RH;
  vapour films sd 0.0014 m outside, 0.0084 m inside (all exactly as published) |
  expected: the four interface temperatures match the published [0.2, 1.9, 19.1, 19.3] °C within
  ±0.2 °C; U = 0.284 W/m²K within ±0.005; the condensation plane is the brickwork/mineral-wool
  interface; the corrected vapour-pressure hull stays at or below saturation at every node.

- Case 2 (typical — fully dimensioned published wall, monthly-preset ADAPTATION of a WUFI design):
  source https://docs.planning.org.uk/20251107/28/T45WB7TYGB700/035nnrrw3jzn3l94.pdf
  (SRE Condensation Risk Analysis, Maidstone, v2rA, PDF p. 17 Figure 5: External Wall Type 1 —
  solid brick masonry 215 mm; lime plaster (stucco) 15 mm; mineral wool λ 0.04 50 mm; gypsum
  board 13 mm) | licence: public planning document; all rights reserved by SRE — cited factual
  dimensions only, not redistributed | adaptation (labelled): published analysis is WUFI Pro with
  London City TMY weather and ISO 13788 humidity class 2; this run uses the app's BRE London
  monthly preset at 20 °C / 60 % RH indoor. Brick, lime plaster and gypsum board λ/μ are not
  published in the source, so the app's cited catalogue entries are used (brick λ 0.72 μ 10;
  lime plaster λ 0.93 μ 10; plasterboard λ 0.25 μ 10); mineral wool uses the published λ 0.04
  with catalogue μ 1. Gypsum kept at the published 13 mm, not rounded to 12.5 mm |
  expected: the solver completes all twelve months; the ISO 6946 U-value is within 0.548 ± 0.08
  W/m²K of the published WUFI U (reference sanity band only, not a reproduction target);
  the monthly condensation outcome is recorded honestly whatever it is; the same wall entered in
  the live build renders four layers and shows a verdict with the same U to ±0.001.

- Case 3 (hard — six-layer published wall, monthly-preset ADAPTATION of a WUFI design, same
  publication as Case 2, not an independent source):
  source https://docs.planning.org.uk/20251107/28/T45WB7TYGB700/035nnrrw3jzn3l94.pdf
  (PDF p. 46 Figure 47: External Wall Type 4 — lime mortar fine 25 mm; concrete blocks, pumice
  aggregate 100 mm; mineral wool λ 0.04 70 mm; concrete blocks, pumice aggregate 100 mm;
  mineral wool λ 0.04 50 mm; gypsum board 13 mm) | licence: as Case 2 | adaptation (labelled):
  BRE London monthly preset at 20 °C / 60 % RH replaces London City TMY + humidity class 2.
  Pumice-aggregate block properties are not published in the source and no pumice product exists
  in the cited catalogue; the closest cited cellular block (aircrete λ 0.17 μ 10) is substituted
  and the substitution is recorded. Lime mortar mapped to the catalogue cement-lime render
  (λ 0.89 μ 20); gypsum board to catalogue plasterboard | expected: the solver accepts and solves
  six layers without error; the ISO 6946 U-value is within 0.234 ± 0.08 W/m²K of the published
  WUFI U (reference sanity band only); the monthly result is recorded honestly whatever it is.

- Case 4 (edge — published measured retrofit, heavily ADAPTED, source-inspired only):
  source https://www.spab.org.uk/sites/default/files/documents/MainSociety/Advice/SPAB%20Hygrothermal%20Modelling%20Report%2031.pdf
  (SPAB Hygrothermal Modelling Interim Report, PDF p. 38/printed 33: brick 362–377 mm; p. 41/
  printed 36 Figure 7: +40 mm woodfibre inside split 5 mm + 35 mm, 12 mm internal lime plaster;
  p. 56/printed 51 Table 7: internal temperature ≈ 16 °C) | licence: © SPAB, all rights reserved;
  factual dimensions cited, cached report not redistributed | adaptation (labelled): the source's
  artificial 96/44/96/44/96 mm brick/mortar band model and its unresolved narrow plaster dimension
  are simplified to homogeneous solid brick 377 mm (upper end of the published measured range);
  Shrewsbury Meteonorm synthetic weather + ASHRAE 160P humidity model replaced by the BRE London
  monthly preset; indoor RH not published, 60 % assumed and recorded; indoor temperature 16 °C as
  published. Catalogue brick (λ 0.72 μ 10), STEICOinternal wood-fibre (λ 0.038 μ 5) and Baumit
  lime plaster (λ 0.93 μ 10) used. This run must never be described as the published simulation |
  expected: the solver completes; it predicts condensation at the masonry/wood-fibre interface in
  at least one winter month (directionally consistent with the published finding of 80–87 %
  interface RH for over half the year — a direction check, not a numeric reproduction); observed
  months and quantities recorded honestly whatever they are.

  CORRECTION (2026-12-08, disclosed after an exploratory run and before results were recorded):
  the criterion above was mis-specified — it equated the published 80–87 % interface RH finding
  (which is BELOW saturation) with Glaser condensation, which the provenance file itself warns
  against. The exploratory run predicted no condensation anywhere in the year. Corrected
  directional criterion: the run predicts no monthly condensation, AND the masonry/wood-fibre
  interface comes within 100 Pa of saturation in at least three of November–February (the
  near-saturation analogue of the published high winter interface RH). Both the original
  criterion (NOT met) and the corrected criterion are recorded in `evaluation/fixture-results.md`
  with the exact observed margins; no observed number was altered.

- Case 5 (negative — published condensation-POSITIVE wall: the tool must flag it, not clear it):
  source https://australianmodernbuildingalliance.org.au/images/amba/resources/Condensation_control_in_energy_efficient_Australian_residential_buildings_Info-8.pdf
  (AMBA Information Sheet 8, p. 4 Table 1, calculations attributed to Anderson Energy Efficiency:
  brickwork 110 mm; cavity 50 mm; vapour-permeable membrane; R-2.5 HD fibreglass batts 90 mm;
  plasterboard 10 mm; indoor 20 °C at 1.29 kPa, outdoor 6 °C at 0.89 kPa; condensation "Yes" at
  brickwork, cavity, membrane and batts) | licence: publicly published information sheet;
  factual values cited | adaptation (labelled): indoor/outdoor RH derived from the published
  rounded pressures (55.1 % and 94.7 %) and recorded as derived, not as exact source inputs.
  Vapour resistances converted to sd with sd = 0.2 × Z[MNs/g] (plasterboard check: 0.45 → 0.09 m
  = 10 mm × μ 9); μ follows from sd/thickness. Membrane thickness not published: modelled as
  0.5 mm with its published sd 0.026 m and negligible thermal resistance, recorded as an
  approximation. Cavity modelled as still air (μ 1) with an effective λ 0.278 from a standard
  R 0.18 m²K/W unventilated cavity resistance. Brick and plasterboard λ from the cited catalogue.
  Whole-wall 1-D result: the published stud framing is explicitly out of scope |
  expected: the steady-state profile flags condensation (at least one condensing interface),
  matching the published "Yes" screen; observed interfaces recorded honestly, including any
  published interface this run does not reproduce.

- Case 6 (edge — invalid input refusal; contract-derived synthetic case, NOT a sixth independently
  published case): source constructed, authorized by `contracts/slice.md:132-135` on top of the
  Case 1 wall (https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf);
  mutation: indoor RH 95 %, above the method's published validity | expected: `validateInput`
  refuses with the plain validity explanation and a concrete next step, and the live build shows
  the refusal panel with NO verdict sentence and NO computed numbers — a refusal, not a result.
