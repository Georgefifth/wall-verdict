# Competitor hands-on trace

URL: https://mosartgroup.com/tools/condensation-dew-point
Accessed: 2026-12-07T15:46:49.673Z
HTTP: 200; access: observed. Viewport: 1366x625, scale 1.

Task: compare 215 mm brick + 60 mm PIR + 12.5 mm plasterboard with wood fibre/lime and an un-insulated baseline at 20 °C / 55% RH, identify wet months and annual drying, copy a sourced report.

Starting difference: competitor has a four-layer default, generic fixed material values and one external design condition, not monthly climates. Entered London January 4.9 °C / 84% for the available single-condition screen. Used its Wood fibre and Lime render rows; these are not our named products, so numerical differences are NOT solver-accuracy comparisons. No accounts, emails or forms submitted.

1. Dismiss cookie notice using Essential only.
2. Remove the fourth default layer.
3. Set layer 1 to Brick, outer leaf.
4. Set brick thickness to 215 mm.
5. Set layer 2 to PIR / PUR.
6. Set PIR thickness to 60 mm.
7. Set layer 3 to Plasterboard.
8. Set plasterboard thickness to 12.5 mm.
9. Set room moisture to 55%; retain default room 20 °C.
10. Set outside temperature to London January mean 4.9 °C.
11. Set outside RH to London January mean 84%.
12. Scroll to the auto-updated condensation result.
13. Replace PIR with Wood fibre in the same single build-up.
14. Replace plasterboard with Lime render (closest offered alternative to lime plaster).
15. Remove insulation to try the un-insulated baseline.
16. Restore plasterboard for the baseline.

Action count: 16; automated elapsed: 1.3 s (not a human time estimate). Console exceptions: 0.

## PIR outcome
Interstitial condensation · Glaser
Marginal, vapour pressure is close to saturation
Internal surface temperature
19.4 °C
Surface factor fRsi
0.96
Internal dew point
10.7 °C
Worst-case margin
28 Pa
Surface stays above dew point, low mould risk
Get it checked in WUFI
→

A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture. Use it to flag risk, not to clear a detail for construction.


## Wood-fibre outcome
Interstitial condensation · Glaser
Interstitial condensation predicted in the build-up
Internal surface temperature
19.0 °C
Surface factor fRsi
0.93
Internal dew point
10.7 °C
Worst-case margin
-167 Pa
Surface stays above dew point, low mould risk
Get it checked in WUFI
→

A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture. Use it to flag risk, not to clear a detail for construction.


## Baseline outcome
Interstitial condensation · Glaser
No interstitial condensation predicted
Internal surface temperature
16.1 °C
Surface factor fRsi
0.74
Internal dew point
10.7 °C
Worst-case margin
213 Pa
f_Rsi below 0.75, mould risk at this junction
Get it checked in WUFI
→

A steady-state Glaser screen, not a WUFI result. It ignores moisture storage, rain, summer drying and built-in moisture. Use it to flag risk, not to clear a detail for construction.



The single-condition calculator is accessible and updates after edits. No monthly mean selector, annual drying result, multi-build-up comparison or plain-text copy report was present. The page explicitly says it ignores summer drying; it offers email delivery and a WUFI lead form, neither submitted. The month-by-month task was not attainable in this public interface.
