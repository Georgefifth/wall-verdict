import type { Climate, Conditions, Layer, MonthResult, Profile, YearResult } from './types';
import { RSE, surface, uValue } from './uvalue';

export const DELTA_AIR = 2e-10;
const EPS = 1e-9;
export function saturation(t: number): number {
  return 610.5 * Math.exp(t >= 0 ? 17.269 * t / (237.3 + t) : 21.875 * t / (265.5 + t));
}

export function pressureEnvelope(sd: number[], caps: number[], wet: number[] = []): number[] {
  const mandatory = [0, ...wet, sd.length - 1].filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b);
  const pressure = [...caps];
  for (let k = 0; k < mandatory.length - 1; k++) {
    const hull: number[] = [];
    for (let i = mandatory[k]; i <= mandatory[k + 1]; i++) {
      while (hull.length > 1) {
        const a = hull[hull.length - 2], b = hull[hull.length - 1];
        if ((caps[b] - caps[a]) / (sd[b] - sd[a]) < (caps[i] - caps[b]) / (sd[i] - sd[b])) break;
        hull.pop();
      }
      hull.push(i);
    }
    for (let h = 0; h < hull.length - 1; h++) {
      const a = hull[h], b = hull[h + 1];
      for (let i = a; i <= b; i++) pressure[i] = caps[a] + (caps[b] - caps[a]) * (sd[i] - sd[a]) / (sd[b] - sd[a]);
    }
  }
  return pressure;
}

export function profile(layers: Layer[], room: Conditions, outside: Conditions, wet: number[] = [], films = { outside: 0, inside: 0 }): Profile {
  const u = uValue(layers);
  const pe = saturation(outside.temperature) * outside.rh / 100;
  const pi = saturation(room.temperature) * room.rh / 100;
  let depth = 0, sd = films.outside, r = RSE;
  const nodes = [{ depth, sd, temperature: outside.temperature + (room.temperature - outside.temperature) * r * u }];
  for (const layer of layers) {
    depth += layer.mm;
    sd += layer.mm / 1000 * layer.material.mu;
    r += layer.mm / 1000 / layer.material.lambda;
    nodes.push({ depth, sd, temperature: outside.temperature + (room.temperature - outside.temperature) * r * u });
  }
  const totalSd = sd + films.inside;
  const coords = nodes.map(n => n.sd);
  const offset = films.outside ? 1 : 0;
  const caps = nodes.map(n => saturation(n.temperature));
  // Zero films prescribe face pressure; adding an air node would duplicate the diffusion coordinate.
  if (films.outside) { coords.unshift(0); caps.unshift(pe); } else { caps[0] = pe; }
  if (films.inside) { coords.push(totalSd); caps.push(pi); } else { caps[caps.length - 1] = pi; }
  const pressure = pressureEnvelope(coords, caps, wet.map(i => i + offset));
  const rates = nodes.map((_, i) => {
    const j = i + offset;
    if (i === 0 || i === nodes.length - 1) return 0;
    return DELTA_AIR * ((pressure[j + 1] - pressure[j]) / (coords[j + 1] - coords[j]) - (pressure[j] - pressure[j - 1]) / (coords[j] - coords[j - 1]));
  });
  const points = nodes.map((n, i) => ({ ...n, saturation: saturation(n.temperature), vapour: pressure[i + offset], unconstrained: pe + (pi - pe) * n.sd / totalSd }));
  return { points, rates, condensing: rates.flatMap((rate, i) => rate > 1e-13 ? [i] : []), u, ...surface(u, room.temperature, outside.temperature), margin: Math.min(...points.slice(1, -1).map(p => p.saturation - p.unconstrained)) };
}

export function solveYear(layers: Layer[], room: Conditions, climate: Climate): YearResult {
  const dry = climate.months.map(m => profile(layers, room, { temperature: m.temperature, rh: m.rh }));
  let startMonth = dry.findIndex((m, i) => m.condensing.length > 0 && dry[(i + 11) % 12].condensing.length === 0);
  if (startMonth < 0) startMonth = 0;
  const water = new Array<number>(layers.length + 1).fill(0);
  const months = new Array<MonthResult>(12);
  let peak = 0;
  for (let step = 0; step < 12; step++) {
    const index = (startMonth + step) % 12, month = climate.months[index];
    let seconds = month.days * 86400, condensed = 0, evaporated = 0;
    const first = profile(layers, room, month, water.flatMap((v, i) => v > EPS ? [i] : []));
    while (seconds > 1e-6) {
      const current = profile(layers, room, month, water.flatMap((v, i) => v > EPS ? [i] : []));
      let dt = seconds;
      for (let i = 1; i < layers.length; i++) if (current.rates[i] < -1e-13 && water[i] > EPS) dt = Math.min(dt, water[i] / -current.rates[i]);
      for (let i = 1; i < layers.length; i++) {
        const delta = current.rates[i] * dt;
        if (delta > 0) condensed += delta;
        else evaporated += Math.min(water[i], -delta);
        water[i] = Math.max(0, water[i] + delta);
        if (water[i] < EPS) water[i] = 0;
      }
      seconds -= dt;
    }
    const retained = water.reduce((a, b) => a + b, 0);
    peak = Math.max(peak, retained);
    months[index] = { ...first, name: month.name, condensed: condensed * 1000, evaporated: evaporated * 1000, retained: retained * 1000, water: water.map(v => v * 1000) };
  }
  const planes = [...new Set(dry.flatMap(p => p.condensing))];
  const dryingCapacity = climate.months.reduce((sum, m) => {
    const p = profile(layers, room, m, planes);
    return sum + p.rates.reduce((s, rate, i) => s + (planes.includes(i) ? Math.max(0, -rate) : 0), 0) * m.days * 86400 * 1000;
  }, 0);
  const condensed = months.reduce((s, m) => s + m.condensed, 0);
  const minTsi = Math.min(...months.map(m => m.tsi));
  return { months, condensed, dryingCapacity, retained: water.reduce((a, b) => a + b, 0) * 1000, peak: peak * 1000, startMonth, worstMonth: months.reduce((best, m, i) => m.condensed > months[best].condensed ? i : best, 0), u: dry[0].u, frsi: dry[0].frsi, minTsi, mouldPass: dry[0].frsi >= 0.75 && minTsi >= 15 };
}
