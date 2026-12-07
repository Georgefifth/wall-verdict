import type { Climate, Conditions, Layer, YearResult } from './types';
import { RSE, RSI, uValue } from './uvalue';

// Builds the substituted formula lines for the "Show worked equations" panel.
// Every printed result must match what the page already shows for the same
// build-up (U, fRsi, coldest inside-surface temperature and its month, worst
// condensation month), and every symbol carries its plain-language words.

export interface WorkedEquations {
  filmLine: string;
  rLines: string[];
  rTotalLine: string;
  uLine: string;
  frsiLine: string;
  tsiLine: string;
  monthNote: string | null;
  sdHeader: string;
  sdLines: string[];
  sdTotalLine: string;
  coldestMonth: string;
  worstMonth: string;
}

const r3 = (v: number): string => v.toFixed(3);

// A sub-zero outdoor temperature must never print as "20 °C − -5 °C": the value
// itself carries a true minus sign, and when it is the subtracted term it is
// bracketed — "20 °C − (−5 °C)".
const signed = (v: number): string => (v < 0 ? `−${Math.abs(v)}` : String(v));
const subtracted = (v: number): string => (v < 0 ? `(−${Math.abs(v)} °C)` : `${v} °C`);

export function coldestMonthIndex(year: YearResult): number {
  return year.months.reduce((best, m, i) => (m.tsi < year.months[best].tsi ? i : best), 0);
}

export function workedEquations(layers: Layer[], year: YearResult, room: Conditions, climate: Climate): WorkedEquations {
  const coldest = coldestMonthIndex(year);
  const coldestMonth = year.months[coldest].name;
  const worstMonth = year.months[year.worstMonth].name;
  const te = climate.months[coldest].temperature;

  const resistances = layers.map(l => l.mm / 1000 / l.material.lambda);
  const rTotal = RSI + resistances.reduce((s, r) => s + r, 0) + RSE;
  const u = uValue(layers);

  const filmLine = `Inside surface film (Rsi) = ${RSI} m²K/W and outside surface film (Rse) = ${RSE} m²K/W — the fixed resistance of the still air on each face of the wall.`;

  const rLines = layers.map((l, i) => {
    const d = l.mm / 1000;
    return `${i + 1}. ${l.material.name}, ${l.mm} mm — resistance to heat flow (R) = thickness (d) ÷ how fast heat passes (λ): R = d/λ = ${d} m ÷ ${l.material.lambda} W/m·K = ${r3(resistances[i])} m²K/W.`;
  });

  const rTotalLine = `Total resistance (R total) = Rsi + ΣR + Rse = ${RSI} + ${resistances.map(r3).join(' + ')} + ${RSE} = ${r3(rTotal)} m²K/W — how much the whole wall, including both air films, slows down heat.`;
  const uLine = `Heat leaking through the wall (U-value): U = 1 / R total = 1 / ${r3(rTotal)} = ${r3(u)} W/m²K.`;
  const frsiLine = `Cold-surface factor (fRsi) — how close the inside surface is to room temperature: fRsi = 1 − U × Rsi = 1 − ${r3(u)} × ${RSI} = ${r3(year.frsi)}.`;
  const tsiLine = `Inside surface temperature (Tsi) in ${coldestMonth}, the coldest month: Tsi = Te + fRsi × (Ti − Te) = ${signed(te)} °C + ${r3(year.frsi)} × (${room.temperature} °C − ${subtracted(te)}) = ${year.minTsi.toFixed(1)} °C. Te is the outdoor temperature of ${coldestMonth}; Ti is the room temperature.`;

  const monthNote = coldestMonth !== worstMonth
    ? `Surface temperature is taken from ${coldestMonth}, the coldest month; condensation is worst in ${worstMonth}.`
    : null;

  const sdHeader = `Moisture blocked by each layer (m of air), at the worst month (${worstMonth}): sd = μ × d, where μ is how much the material blocks moisture.`;
  const sdValues = layers.map(l => l.mm / 1000 * l.material.mu);
  // 3 decimals everywhere: the printed parts must sum exactly to the printed
  // total (2.750 + 0.400 + 0.125 = 3.275), matching R = d/λ and the report's sd.
  const sdLines = layers.map((l, i) =>
    `${i + 1}. ${l.material.name} — moisture blocked by this layer: sd = μ × d = ${l.material.mu} × ${l.mm / 1000} m = ${r3(sdValues[i])} m of air, so this layer resists vapour like ${r3(sdValues[i])} metres of still air.`);
  const sdTotal = sdValues.reduce((s, v) => s + v, 0);
  const sdTotalLine = `Total sd = ${sdValues.map(r3).join(' + ')} = ${r3(sdTotal)} m of air — the whole wall resists vapour like ${r3(sdTotal)} metres of still air.`;

  return { filmLine, rLines, rTotalLine, uLine, frsiLine, tsiLine, monthNote, sdHeader, sdLines, sdTotalLine, coldestMonth, worstMonth };
}
