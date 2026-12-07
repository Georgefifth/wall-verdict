// Evaluator check for the sprint-01 contract review, round 3. Re-runs the shipped solver
// (read-only) for every number the contract cites after the three Round-2 rewrites.
import fs from 'node:fs';
import { solveYear } from '../../src/lib/glaser';
import { climates } from '../../src/data/climates';
import { materials } from '../../src/data/materials';

const london = climates.find(c => c.id === 'london')!;
const mat = (id: string) => materials.find(m => m.id === id)!;
const wall = (...rows: [string, number][]) => rows.map(([id, mm]) => ({ material: mat(id), mm }));
const names = london.months.map(m => m.name);
const run = (layers: ReturnType<typeof wall>, rh: number) => {
  const y = solveYear(layers, { temperature: 20, rh }, london);
  const coldest = y.months.reduce((b, m, i) => m.tsi < y.months[b].tsi ? i : b, 0);
  const worst = y.months[y.worstMonth];
  return {
    condensed: +y.condensed.toFixed(1), worstMonth: names[y.worstMonth], coldestMonth: names[coldest],
    wetInterfaceDepthsInWorstMonth: worst.condensed > 0 ? worst.condensing.map(n => worst.points[n].depth) : [],
    perMonthCondensed: y.months.map(m => +m.condensed.toFixed(1)),
  };
};

const out: Record<string, unknown> = {};
out.edgeCase4Stack = {
  stack: '15 cement-lime render, 50 wood-fibre board, 12.5 gypsum plasterboard; 20 C / 55 % RH; London',
  totalMm: 77.5,
  ...run(wall(['cement-lime-render', 15], ['wood-fibre', 50], ['plasterboard', 12.5]), 55),
};
out.materialsInPicker = materials.map(m => ({ id: m.id, group: m.group, pickerLabel: shortLabel(m) }));
function shortLabel(m: { id: string; name: string }): string {
  const labels: Record<string, string> = {
    'cement-lime-render': 'Cement-lime render — Baumit', 'wood-fibre': 'Wood-fibre board — STEICOinternal',
    plasterboard: 'Gypsum plasterboard — Rigips', brick: 'Solid brick — Wienerberger', 'lime-plaster': 'Lime plaster — Baumit',
  };
  return labels[m.id] ?? m.name;
}
out.anchors = {
  'A: 215 brick, 60 wood-fibre, 12.5 lime plaster, 55 % RH (contract expects 763.2)':
    run(wall(['brick', 215], ['wood-fibre', 60], ['lime-plaster', 12.5]), 55),
  'B1: bundled example with ROW 2 (wood-fibre) changed to lime plaster, 70 % RH':
    run(wall(['brick', 275], ['lime-plaster', 50], ['plasterboard', 12.5]), 70),
  'B2: bundled example with ROW 3 (plasterboard) changed to lime plaster, 70 % RH (contract expects 3334.7)':
    run(wall(['brick', 275], ['wood-fibre', 50], ['lime-plaster', 12.5]), 70),
  'C: bundled example, 80 % RH (contract expects 5901.6)':
    run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 80),
};
fs.mkdirSync('evidence/eval/contract-sprint-01-r3', { recursive: true });
fs.writeFileSync('evidence/eval/contract-sprint-01-r3/solver-check.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify({ ...out, materialsInPicker: undefined }, null, 1));
