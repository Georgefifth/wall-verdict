import { describe, expect, it } from 'vitest';
import { DELTA_AIR, pressureEnvelope, profile, saturation, solveYear } from './glaser';
import type { Climate, Conditions, Layer, YearResult } from './types';

const PHYSIBEL = 'https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf';

function layer(name: string, mm: number, lambda: number, mu: number, source = 'Explicit analytic test constants'): Layer {
  return {
    mm,
    material: {
      id: name, name, lambda, mu, source,
      sourceLabel: source === PHYSIBEL ? 'Physibel B19, page 2, Figure 2' : 'Analytic fixture',
      licenceNote: 'Attributed worked-example inputs or synthetic constants; not a product table',
      group: 'insulation',
    },
  };
}

// Recorded BEFORE these tests in evidence/research/material-properties.md §3.
const physibelWall = [
  layer('B19 brickwork', 300, 1, 20, PHYSIBEL),
  layer('B19 mineral wool', 100, 0.033, 1, PHYSIBEL),
  layer('B19 gypsum', 10, 0.5, 10, PHYSIBEL),
];

// Saturation reference constants evaluated independently with 40-digit decimal arithmetic.
const P10 = 1227.3098648962341;
const P20 = 2336.9511438023423;
const DAY = 86400;

// Analytic R=1, sd=4: a 0 °C interface between -20/20 °C air with pe=0 and pi=1000 Pa.
const analyticWall = [
  layer('Analytic outer', 46, 0.1, 3 / 0.046),
  layer('Analytic inner', 37, 0.1, 1 / 0.037),
];
const room = { temperature: 20, rh: 100 * 1000 / P20 };
const cold = { temperature: -20, rh: 0 };
const warm = { temperature: 20, rh: 0 };
// Independent flux: 2e-10 * [(1000-610.5)/1 - 610.5/3] = 3.72e-8 kg/(m² s).
const COLD_RATE = 3.72e-8;
// With stored water, the isothermal interface stays at ps(20), not 750 Pa.
const WARM_EVAPORATION = 2e-10 * (P20 / 3 + (P20 - 1000));

// Analytic three-layer wall: R=1, interfaces at 0/10 °C, sd=3+1+1 m, boundary pressures 0/2000 Pa.
const multiWall = [
  analyticWall[0],
  layer('Analytic middle', 25, 0.1, 1 / 0.025),
  layer('Analytic inner third', 12, 0.1, 1 / 0.012),
];
const multiRoom = { temperature: 20, rh: 100 * 2000 / P20 };
const MULTI_COLD_RATES = [2e-10 * (P10 - 814), 2e-10 * (2610.5 - 2 * P10)];

const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const calendarDays = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
function climate(conditions: (index: number) => Conditions, days = calendarDays): Climate {
  return {
    id: 'analytic', name: 'Analytic annual fixture', source: 'Explicit test constants',
    note: 'Synthetic conditions, not recorded weather',
    months: names.map((name, i) => ({ name, days: days[i], ...conditions(i) })),
  };
}
const seasonalClimate = () => climate(i => i <= 1 || i >= 8 ? cold : warm);

function expectNumbers(actual: number[], expected: number[], digits = 9) {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, i) => expect(value, `entry ${i}`).toBeCloseTo(expected[i], digits));
}

function expectMassBalance(year: YearResult) {
  let previous = 0;
  // Output is calendar-ordered; accumulation follows the rotated calculation year.
  for (let step = 0; step < 12; step++) {
    const m = year.months[(year.startMonth + step) % 12];
    expect(m.condensed).toBeGreaterThanOrEqual(0);
    expect(m.evaporated).toBeGreaterThanOrEqual(0);
    expect(m.evaporated).toBeLessThanOrEqual(previous + m.condensed + 1e-7);
    expect(m.retained).toBeCloseTo(previous + m.condensed - m.evaporated, 7);
    expect(m.water.reduce((sum, mass) => sum + mass, 0)).toBeCloseTo(m.retained, 7);
    m.water.forEach(mass => expect(mass).toBeGreaterThanOrEqual(0));
    expect(m.water[0]).toBe(0);
    expect(m.water[m.water.length - 1]).toBe(0);
    previous = m.retained;
  }
  const condensed = year.months.reduce((sum, m) => sum + m.condensed, 0);
  const evaporated = year.months.reduce((sum, m) => sum + m.evaporated, 0);
  expect(year.condensed).toBeCloseTo(condensed, 7);
  expect(year.retained).toBeCloseTo(previous, 7);
  expect(year.retained).toBeCloseTo(condensed - evaporated, 7);
  expect(year.peak).toBeCloseTo(Math.max(...year.months.map(m => m.retained)), 7);
}

