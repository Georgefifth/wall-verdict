import { describe, expect, it } from 'vitest';
import type { Layer } from './types';
import { RSE, RSI, surface, uValue } from './uvalue';

// Explicit analytic materials, not a claim about a commercial material or product.
function layer(mm: number, lambda: number, mu = 1): Layer {
  return {
    mm,
    material: {
      id: 'analytic', name: 'Analytic test material', lambda, mu,
      source: 'Analytic constants defined in this test', sourceLabel: 'Analytic fixture',
      licenceNote: 'Not product data', group: 'insulation',
    },
  };
}

const wall = [layer(200, 0.5), layer(100, 0.04)];

describe('uValue — ISO 6946 series resistance', () => {
  it('hand-checks two layers, converting millimetres to metres and including both films', () => {
    // Independent fixture: R = .13 + .200/.5 + .100/.04 + .04 = 3.07 m²K/W.
    expect(RSI).toBe(0.13);
    expect(RSE).toBe(0.04);
    expect(uValue(wall)).toBeCloseTo(100 / 307, 12);
  });

  it('honours custom surface resistances instead of adding the defaults too', () => {
    // .25 + .4 + 2.5 + .08 = 3.23.
    expect(uValue(wall, 0.25, 0.08)).toBeCloseTo(100 / 323, 12);
    expect(uValue(wall, 0, 0)).toBeCloseTo(10 / 29, 12);
  });

  it('is independent of layer order and vapour resistance', () => {
    expect(uValue([...wall].reverse())).toBeCloseTo(100 / 307, 12);
    expect(uValue([layer(200, 0.5, 1000), layer(100, 0.04, 50)]))
      .toBeCloseTo(100 / 307, 12);
  });

  it('reduces U when insulation thickness increases or conductivity decreases', () => {
    expect(uValue([wall[0], layer(200, 0.04)])).toBeLessThan(uValue(wall));
    expect(uValue([wall[0], layer(100, 0.02)])).toBeLessThan(uValue(wall));
    expect(uValue([wall[0], layer(100, 0.08)])).toBeGreaterThan(uValue(wall));
  });

  it('preserves resistance when a homogeneous layer is subdivided', () => {
    expect(uValue([wall[0], layer(40, 0.04), layer(60, 0.04)]))
      .toBeCloseTo(100 / 307, 12);
  });

  it('does not mutate the input layers or material properties', () => {
    const input = structuredClone(wall);
    uValue(input);
    expect(input).toEqual(wall);
  });
});

describe('surface', () => {
  it('matches the slice contract: U=.7 gives fRsi=.909 and Tsi=18.18 °C', () => {
    const result = surface(0.7, 20, 0);
    expect(result.frsi).toBeCloseTo(0.909, 12);
    expect(result.tsi).toBeCloseTo(18.18, 12);
    expect((result.tsi - 0) / (20 - 0)).toBeCloseTo(0.909, 12);
  });

  it('uses the specified internal film for both temperature and factor', () => {
    const result = surface(0.7, 20, 0, 0.25);
    expect(result.frsi).toBeCloseTo(0.825, 12);
    expect(result.tsi).toBeCloseTo(16.5, 12);
    expect(surface(0.7, 20, 0, 0)).toEqual({ frsi: 1, tsi: 20 });
  });

  it('reverses heat flow in summer without changing fRsi', () => {
    const result = surface(0.7, 20, 30);
    expect(result.frsi).toBeCloseTo(0.909, 12);
    expect(result.tsi).toBeCloseTo(20.91, 12);
  });

  it('is finite and at room temperature when inside and outside are equal', () => {
    const result = surface(0.7, 20, 20);
    expect(result.tsi).toBe(20);
    expect(result.frsi).toBeCloseTo(0.909, 12);
  });

  it('has no surface temperature drop for a perfectly insulating limit', () => {
    expect(surface(0, 20, -10)).toEqual({ frsi: 1, tsi: 20 });
  });
});
