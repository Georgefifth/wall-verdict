import { describe, expect, it } from 'vitest';
import { climates } from '../data/climates';
import { solveYear } from './glaser';
import { boundaryName, buildReport, LIMITATION, mass, millimetres, THRESHOLD_SOURCE, verdict } from './report';
import type { Layer, Material } from './types';

const source = 'https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf';
const mat = (name: string, lambda: number, mu: number): Material => ({ id: name, name, lambda, mu, source, sourceLabel: 'Physibel B19, Figure 2', licenceNote: 'Cited published fixture facts; document copyright retained.', group: 'brick' });
const layers: Layer[] = [{ material: mat('Brickwork', 1, 20), mm: 300 }, { material: mat('Mineral wool', 0.033, 1), mm: 100 }, { material: mat('Gypsum', 0.5, 10), mm: 10 }];
const room = { temperature: 20, rh: 60 };

describe('auditable plain-text output', () => {
  it('includes every source, layer value, threshold and limitation', () => {
    const result = solveYear(layers, room, climates[0]);
    const text = buildReport([{ name: 'My edited wall', layers, result }], room, climates[0]);
    for (const expected of ['My edited wall', 'BS EN ISO 13788', 'ISO 6946', source, THRESHOLD_SOURCE, LIMITATION, 'example', '20 °C', '60 %', '0.75', '15 °C']) expect(text.toLowerCase()).toContain(expected.toLowerCase());
    layers.forEach(layer => {
      expect(text).toContain(`${layer.mm} mm; λ ${layer.material.lambda}`);
      expect(text).toContain(`μ ${layer.material.mu}`);
      expect(text).toContain(layer.material.licenceNote);
    });
    result.months.forEach(month => expect(text).toContain(`${month.name} | ${mass(month.condensed)}`));
    expect(text).toContain('not certified conformity');
    expect(text).toContain('Potential drying:');
    expect(text).toContain('Retained at cycle end:');
  });
  it('reports added layers and comparisons independently', () => {
    const extended = [...layers, { material: mat('Additional gypsum', 0.5, 10), mm: 15 }];
    const text = buildReport([layers, extended].map((stack, i) => ({ name: `Wall ${i + 1}`, layers: stack, result: solveYear(stack, room, climates[0]) })), room, climates[0]);
    expect(text).toContain('Wall 1');
    expect(text).toContain('Wall 2');
    expect(text).toContain('4. Additional gypsum, 15 mm');
  });
  it('prints a meaningful dry verdict and precise water units', () => {
    const dryRoom = { temperature: 20, rh: 20 };
    const result = solveYear(layers, dryRoom, climates[0]);
    expect(verdict(layers, result)).toContain('No month gets wet inside');
    expect(boundaryName(layers, 1)).toBe('Brickwork / Mineral wool');
    expect(millimetres(1000)).toBe('1.000');
    expect(mass(0.001)).toBe('0');
    expect(mass(23.45)).toBe('23.4');
  });
  it('distinguishes surface risk from no interstitial condensation', () => {
    const thin = [{ material: layers[0].material, mm: 50 }, { material: layers[2].material, mm: 10 }];
    const result = solveYear(thin, { temperature: 20, rh: 20 }, climates[1]);
    expect(result.condensed).toBeCloseTo(0, 6);
    expect(verdict(thin, result)).toContain('cold inside surface still fails');
  });
  it('labels a custom climate as user-entered and marks exactly the edited months', () => {
    const custom = { ...climates[0], name: 'Custom monthly climate', note: 'User-entered monthly outdoor values; not published means.', months: climates[0].months.map((m, i) => (i === 0 ? { ...m, temperature: -5, rh: 90 } : m)) };
    const edited = climates[0].months.map((_, i) => i === 0);
    const result = solveYear(layers, room, custom);
    const text = buildReport([{ name: 'Wall 1', layers, result }], room, custom, { baseName: climates[0].name, edited });
    expect(text).toContain('Custom monthly climate');
    expect(text).toContain('user-entered, not published means');
    expect(text).toContain(`Starting point: ${climates[0].name}`);
    custom.months.forEach((m, i) => {
      const line = `${m.name} | ${m.temperature} | ${m.rh}`;
      expect(text).toContain(edited[i] ? `${line} | edited` : line);
      if (edited[i]) expect(text.split('| edited').length - 1).toBe(1);
    });
  });
});