describe('saturation pressure in Pa', () => {
  it.each([
    [-20, 102.740], [-10, 259.333], [0, 610.5], [10, 1227.310], [20, 2336.951],
  ])('matches an independently tabulated value at %s °C', (temperature, expected) => {
    // Negative temperatures use ice: 610.5 exp(21.875 T / (265.5 + T)).
    expect(Math.abs(saturation(temperature) - expected)).toBeLessThan(0.001);
  });

  it('is increasing and continuous through freezing', () => {
    const values = [-30, -10, -0.000001, 0, 0.000001, 10, 30].map(saturation);
    values.slice(1).forEach((value, i) => expect(value).toBeGreaterThan(values[i]));
    expect(Math.abs(values[2] - 610.5)).toBeLessThan(0.0001);
    expect(Math.abs(values[4] - 610.5)).toBeLessThan(0.0001);
  });
});

describe('pressureEnvelope — lower convex hull, not pointwise clipping', () => {
  it('connects multiple active planes and interpolates across inactive caps', () => {
    // Supporting slopes are 45, 105, 200 Pa/m, with active planes at sd=2,4.
    const result = pressureEnvelope([0, 1, 2, 3, 4, 5], [100, 180, 190, 420, 400, 600]);
    expectNumbers(result, [100, 145, 190, 295, 400, 600]);
  });

  it('uses the boundary chord if all caps are higher (including descending pressure)', () => {
    expectNumbers(pressureEnvelope([0, 1, 4], [100, 900, 500]), [100, 200, 500]);
    expectNumbers(pressureEnvelope([0, 1, 4], [500, 900, 100]), [500, 400, 100]);
  });

  it('handles collinear caps without creating spurious kinks', () => {
    expectNumbers(pressureEnvelope([0, 0.5, 2, 4], [100, 150, 300, 500]), [100, 150, 300, 500]);
  });

  it.each([
    [300, 350, 320, 750, 1000],
    [1000, 740, 550, 450, 200],
    [0, 200, 100, 400, 500],
    [100, 100, 100, 100, 100],
    [0, 75, 300, 600, 1050],
  ])('agrees with exhaustive supporting-chord enumeration for caps %j', (...caps: number[]) => {
    const sd = [0, 0.5, 2, 4, 7];
    const actual = pressureEnvelope(sd, caps);
    // Independent oracle enumerates all bracketing two-point mixtures rather than constructing a hull.
    const expected = sd.map((x, i) => {
      const mixtures = [caps[i]];
      for (let a = 0; a <= i; a++) {
        for (let b = i; b < sd.length; b++) {
          if (a < b) mixtures.push(((sd[b] - x) * caps[a] + (x - sd[a]) * caps[b]) / (sd[b] - sd[a]));
        }
      }
      return Math.min(...mixtures);
    });
    expectNumbers(actual, expected);
    const slopes = actual.slice(1).map((p, i) => (p - actual[i]) / (sd[i + 1] - sd[i]));
    slopes.slice(1).forEach((slope, i) => expect(slope).toBeGreaterThanOrEqual(slopes[i] - 1e-10));
    actual.forEach((p, i) => expect(p).toBeLessThanOrEqual(caps[i] + 1e-10));
  });

  it('pins a wet plane above the dry hull, allowing the negative kink needed for evaporation', () => {
    const sd = [0, 1, 2, 3, 4], caps = [0, 200, 600, 400, 800];
    expectNumbers(pressureEnvelope(sd, caps), [0, 400 / 3, 800 / 3, 400, 800]);
    const wet = pressureEnvelope(sd, caps, [2]);
    expectNumbers(wet, [0, 200, 600, 400, 800]);
    expect((wet[3] - wet[2]) - (wet[2] - wet[1])).toBe(-600);
  });

  it('sorts and deduplicates mandatory wet planes without mutating any input', () => {
    const sd = [0, 1, 2, 3, 4], caps = [100, 400, 200, 600, 500], wet = [3, 1, 3, 4, 0];
    const before = structuredClone({ sd, caps, wet });
    expectNumbers(pressureEnvelope(sd, caps, wet), [100, 400, 200, 600, 500]);
    expect({ sd, caps, wet }).toEqual(before);
  });
});

