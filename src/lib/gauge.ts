// Truthful gauge geometry: the limit tick and the value pill share one linear
// scale, so a passing value always lands on the pass side of the tick and a
// failing value always lands on the fail side, proportional to its distance.
export interface GaugeScale {
  min: number;
  max: number;
  limit: number;
  value: number;
  passIsAbove: boolean; // true when the check passes for value >= limit
}

export interface GaugePositions {
  tickFrac: number; // 0..1 position of the limit tick on the rule
  valueFrac: number; // 0..1 position of the achieved value on the same rule
  pass: boolean;
  valueOnPassSide: boolean;
}

export function gaugePositions(s: GaugeScale): GaugePositions {
  const span = s.max - s.min || 1;
  const tickFrac = (s.limit - s.min) / span;
  const clamped = Math.min(s.max, Math.max(s.min, s.value));
  const valueFrac = (clamped - s.min) / span;
  const pass = s.passIsAbove ? s.value >= s.limit : s.value <= s.limit;
  const valueOnPassSide = s.passIsAbove ? valueFrac >= tickFrac : valueFrac <= tickFrac;
  return { tickFrac, valueFrac, pass, valueOnPassSide };
}

// Condensation: one fixed linear scale [0, 6000] g/m² with printed endpoints, so
// different failing totals land at visibly different positions (no autofit). A
// total above the printed maximum steps the range up to the next printed value.
// Totals under 0.05 g/m² print as "0" (see mass()) and count as passing.
const CONDENSATION_RANGES = [6000, 8000, 10000, 20000, 50000, 100000];

export function condensationRange(value: number): number {
  for (const range of CONDENSATION_RANGES) if (value <= range) return range;
  return Math.ceil(value / 100000) * 100000;
}

export function condensationScale(value: number): GaugeScale {
  const shown = value < 0.05 ? 0 : value;
  return { min: 0, max: condensationRange(shown), limit: 0, value: shown, passIsAbove: false };
}

// fRsi is mapped linearly across [0.50, 1.00]; the 0.75 limit lands at 50 %.
export function frsiScale(frsi: number): GaugeScale {
  return { min: 0.5, max: 1, limit: 0.75, value: frsi, passIsAbove: true };
}

// Tsi is mapped linearly across [10, 22] °C; the 15 °C limit lands at 41.7 %.
export function tsiScale(tsi: number): GaugeScale {
  return { min: 10, max: 22, limit: 15, value: tsi, passIsAbove: true };
}

// Drying check: the tick is the total water formed; the value is how much the
// wall can dry. Passing means dryingCapacity >= condensed (value right of tick).
export function dryingScale(condensed: number, dryingCapacity: number): GaugeScale {
  // 100 g/m² floor: sub-threshold traces (< 0.05, printed as "0") must not blow the scale up
  // until the limit tick sits right of a passing value pill.
  const top = Math.max(condensed, dryingCapacity, 100) * 1.1;
  return { min: 0, max: top, limit: condensed, value: dryingCapacity, passIsAbove: true };
}
