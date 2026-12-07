import { describe, expect, it } from 'vitest';
import { climates } from '../data/climates';
import { applyClimateDraft, CUSTOM_CLIMATE_NAME, draftIsEdited, initClimateDraft } from './climate';
import { solveYear } from './glaser';
import { toLayers } from './input';
import { baselineWall, exampleWall, layer, newKey } from './presets';
import type { DraftWall } from './input';
import type { Layer, Material } from './types';

const source = 'https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf';
const mat = (name: string, lambda: number, mu: number): Material => ({ id: name, name, lambda, mu, source, sourceLabel: 'Physibel B19, Figure 2', licenceNote: 'Cited published fixture facts; document copyright retained.', group: 'brick' });
const layers: Layer[] = [{ material: mat('Brickwork', 1, 20), mm: 275 }, { material: mat('Gypsum', 0.5, 10), mm: 12.5 }];
const room = { temperature: 20, rh: 60 };
const london = climates[0];

describe('custom monthly climate', () => {
  it('starts as an exact copy of the preset and is not marked edited', () => {
    const draft = initClimateDraft(london);
    expect(draftIsEdited(draft)).toBe(false);
    expect(draftIsEdited(null)).toBe(false);
    const applied = applyClimateDraft(london, draft);
    expect(applied.months.map(m => [m.temperature, m.rh])).toEqual(london.months.map(m => [m.temperature, m.rh]));
  });

  it('applies user values, renames the climate and keeps the preset source link', () => {
    const draft = initClimateDraft(london);
    draft.months[0] = { temperature: '-5', rh: '90' };
    draft.edited[0] = true;
    expect(draftIsEdited(draft)).toBe(true);
    const applied = applyClimateDraft(london, draft);
    expect(applied.name).toBe(CUSTOM_CLIMATE_NAME);
    expect(applied.note).toContain('not published means');
    expect(applied.source).toBe(london.source);
    expect(applied.months[0]).toMatchObject({ temperature: -5, rh: 90 });
    expect(applied.months[1].temperature).toBe(london.months[1].temperature);
  });

  it('re-solves offline: a colder January condenses more than the preset January', () => {
    const draft = initClimateDraft(london);
    draft.months[0] = { temperature: '-20', rh: '90' };
    draft.edited[0] = true;
    const custom = applyClimateDraft(london, draft);
    const presetResult = solveYear(layers, room, london);
    const customResult = solveYear(layers, room, custom);
    expect(customResult.condensed).toBeGreaterThan(presetResult.condensed);
    expect(Number.isFinite(customResult.condensed)).toBe(true);
    expect(customResult.months[0].name).toBe(london.months[0].name);
  });
});

// Contract edge case 2: every comparison column is re-solved with the custom
// climate. The app renders one column per wall from solveYear(stack, room,
// climate), so each column's figures must equal a fresh solve of that column's
// own stack against the custom months — not the preset climate.
describe('comparison columns against a custom climate', () => {
  const woodFibre = exampleWall();
  const pirWall: DraftWall = {
    id: newKey(),
    name: 'Same wall, PIR inside',
    layers: [layer('brick', '275'), layer('pir', '50'), layer('plasterboard', '12.5')],
  };
  const baseline = baselineWall(woodFibre);
  const columns: DraftWall[] = [woodFibre, pirWall, baseline];

  const draft = initClimateDraft(london);
  draft.months[0] = { temperature: '-5', rh: '90' };
  draft.edited[0] = true;
  const custom = applyClimateDraft(london, draft);

  it('every column solves against the custom months', () => {
    expect(columns).toHaveLength(3);
    columns.forEach((wall, i) => {
      const stack = toLayers(wall.layers);
      const column = solveYear(stack, room, custom);
      const preset = solveYear(stack, room, london);
      // figures equal an independent solve with the custom months applied by hand
      const handBuilt = { ...london, months: london.months.map((m, i) => (i === 0 ? { ...m, temperature: -5, rh: 90 } : m)) };
      const expected = solveYear(stack, room, handBuilt);
      expect(column.condensed).toBe(expected.condensed);
      expect(column.u).toBe(expected.u);
      expect(column.frsi).toBe(expected.frsi);
      expect(column.months.map(m => m.condensed)).toEqual(expected.months.map(m => m.condensed));
      expect(Number.isFinite(column.condensed)).toBe(true);
      // for the insulated columns the custom January changes the figures;
      // the un-insulated baseline may stay dry in both climates
      if (i < 2) expect(column.months[0].condensed).not.toBe(preset.months[0].condensed);
    });
  });

  it('the un-insulated baseline and the insulated columns give different figures', () => {
    const figures = columns.map(w => solveYear(toLayers(w.layers), room, custom).condensed);
    expect(new Set(figures.map(f => f.toFixed(1))).size).toBeGreaterThan(1);
    expect(figures[2]).not.toBe(figures[0]);
  });
});