describe(`published reference: ${PHYSIBEL}`, () => {
  it('reproduces all four B19 interfaces within 0.2 °C and 3% pressure', () => {
    const result = profile(physibelWall, { temperature: 20, rh: 60 }, { temperature: 0, rh: 90 }, [],
      { outside: 0.0014, inside: 0.0084 });
    // Literal page-2 Figure-2 numbers, NOT values harvested from this solver.
    const temperatures = [0.2, 1.9, 19.1, 19.3];
    const corrected = [550, 701, 1038, 1374];
    const unconstrained = [550, 1373, 1387, 1400];
    expect(result.points).toHaveLength(4);
    result.points.forEach((point, i) => {
      expect(Math.abs(point.temperature - temperatures[i]), `temperature ${i}`).toBeLessThanOrEqual(0.2);
      expect(Math.abs(point.vapour - corrected[i]) / corrected[i], `corrected pressure ${i}`).toBeLessThanOrEqual(0.03);
      expect(Math.abs(point.unconstrained - unconstrained[i]) / unconstrained[i], `unconstrained pressure ${i}`).toBeLessThanOrEqual(0.03);
    });
    expect(result.condensing).toEqual([1]);
    expect(result.points[1].vapour).toBeCloseTo(result.points[1].saturation, 9);
    expect(result.points[2].vapour).toBeLessThan(result.points[2].saturation);
    expect(result.u).toBeCloseTo(0.284, 3);
    expectNumbers(result.points.map(p => p.depth), [0, 300, 400, 410]);
    expectNumbers(result.points.map(p => p.sd), [0.0014, 6.0014, 6.1014, 6.2014]);
  });
});

