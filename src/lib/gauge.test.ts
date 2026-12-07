import { describe, expect, it } from 'vitest';
import { dryingScale, frsiScale, gaugePositions, tsiScale, zeroLimitScale } from './gauge';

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

  it('never puts a passing 0 g/m² condensation value on the fail side of the limit tick', () => {
    const passing = gaugePositions(zeroLimitScale(0));
    expect(pct(passing.tickFrac)).toBe(20); // pass zone occupies the left 20 %
    expect(pct(passing.valueFrac)).toBe(20); // 0 g/m² sits at-or-left of the tick
    expect(passing.pass).toBe(true);
    expect(passing.valueOnPassSide).toBe(true);
    // Failing totals extend to the right of the tick, proportional to distance.
    const failing = gaugePositions(zeroLimitScale(763.2));
    expect(failing.pass).toBe(false);
    expect(failing.valueFrac).toBeGreaterThan(failing.tickFrac);
    expect(pct(failing.valueFrac)).toBe(100);
    const smallFail = gaugePositions(zeroLimitScale(50));
    expect(smallFail.valueFrac).toBeLessThan(failing.valueFrac);
    expect(smallFail.valueFrac).toBeGreaterThan(smallFail.tickFrac);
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
      zeroLimitScale(0), zeroLimitScale(0.04), zeroLimitScale(1347.8),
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
