import { describe, expect, it } from 'vitest';
import { climates } from '../data/climates';
import { applyClimateDraft, commitClimateDraft, CUSTOM_CLIMATE_NAME, draftIsEdited, initClimateDraft, type ClimateDraft } from './climate';
import { solveYear } from './glaser';
import { buildReport } from './report';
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

// Sprint-01 round 2 P1: while any month value is invalid, every later commit —
// including blurring a *valid* month or clicking "Copy the report" — must keep
// the last valid custom solve. The screen, the comparison columns and the
// report all read the one committed snapshot, never a silent preset fallback.
describe('invalid drafts keep the last valid solve', () => {
  const wall = exampleWall();
  const layers = toLayers(wall.layers);
  const setMonth = (draft: ClimateDraft, i: number, patch: Partial<{ temperature: string; rh: string }>): ClimateDraft => ({
    ...draft,
    months: draft.months.map((m, j) => (j === i ? { ...m, ...patch } : m)),
  });

  it('one valid edit, one invalid edit and blurring a valid month keep the custom solve and report', () => {
    // January −5 °C, blur: a valid custom solve is committed
    let r = commitClimateDraft(london, setMonth(initClimateDraft(london), 0, { temperature: '-5' }), null);
    expect(r.custom).not.toBeNull();
    expect(solveYear(layers, room, r.custom!.climate).condensed.toFixed(1)).toBe('2011.1');
    // January RH "abc", blur: invalid — snapshot must survive untouched
    r = commitClimateDraft(london, setMonth(r.draft, 0, { rh: 'abc' }), r.custom);
    const kept = r.custom;
    expect(kept).not.toBeNull();
    expect(kept!.climate.name).toBe(CUSTOM_CLIMATE_NAME);
    // Blurring a valid month (February) while January is still invalid
    r = commitClimateDraft(london, r.draft, kept);
    expect(r.custom).toBe(kept);
    expect(solveYear(layers, room, r.custom!.climate).condensed.toFixed(1)).toBe('2011.1');
    // The copied report is built from the same snapshot
    const report = buildReport(
      [{ name: wall.name, layers, result: solveYear(layers, room, r.custom!.climate) }],
      room,
      r.custom!.climate,
      { baseName: london.name, edited: r.custom!.edited },
    );
    expect(report).toContain('Custom monthly climate');
    expect(report).toContain('January | -5 | 84 | edited');
    expect(report).toContain('2011.1');
    expect(report).not.toContain('1347.8');
  });

  it('two invalid entries in a row keep the snapshot until corrected or reset', () => {
    let r = commitClimateDraft(london, setMonth(initClimateDraft(london), 0, { temperature: '-5' }), null);
    const kept = r.custom;
    expect(kept).not.toBeNull();
    r = commitClimateDraft(london, setMonth(r.draft, 0, { rh: '100.5' }), r.custom);
    expect(r.custom).toBe(kept);
    r = commitClimateDraft(london, setMonth(r.draft, 0, { rh: '100000' }), r.custom);
    expect(r.custom).toBe(kept);
    expect(solveYear(layers, room, r.custom!.climate).condensed.toFixed(1)).toBe('2011.1');
    // Correcting the value re-solves from the full draft
    r = commitClimateDraft(london, setMonth(r.draft, 0, { rh: '90' }), r.custom);
    expect(r.custom).not.toBe(kept);
    expect(r.custom!.climate.months[0]).toMatchObject({ temperature: -5, rh: 90 });
    // Returning every month to the preset values clears the custom state
    r = commitClimateDraft(london, initClimateDraft(london), r.custom);
    expect(r.custom).toBeNull();
  });
});