describe('profile — analytic heat and vapour flux', () => {
  it('hand-checks a single condensing interface and its flux in kg/(m² s)', () => {
    const result = profile(analyticWall, room, cold);
    expect(DELTA_AIR).toBe(2e-10);
    expect(result.u).toBeCloseTo(1, 12);
    expectNumbers(result.points.map(p => p.temperature), [-18.4, 0, 14.8]);
    expectNumbers(result.points.map(p => p.sd), [0, 3, 4]);
    expectNumbers(result.points.map(p => p.depth), [0, 46, 83]);
    expectNumbers(result.points.map(p => p.unconstrained), [0, 750, 1000]);
    expectNumbers(result.points.map(p => p.vapour), [0, 610.5, 1000]);
    expectNumbers(result.rates, [0, COLD_RATE, 0], 18);
    expect(result.condensing).toEqual([1]);
    expect(result.margin).toBeCloseTo(-139.5, 9);
    expect(result.frsi).toBeCloseTo(0.87, 12);
    expect(result.tsi).toBeCloseTo(14.8, 12);
  });

  it('has a positive nearest-miss margin and no condensation below the cap', () => {
    const result = profile(analyticWall, { temperature: 20, rh: 100 * 800 / P20 }, cold);
    expectNumbers(result.points.map(p => p.vapour), [0, 600, 800]);
    expectNumbers(result.rates, [0, 0, 0], 18);
    expect(result.condensing).toEqual([]);
    expect(result.margin).toBeCloseTo(10.5, 9);
  });

  it('does not confuse exact saturation contact with positive condensation flux', () => {
    // pi=814 Pa gives an unconstrained interface of 814*(3/4)=610.5 Pa.
    const result = profile(analyticWall, { temperature: 20, rh: 100 * 814 / P20 }, cold);
    expect(result.margin).toBeCloseTo(0, 9);
    expect(result.points[1].vapour).toBeCloseTo(610.5, 9);
    expect(result.rates[1]).toBeCloseTo(0, 18);
    expect(result.condensing).toEqual([]);
  });

  it('keeps a stored-water plane saturated and reports a negative evaporation flux', () => {
    const dry = profile(analyticWall, room, warm);
    const wet = profile(analyticWall, room, warm, [1]);
    expectNumbers(dry.points.map(p => p.vapour), [0, 750, 1000]);
    expectNumbers(dry.rates, [0, 0, 0], 18);
    expectNumbers(wet.points.map(p => p.vapour), [0, P20, 1000]);
    expectNumbers(wet.rates, [0, -WARM_EVAPORATION, 0], 18);
    expect(wet.condensing).toEqual([]);
  });

  it('resolves two simultaneously active planes using different adjacent slopes', () => {
    const result = profile(multiWall, multiRoom, cold);
    // Slopes: 203.5, P10-610.5, 2000-P10 Pa/m, all strictly increasing.
    expectNumbers(result.points.map(p => p.temperature), [-18.4, 0, 10, 14.8]);
    expectNumbers(result.points.map(p => p.vapour), [0, 610.5, P10, 2000]);
    expectNumbers(result.points.map(p => p.unconstrained), [0, 1200, 1600, 2000]);
    expectNumbers(result.rates, [0, ...MULTI_COLD_RATES, 0], 18);
    expect(result.condensing).toEqual([1, 2]);
  });

  it.each([
    ['winter', -20, [-18.4, 0, 14.8]],
    ['summer', 40, [39.2, 30, 22.6]],
    ['isothermal', 20, [20, 20, 20]],
  ] as const)('has a monotonic, film-bounded thermal profile in %s', (_, outside, expected) => {
    const result = profile(analyticWall, room, { temperature: outside, rh: 0 });
    expectNumbers(result.points.map(p => p.temperature), [...expected]);
    const temperatures = [outside, ...result.points.map(p => p.temperature), 20];
    const direction = Math.sign(20 - outside);
    temperatures.slice(1).forEach((t, i) => expect((t - temperatures[i]) * direction).toBeGreaterThanOrEqual(0));
    expect(result.tsi).toBeCloseTo(expected[2], 9);
  });

  it('treats omitted and explicitly zero vapour films identically', () => {
    expect(profile(analyticWall, room, cold, [], { outside: 0, inside: 0 }))
      .toEqual(profile(analyticWall, room, cold));
  });

  it('handles an outside-only film without a duplicate-coordinate NaN at the inside face', () => {
    const result = profile(analyticWall, multiRoom, { temperature: 0, rh: 0 }, [],
      { outside: 0.0014, inside: 0 });
    // A zero film cannot impose a saturation cap at the same coordinate as its prescribed air pressure.
    expectNumbers(result.points.map(p => p.vapour), [P10 * 0.0014 / 3.0014, P10, 2000]);
    expectNumbers(result.rates, [0, 2e-10 * ((2000 - P10) - P10 / 3.0014), 0], 18);
    expect(result.points[2].vapour).toBeGreaterThan(result.points[2].saturation);
  });

  it('handles an inside-only film with a prescribed saturated exterior boundary', () => {
    const result = profile(analyticWall, { temperature: 0, rh: 50 }, { temperature: 20, rh: 100 }, [],
      { outside: 0, inside: 0.0084 });
    // Both interior caps lie above this straight boundary chord.
    const at = (sd: number) => P20 + (305.25 - P20) * sd / 4.0084;
    expectNumbers(result.points.map(p => p.vapour), [P20, at(3), at(4)]);
    expectNumbers(result.rates, [0, 0, 0], 18);
    expect(result.condensing).toEqual([]);
  });

  it('keeps wet-plane indexes aligned when only the inside vapour film exists', () => {
    const result = profile(analyticWall, room, warm, [1], { outside: 0, inside: 0.0084 });
    // The 1.0084 m inner diffusion path must not shift the wet-plane index without an outside air node.
    expectNumbers(result.points.map(p => p.vapour), [0, P20, P20 + (1000 - P20) / 1.0084]);
    expectNumbers(result.rates, [0, -2e-10 * (P20 / 3 + (P20 - 1000) / 1.0084), 0], 18);
    expect(result.condensing).toEqual([]);
  });

  it('does not mutate layers, conditions, wet-plane indexes or films', () => {
    const input = { layers: structuredClone(physibelWall), room: { temperature: 20, rh: 60 },
      outside: { temperature: 0, rh: 90 }, wet: [1], films: { outside: 0.0014, inside: 0.0084 } };
    const before = structuredClone(input);
    profile(input.layers, input.room, input.outside, input.wet, input.films);
    expect(input).toEqual(before);
  });
});

