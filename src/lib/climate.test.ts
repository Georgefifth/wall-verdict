import { describe, expect, it } from 'vitest';
import { climates } from '../data/climates';
import { applyClimateDraft, CUSTOM_CLIMATE_NAME, draftIsEdited, initClimateDraft } from './climate';
import { solveYear } from './glaser';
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
