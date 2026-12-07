import { describe, expect, it } from 'vitest';
import { climates } from '../data/climates';
import { coldestMonthIndex, workedEquations } from './equations';
import { solveYear } from './glaser';
import type { Climate, Layer, Material } from './types';

const source = 'https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf';
const mat = (name: string, lambda: number, mu: number): Material => ({ id: name, name, lambda, mu, source, sourceLabel: 'Physibel B19, Figure 2', licenceNote: 'Cited published fixture facts; document copyright retained.', group: 'brick' });
// 275 mm brick (λ 0.72, μ 10) + 50 mm wood-fibre (λ 0.038, μ 5): condenses worst
// in January while the coldest inside surface falls in February — the case the
// contract requires the panel to name explicitly.
const layers: Layer[] = [{ material: mat('Brickwork', 0.72, 10), mm: 275 }, { material: mat('Wood-fibre board', 0.038, 5), mm: 50 }];
const room = { temperature: 20, rh: 60 };
const london = climates[0];

describe('worked equations', () => {
  it('names the coldest month for Tsi and flags when it differs from the worst wet month', () => {
    const year = solveYear(layers, room, london);
    const eq = workedEquations(layers, year, room, london);
    expect(eq.coldestMonth).toBe('February');
    expect(eq.worstMonth).toBe('January');
    expect(coldestMonthIndex(year)).not.toBe(year.worstMonth);
    expect(eq.monthNote).toBe('Surface temperature is taken from February, the coldest month; condensation is worst in January.');
    expect(eq.tsiLine).toContain('in February, the coldest month');
    expect(eq.tsiLine).toContain(`${year.minTsi.toFixed(1)} °C`);
    expect(eq.tsiLine).toContain(`${london.months[1].temperature} °C`);
    expect(eq.sdHeader).toContain('January');
  });

  it('prints substituted values that match the numbers shown elsewhere on the page', () => {
    const year = solveYear(layers, room, london);
    const eq = workedEquations(layers, year, room, london);
    expect(eq.rLines[0]).toContain('R = d/λ = 0.275 m ÷ 0.72 W/m·K = 0.382 m²K/W');
    expect(eq.rLines[1]).toContain('R = d/λ = 0.05 m ÷ 0.038 W/m·K = 1.316 m²K/W');
    expect(eq.uLine).toContain(`= ${year.u.toFixed(3)} W/m²K`);
    expect(eq.uLine).toContain('0.535');
    expect(eq.frsiLine).toContain(`= ${year.frsi.toFixed(3)}`);
    expect(eq.frsiLine).toContain('0.930');
    expect(eq.sdLines[0]).toContain('sd = μ × d = 10 × 0.275 m = 2.750 m of air');
    expect(eq.sdLines[1]).toContain('sd = μ × d = 5 × 0.05 m = 0.250 m of air');
    expect(eq.sdTotalLine).toContain('2.750 + 0.250 = 3.000 m of air');
    // "R total" is written without an underscore and every vapour row carries its own plain words
    expect(eq.rTotalLine).toContain('(R total)');
    expect(eq.rTotalLine).not.toContain('R_total');
    expect(eq.uLine).toContain('1 / R total');
    for (const line of eq.sdLines) expect(line).toContain('moisture blocked by this layer');
    // every symbol carries plain words somewhere in the printed set
    const all = [eq.filmLine, ...eq.rLines, eq.rTotalLine, eq.uLine, eq.frsiLine, eq.tsiLine, eq.sdHeader, ...eq.sdLines, eq.sdTotalLine].join(' ');
    for (const phrase of ['resistance to heat flow', 'how fast heat passes', 'Heat leaking through the wall', 'Cold-surface factor', 'Inside surface temperature', 'Moisture blocked by each layer', 'how much the material blocks moisture']) {
      expect(all).toContain(phrase);
    }
  });

  // Sprint-01 round 2 P3: the printed parts of the total must sum exactly to
  // the printed total — 3 decimals everywhere, as in R = d/λ and the report.
  it('prints sd parts that sum identically to the printed total at 80 mm wood-fibre', () => {
    const layers80: Layer[] = [
      { material: mat('Brickwork', 0.72, 10), mm: 275 },
      { material: mat('Wood-fibre board', 0.038, 5), mm: 80 },
      { material: mat('Gypsum plasterboard', 0.25, 10), mm: 12.5 },
    ];
    const year = solveYear(layers80, room, london);
    const eq = workedEquations(layers80, year, room, london);
    const m = eq.sdTotalLine.match(/^Total sd = ([0-9. +]+) = ([0-9.]+) m of air/);
    expect(m).not.toBeNull();
    const parts = m![1].split(' + ').map(Number);
    expect(parts).toEqual([2.75, 0.4, 0.125]);
    expect(m![2]).toBe('3.275');
    expect(parts.reduce((s, v) => s + v, 0).toFixed(3)).toBe(m![2]);
    expect(eq.sdLines[1]).toContain('= 0.400 m of air');
    expect(eq.sdLines[2]).toContain('= 0.125 m of air');
  });

  it('omits the note when the coldest month is also the worst wet month', () => {
    const shifted: Climate = {
      ...london,
      months: london.months.map((m, i) => (i === 2 ? { ...m, temperature: -20 } : m)),
    };
    const year = solveYear(layers, room, shifted);
    const eq = workedEquations(layers, year, room, shifted);
    expect(eq.coldestMonth).toBe('March');
    expect(eq.worstMonth).toBe('March');
    expect(eq.monthNote).toBeNull();
    expect(eq.tsiLine).toContain('in March, the coldest month');
  });

  it('formats a sub-zero outdoor temperature without a double negative', () => {
    const shifted: Climate = {
      ...london,
      months: london.months.map((m, i) => (i === 2 ? { ...m, temperature: -5 } : m)),
    };
    const year = solveYear(layers, room, shifted);
    const eq = workedEquations(layers, year, room, shifted);
    expect(eq.coldestMonth).toBe('March');
    expect(eq.tsiLine).toContain('= −5 °C +');
    expect(eq.tsiLine).toContain('(20 °C − (−5 °C))');
    expect(eq.tsiLine).not.toContain('− -');
    expect(eq.tsiLine).not.toContain('- -');
    expect(eq.tsiLine).not.toContain('−−');
  });
});
