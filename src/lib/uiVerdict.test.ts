import { describe, expect, it } from 'vitest';
import type { Layer, YearResult } from './types';
import { byId } from './presets';
import { ACTION_BASELINE, ACTION_FAIL, ACTION_PASS, actionLine, frsiText, mouldPhrase, verdictSubline } from './uiVerdict';

const stack = (...rows: [string, number][]): Layer[] => rows.map(([id, mm]) => ({ material: byId(id), mm }));

function year(overrides: Partial<YearResult>): YearResult {
  const base = {
    months: Array.from({ length: 12 }, (_, i) => ({ name: `M${i}`, margin: 229 })) as YearResult['months'],
    condensed: 0, dryingCapacity: 0, retained: 0, peak: 0, startMonth: 0, worstMonth: 0,
    u: 0.3, frsi: 0.96, minTsi: 19.4, mouldPass: true,
  };
  return { ...base, ...overrides } as YearResult;
}

describe('mould sub-line truth (round-1 P1: never round a failing value to the limit)', () => {
  it('prints fRsi with 3 decimals when it fails near the threshold', () => {
    expect(frsiText(0.749)).toBe('0.749');
    expect(frsiText(0.7499)).not.toBe('0.75');
    expect(frsiText(0.96)).toBe('0.96');
  });

  it('checks fRsi and Tsi independently', () => {
    expect(mouldPhrase(year({ frsi: 0.96, minTsi: 19.4 })))
      .toBe('clears both limits (fRsi 0.96, coldest inside surface 19.4 °C)');
    // The un-insulated baseline: only fRsi fails, Tsi 16.2 °C passes.
    expect(mouldPhrase(year({ frsi: 0.749, minTsi: 16.2, mouldPass: false })))
      .toBe('fails the surface-factor limit (fRsi 0.749 < 0.75); inside surface passes (16.2 °C ≥ 15 °C)');
    expect(mouldPhrase(year({ frsi: 0.81, minTsi: 13.8, mouldPass: false })))
      .toBe('fails the inside-surface temperature limit (coldest inside surface 13.8 °C < 15 °C); fRsi passes (0.81 ≥ 0.75)');
    expect(mouldPhrase(year({ frsi: 0.62, minTsi: 12.1, mouldPass: false })))
      .toBe('fails both limits (fRsi 0.620 < 0.75, coldest inside surface 12.1 °C < 15 °C)');
  });

  it('never claims the baseline fails both limits when its surface temperature passes', () => {
    const subline = verdictSubline(year({ frsi: 0.749, minTsi: 16.2, mouldPass: false }));
    expect(subline).toContain('fRsi 0.749');
    expect(subline).not.toContain('fails both limits');
    expect(subline).not.toContain('fRsi 0.75,');
  });

  it('explains the Pa margin in plain words on a dry wall', () => {
    expect(verdictSubline(year({}))).toContain('229 Pa below the condensation threshold');
  });
});

describe('baseline-appropriate advice (round-1 P2)', () => {
  const failing = year({ frsi: 0.749, minTsi: 16.2, mouldPass: false });
  it('does not tell an un-insulated wall to move its insulation', () => {
    const baseline = stack(['brick', 215], ['plasterboard', 12.5]);
    expect(actionLine(baseline, failing)).toBe(ACTION_BASELINE);
    expect(actionLine(baseline, failing)).toContain('un-insulated baseline');
  });
  it('keeps the insulation advice for insulated walls and the calm line for passing walls', () => {
    const insulated = stack(['brick', 215], ['pir', 60], ['plasterboard', 12.5]);
    expect(actionLine(insulated, failing)).toBe(ACTION_FAIL);
    expect(actionLine(insulated, year({}))).toBe(ACTION_PASS);
  });
});
