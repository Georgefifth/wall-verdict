// Evaluator run of the shipped solver (read-only) for sprint-01 round 1.
import fs from 'node:fs';
import { solveYear } from '../../src/lib/glaser';
import { climates } from '../../src/data/climates';
import { materials } from '../../src/data/materials';
import { condensationScale } from '../../src/lib/gauge';
import { workedEquations } from '../../src/lib/equations';
import { applyClimateDraft, initClimateDraft } from '../../src/lib/climate';

const london = climates.find(c => c.id === 'london')!;
const mat = (id: string) => materials.find(m => m.id === id)!;
const wall = (...rows: [string, number][]) => rows.map(([id, mm]) => ({ material: mat(id), mm }));
const names = london.months.map(m => m.name);
const room = (rh: number) => ({ temperature: 20, rh });
const coldestOf = (y: ReturnType<typeof solveYear>) => y.months.reduce((b, m, i) => m.tsi < y.months[b].tsi ? i : b, 0);
const summary = (layers: ReturnType<typeof wall>, r: { temperature: number; rh: number }, climate = london as typeof london) => {
  const y = solveYear(layers, r, climate);
  const worst = y.months[y.worstMonth];
  return {
    condensed: +y.condensed.toFixed(1), retained: +y.retained.toFixed(1), u: +y.u.toFixed(3),
    worstMonth: names[y.worstMonth], coldestMonth: names[coldestOf(y)], minTsi: +y.months[coldestOf(y)].tsi.toFixed(1), fRsi: +y.months[coldestOf(y)].frsi.toFixed(3),
    wetDepthsInWorstMonth: worst.condensed > 0.05 ? worst.condensing.map(n => +worst.points[n].depth.toFixed(1)) : [],
    perMonth: y.months.map(m => +m.condensed.toFixed(1)),
  };
};
const out: Record<string, unknown> = {};

out.gaugeAnchors = {
  'A 215 brick / 60 wood-fibre / 12.5 lime plaster, 55 % RH': summary(wall(['brick', 215], ['wood-fibre', 60], ['lime-plaster', 12.5]), room(55)),
  'B bundled example with plasterboard -> lime plaster, 70 % RH': summary(wall(['brick', 275], ['wood-fibre', 50], ['lime-plaster', 12.5]), room(70)),
  'C bundled example, 80 % RH': summary(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), room(80)),
};
out.edge4 = { 'render 15 / wood-fibre 50 / plasterboard 12.5, 55 % RH': summary(wall(['cement-lime-render', 15], ['wood-fibre', 50], ['plasterboard', 12.5]), room(55)), totalThickness: 77.5 };
out.gaugeScales = [763.2, 3334.7, 5901.6, 7339.7, 8318.6, 95.4, 0.05, 100].map(v => ({ value: v, scale: condensationScale(v), pct: null as unknown }));

// custom climate: January -5 C (RH unchanged), as entered in the browser
const draft = initClimateDraft(london);
draft.months[0] = { ...draft.months[0], temperature: '-5' };
draft.edited[0] = true;
const custom = applyClimateDraft(london, draft);
out.customClimate = {
  january: custom.months[0], name: custom.name,
  columns: {
    'Example wall (column 1)': summary(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), room(60), custom),
    'Example wall (copy) (column 2)': summary(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), room(60), custom),
    'Un-insulated baseline (column 3 = brick 275 + plasterboard 12.5, insulation removed)': summary(wall(['brick', 275], ['plasterboard', 12.5]), room(60), custom),
  },
  mainResultWithCustom: summary(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), room(60), custom),
};
// worked equations for the bundled example and the 80 mm edit
const eq = (layers: ReturnType<typeof wall>) => {
  const y = solveYear(layers, room(60), london);
  return workedEquations(layers, y, room(60), london);
};
out.workedBundled = eq(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]));
out.worked80mm = eq(wall(['brick', 275], ['wood-fibre', 80], ['plasterboard', 12.5]));
fs.mkdirSync('evidence/eval/sprint-01-r1', { recursive: true });
fs.writeFileSync('evidence/eval/sprint-01-r1/solver-check.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