describe('solveYear — independent monthly storage and calendar semantics', () => {
  it('returns twelve explicit dry months, a positive margin, and zero mass without condensation', () => {
    const year = solveYear(analyticWall, room, climate(() => warm));
    expect(year.months).toHaveLength(12);
    expect(year.startMonth).toBe(0);
    expect(year.worstMonth).toBe(0); // Deterministic first calendar month on an all-zero tie.
    expect(year.condensed).toBeCloseTo(0, 9);
    expect(year.dryingCapacity).toBe(0); // No condensation planes to dry.
    expect(year.retained).toBe(0);
    expect(year.peak).toBe(0);
    year.months.forEach((m, i) => {
      expect(m.name).toBe(names[i]);
      expect(m.margin).toBeCloseTo(P20 - 750, 9);
      expect(m.condensing).toEqual([]);
      expect(m.evaporated).toBe(0);
      expectNumbers(m.water, [0, 0, 0]);
    });
    expect(year.mouldPass).toBe(true);
    expectMassBalance(year);
  });

  it('accumulates for all twelve cold months, using actual month lengths and g/m²', () => {
    const year = solveYear(analyticWall, room, climate(() => cold));
    expect(year.startMonth).toBe(0); // No dry-to-wet transition: begin at calendar index 0.
    let days = 0;
    year.months.forEach((m, i) => {
      days += calendarDays[i];
      expect(m.condensed).toBeCloseTo(COLD_RATE * calendarDays[i] * DAY * 1000, 8);
      expect(m.evaporated).toBeCloseTo(0, 9);
      expectNumbers(m.water, [0, COLD_RATE * days * DAY * 1000, 0], 8);
    });
    expect(year.condensed).toBeCloseTo(1173.1392, 8); // 3.21408 g/day * 365 days.
    expect(year.retained).toBeCloseTo(1173.1392, 8);
    expect(year.peak).toBeCloseTo(1173.1392, 8);
    expect(year.dryingCapacity).toBe(0);
    expect(year.worstMonth).toBe(0); // First of the tied 31-day months.
    expect(year.minTsi).toBeCloseTo(14.8, 9);
    expect(year.mouldPass).toBe(false);
    expectMassBalance(year);
  });

  it('starts at September onset but returns Jan–Dec, carrying autumn water into January', () => {
    const year = solveYear(analyticWall, room, seasonalClimate());
    expect(year.startMonth).toBe(8);
    expect(year.months.map(m => m.name)).toEqual(names);
    // Independent cumulative days since September; March depletes all stored water.
    const wetDays = [153, 181, 0, 0, 0, 0, 0, 0, 30, 61, 91, 122];
    year.months.forEach((m, i) => {
      expect(m.retained).toBeCloseTo(COLD_RATE * wetDays[i] * DAY * 1000, 8);
      const isCold = i <= 1 || i >= 8;
      expect(m.condensed).toBeCloseTo(isCold ? COLD_RATE * calendarDays[i] * DAY * 1000 : 0, 8);
    });
    expect(year.condensed).toBeCloseTo(581.74848, 8);
    expect(year.months[2].evaporated).toBeCloseTo(581.74848, 8);
    expect(year.retained).toBe(0); // End of calculation year = August, not December.
    expect(year.months[11].retained).toBeGreaterThan(0);
    expect(year.peak).toBeCloseTo(581.74848, 8); // February maximum, despite a dry year-end.
    expect(year.worstMonth).toBe(0);
    expectMassBalance(year);
  });

  it('caps partial-month evaporation at available water, then continues with a dry plane', () => {
    const year = solveYear(analyticWall, room, climate(i => i === 0 ? cold : warm));
    const storedKg = COLD_RATE * 31 * DAY;
    const dryingSeconds = storedKg / WARM_EVAPORATION;
    expect(dryingSeconds).toBeGreaterThan(0);
    expect(dryingSeconds).toBeLessThan(28 * DAY);
    expect(year.months[1].rates[1]).toBeCloseTo(-WARM_EVAPORATION, 18); // Start-of-month profile.
    expect(year.months[1].evaporated).toBeCloseTo(storedKg * 1000, 8);
    expect(year.months[1].retained).toBe(0);
    expect(year.months[2].rates[1]).toBeCloseTo(0, 18);
    expect(year.months[2].evaporated).toBeCloseTo(0, 9);
    expect(year.retained).toBe(0);
    expect(year.peak).toBeCloseTo(storedKg * 1000, 8);
    expectMassBalance(year);
  });

  it('reports potential drying capacity in g/m², not kg/m² or actual evaporation', () => {
    const year = solveYear(analyticWall, room, seasonalClimate());
    // Capacity covers 184 warm days; actual evaporation is capped by water from 181 cold days.
    const expected = 2e-10 * (P20 / 3 + P20 - 1000) * 184 * 86400 * 1000;
    expect(year.dryingCapacity).toBeCloseTo(expected, 7);
    expect(year.dryingCapacity).toBeGreaterThan(year.condensed);
    expect(year.months.reduce((sum, m) => sum + m.evaporated, 0)).toBeCloseTo(581.74848, 8);
  });

  it('recomputes the envelope after one of two wet planes depletes mid-month', () => {
    // A synthetic 15-day February exposes plane 2 drying at day 14.3412 while plane 1 remains wet.
    const days = [...calendarDays];
    days[1] = 15;
    const year = solveYear(multiWall, multiRoom, climate(i => i === 0 ? cold : warm, days));
    const [c1, c2] = MULTI_COLD_RATES;
    const w1 = c1 * 31 * DAY, w2 = c2 * 31 * DAY;
    const e1 = 2e-10 * P20 / 3, e2 = 2e-10 * (P20 - 2000);
    const t2 = w2 / e2;
    const afterDepletionRate = 2e-10 * (P20 / 3 + (P20 - 2000) / 2);
    const remaining = w1 - e1 * t2 - afterDepletionRate * (15 * DAY - t2);
    expect(t2 / DAY).toBeCloseTo(14.34121374957592, 10);
    expect(remaining * 1000).toBeCloseTo(17.57135293869406, 9);
    expectNumbers(year.months[0].water, [0, w1 * 1000, w2 * 1000, 0], 8);
    expectNumbers(year.months[1].water, [0, remaining * 1000, 0, 0], 8);
    expectNumbers(year.months[1].rates, [0, -e1, -e2, 0], 18);
    expect(year.months[1].evaporated).toBeCloseTo((w1 + w2 - remaining) * 1000, 8);
    expectNumbers(year.months[2].rates, [0, -afterDepletionRate, 0, 0], 18);
    expect(year.months[2].evaporated).toBeCloseTo(remaining * 1000, 8);
    expect(year.months[2].retained).toBe(0);
    expect(year.condensed).toBeCloseTo((w1 + w2) * 1000, 8);
    expect(year.retained).toBe(0);
    expect(year.peak).toBeCloseTo((w1 + w2) * 1000, 8);
    expect(year.dryingCapacity).toBeCloseTo((e1 + e2) * 321 * DAY * 1000, 7);
    expectMassBalance(year);
  });

  it('keeps per-month physics invariant when the calendar array is cyclically rotated', () => {
    const originalClimate = seasonalClimate();
    const original = solveYear(analyticWall, room, originalClimate);
    const rotatedClimate = { ...originalClimate, months: [...originalClimate.months.slice(6), ...originalClimate.months.slice(0, 6)] };
    const rotated = solveYear(analyticWall, room, rotatedClimate);
    expect(rotated.startMonth).toBe(2); // September is now the third entry.
    expect(rotated.months.map(m => m.name)).toEqual(rotatedClimate.months.map(m => m.name));
    rotated.months.forEach(m => expect(m).toEqual(original.months.find(other => other.name === m.name)));
    expect(rotated.condensed).toBeCloseTo(581.74848, 8);
    expect(rotated.peak).toBeCloseTo(581.74848, 8);
    expect(rotated.retained).toBe(0);
    expect(rotated.dryingCapacity).toBeCloseTo(original.dryingCapacity, 8);
    expectMassBalance(rotated);
  });

  it('chooses the first dry-to-condensing onset when there is more than one season', () => {
    const year = solveYear(analyticWall, room, climate(i => i === 3 || i === 8 ? cold : warm));
    expect(year.startMonth).toBe(3);
    expect(year.condensed).toBeCloseTo(COLD_RATE * 60 * DAY * 1000, 8);
    expect(year.retained).toBe(0);
    expect(year.peak).toBeCloseTo(COLD_RATE * 30 * DAY * 1000, 8);
    expectMassBalance(year);
  });

  it('requires both inclusive surface-mould thresholds, not just one', () => {
    // R=.13+.175+.175+.04=.52 -> U=25/13 -> fRsi=.75, Tsi=15 at 20/0 °C.
    const thresholdWall = [layer('Threshold outer', 17.5, 0.1, 1), layer('Threshold inner', 17.5, 0.1, 1)];
    const dryRoom = { temperature: 20, rh: 0 };
    const atLimit = solveYear(thresholdWall, dryRoom, climate(() => ({ temperature: 0, rh: 0 })));
    expect(atLimit.frsi).toBeCloseTo(0.75, 12);
    expect(atLimit.minTsi).toBeCloseTo(15, 12);
    expect(atLimit.mouldPass).toBe(true);
    const tooCold = solveYear(thresholdWall, dryRoom, climate(() => ({ temperature: -0.1, rh: 0 })));
    expect(tooCold.frsi).toBeCloseTo(0.75, 12);
    expect(tooCold.minTsi).toBeLessThan(15);
    expect(tooCold.mouldPass).toBe(false);
    // R=.5 -> U=2 -> fRsi=.74, even when every surface is warm enough.
    const poorWall = [layer('Poor outer', 16.5, 0.1, 1), layer('Poor inner', 16.5, 0.1, 1)];
    const poorFactor = solveYear(poorWall, dryRoom, climate(() => warm));
    expect(poorFactor.frsi).toBeCloseTo(0.74, 12);
    expect(poorFactor.minTsi).toBeCloseTo(20, 12);
    expect(poorFactor.mouldPass).toBe(false);
  });

  it('has no input mutation or stored water leaking between independent solves', () => {
    const input = { layers: structuredClone(analyticWall), room: { ...room }, climate: seasonalClimate() };
    const before = structuredClone(input);
    const first = solveYear(input.layers, input.room, input.climate);
    solveYear(input.layers, input.room, climate(() => cold));
    const repeat = solveYear(input.layers, input.room, input.climate);
    expect(input).toEqual(before);
    expect(repeat).toEqual(first);
  });
});
