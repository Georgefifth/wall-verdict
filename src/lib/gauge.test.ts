import { describe, expect, it } from 'vitest';
import { condensationScale, dryingScale, frsiScale, gaugePositions, tsiScale } from './gauge';

const pct = (frac: number): number => +(frac * 100).toFixed(1);

describe('gauge positioning math (round-1 P1: value must sit truthfully against the limit)', () => {
  it('maps fRsi linearly across [0.50, 1.00] with the 0.75 limit at 50 %', () => {
    const tick = pct(gaugePositions(frsiScale(0.96)).tickFrac);
    expect(tick).toBe(50);
    // The failing baseline value 0.749 lands just left of the tick: FAIL side.
    const failing = gaugePositions(frsiScale(0.749));
    expect(pct(failing.valueFrac)).toBe(49.8);
    expect(failing.pass).toBe(false);
    expect(failing.valueFrac).toBeLessThan(failing.tickFrac);
    // A passing value lands right of the tick, proportional to its distance.
    const passing = gaugePositions(frsiScale(0.96));
    expect(pct(passing.valueFrac)).toBe(92);
    expect(passing.pass).toBe(true);
    expect(passing.valueFrac).toBeGreaterThan(passing.tickFrac);
  });

  it('maps Tsi linearly across [10, 22] °C with the 15 °C limit at 41.7 %', () => {
    const tick = pct(gaugePositions(tsiScale(16.2)).tickFrac);
    expect(tick).toBe(41.7);
    const passing = gaugePositions(tsiScale(16.2));
    expect(pct(passing.valueFrac)).toBe(51.7);
    expect(passing.valueFrac).toBeGreaterThan(passing.tickFrac);
    const failing = gaugePositions(tsiScale(13.8));
    expect(failing.pass).toBe(false);
    expect(failing.valueFrac).toBeLessThan(failing.tickFrac);
  });

  it('keeps the round-1 condensation invariants: 0 g/m² passes on the pass side, 7.6 g/m² fails', () => {
    const passing = gaugePositions(condensationScale(0));
    expect(pct(passing.tickFrac)).toBe(0);
    expect(pct(passing.valueFrac)).toBe(0);
    expect(passing.pass).toBe(true);
    expect(passing.valueOnPassSide).toBe(true);
    const failing = gaugePositions(condensationScale(7.6));
    expect(failing.pass).toBe(false);
    expect(failing.valueOnPassSide).toBe(false);
    expect(failing.valueFrac).toBeGreaterThan(failing.tickFrac);
  });

  it('puts the three anchor totals at least 10 percentage points apart on one printed linear scale', () => {
    // Anchors from contracts/sprint-01.md check 3, each solved with the shipped solver.
    const anchors = [763.2, 3334.7, 5901.6];
    const positions = anchors.map(v => pct(gaugePositions(condensationScale(v)).valueFrac));
    expect(positions).toEqual([12.7, 55.6, 98.4]);
    expect(positions[1] - positions[0]).toBeGreaterThanOrEqual(10);
    expect(positions[2] - positions[1]).toBeGreaterThanOrEqual(10);
    for (const v of anchors) {
      const scale = condensationScale(v);
      expect(scale.min).toBe(0);
      expect(scale.max).toBe(6000); // the printed endpoints are identical for all three
      const p = gaugePositions(scale);
      expect(p.pass).toBe(false);
      // The pill centre sits within 1 percentage point of (total − lower) / (upper − lower).
      expect(Math.abs(p.valueFrac - (v - scale.min) / (scale.max - scale.min))).toBeLessThan(0.01);
    }
  });

  it('steps the printed range up above the maximum and never clamps values below it', () => {
    const over = condensationScale(6500);
    expect(over.max).toBe(8000);
    expect(pct(gaugePositions(over).valueFrac)).toBe(81.3);
    const huge = condensationScale(150000);
    expect(huge.max).toBe(200000);
    expect(gaugePositions(huge).valueFrac).toBeLessThan(1);
    // Small failing totals keep distinct, proportional positions instead of pinning to the end.
    const small = gaugePositions(condensationScale(50));
    expect(small.valueFrac).toBeGreaterThan(0);
    expect(+small.valueFrac.toFixed(5)).toBe(0.00833);
    const tinyFail = gaugePositions(condensationScale(0.05));
    expect(tinyFail.pass).toBe(false);
    expect(tinyFail.valueFrac).toBeGreaterThan(0);
    expect(Math.abs(small.valueFrac - tinyFail.valueFrac) * 100).toBeGreaterThan(0.8);
    // A trace under the 0.05 g/m² display threshold prints as "0" and passes.
    const trace = gaugePositions(condensationScale(0.04));
    expect(trace.pass).toBe(true);
    expect(trace.valueFrac).toBe(0);
  });

  it('puts drying capacity on the pass side exactly when it covers everything that formed', () => {
    const dries = gaugePositions(dryingScale(763.2, 4414.7));
    expect(dries.valueFrac).toBeGreaterThan(dries.tickFrac);
    const accumulates = gaugePositions(dryingScale(2000, 910.2));
    expect(accumulates.valueFrac).toBeLessThan(accumulates.tickFrac);
    const exactlyEnough = gaugePositions(dryingScale(500, 500));
    expect(exactlyEnough.valueFrac).toBe(exactlyEnough.tickFrac);
  });

  it('keeps every passing value on the pass side and every failing value on the fail side', () => {
    const scales = [
      frsiScale(0.5), frsiScale(0.749), frsiScale(0.75), frsiScale(0.96), frsiScale(1.2),
      tsiScale(8), tsiScale(14.9), tsiScale(15), tsiScale(19.4), tsiScale(30),
      condensationScale(0), condensationScale(0.04), condensationScale(0.05),
      condensationScale(50), condensationScale(763.2), condensationScale(1347.8),
      condensationScale(5901.6), condensationScale(6500), condensationScale(150000),
      dryingScale(0, 0), dryingScale(763.2, 4414.7), dryingScale(2000, 910.2),
    ];
    for (const scale of scales) {
      const p = gaugePositions(scale);
      expect(p.valueOnPassSide).toBe(p.pass);
      expect(p.tickFrac).toBeGreaterThanOrEqual(0);
      expect(p.tickFrac).toBeLessThanOrEqual(1);
      expect(p.valueFrac).toBeGreaterThanOrEqual(0);
      expect(p.valueFrac).toBeLessThanOrEqual(1);
    }
  });
});
