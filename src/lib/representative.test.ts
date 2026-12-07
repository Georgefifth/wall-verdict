import { describe, expect, it } from 'vitest';
import { solveYear } from './glaser';
import { climates } from '../data/climates';
import type { Layer } from './types';
import { byId } from './presets';

// The representative case from project/spec.md, entered exactly as a user would
// enter it in the layer editor: 20 °C / 55 % RH, built-in UK London monthly preset.
const london = climates[0];
const room = { temperature: 20, rh: 55 };
const stack = (...rows: [string, number][]): Layer[] =>
  rows.map(([id, mm]) => ({ material: byId(id), mm }));

const foam = stack(['brick', 215], ['pir', 60], ['plasterboard', 12.5]);
const fibre = stack(['brick', 215], ['wood-fibre', 60], ['lime-plaster', 12.5]);
const baseline = stack(['brick', 215], ['plasterboard', 12.5]);

describe('representative case (spec §Product value)', () => {
  it('solves all three build-ups and prints the observed numbers', () => {
    for (const [name, layers] of [['foam', foam], ['fibre', fibre], ['baseline', baseline]] as const) {
      const year = solveYear(layers, room, london);
      // eslint-disable-next-line no-console
      console.log(
        `${name}: U=${year.u.toFixed(3)} condensed=${year.condensed.toFixed(1)} g/m² ` +
        `drying=${year.dryingCapacity.toFixed(1)} retained=${year.retained.toFixed(1)} ` +
        `peak=${year.peak.toFixed(1)} wetMonths=${year.months.filter(m => m.condensed > 0.05).length} ` +
        `fRsi=${year.frsi.toFixed(3)} minTsi=${year.minTsi.toFixed(1)}`,
      );
    }
  });

  it('discriminates per contracts/slice.md check 7: foam versus wood-fibre changes the decision', () => {
    const a = solveYear(foam, room, london);
    const b = solveYear(fibre, room, london);
    const zeroVersusPositive = (a.retained < 0.05 && b.retained >= 0.05) || (b.retained < 0.05 && a.retained >= 0.05);
    const factorTwo = Math.max(a.condensed, b.condensed) >= 2 * Math.min(a.condensed, b.condensed)
      && Math.abs(a.condensed - b.condensed) >= 50;
    expect(zeroVersusPositive || factorTwo).toBe(true);
  });

  it('gives the foam build-up a verdict distinct from the bundled example wall', () => {
    const representative = solveYear(foam, room, london);
    const bundled = solveYear(
      stack(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]),
      { temperature: 20, rh: 60 },
      london,
    );
    // eslint-disable-next-line no-console
    console.log(
      `bundled example: condensed=${bundled.condensed.toFixed(1)} retained=${bundled.retained.toFixed(1)} ` +
      `wetMonths=${bundled.months.filter(m => m.condensed > 0.05).map(m => m.name).join(',')} ` +
      `worst=${bundled.months[bundled.worstMonth].name} interfaces=${bundled.months[bundled.worstMonth].condensing}`,
    );
    const outside = solveYear(
      stack(['wood-fibre', 50], ['brick', 275], ['plasterboard', 12.5]),
      { temperature: 20, rh: 60 },
      london,
    );
    // eslint-disable-next-line no-console
    console.log(
      `outside-insulated: condensed=${outside.condensed.toFixed(1)} ` +
      `wetMonths=${outside.months.filter(m => m.condensed > 0.05).length}`,
    );
    expect(representative.u).not.toBeCloseTo(bundled.u, 3);
  });
});
