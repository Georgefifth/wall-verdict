// Evaluator check for the sprint-01 contract review, round 4. Re-runs the shipped solver
// (read-only) for the one sentence changed since Round 3 (the 3334.7 g/m2 anchor).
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
out.readingAsWritten = '275 brick, 50 wood-fibre, 12.5 lime plaster, 20 C / 70 % RH; London';
out.anchors = {
  'A: 215 brick, 60 wood-fibre, 12.5 lime plaster, 55 % RH (contract expects 763.2)':
    run(wall(['brick', 215], ['wood-fibre', 60], ['lime-plaster', 12.5]), 55),
  'B: bundled example with its plasterboard row changed to lime plaster, 70 % RH (contract expects 3334.7)':
    run(wall(['brick', 275], ['wood-fibre', 50], ['lime-plaster', 12.5]), 70),
  'C: bundled example, 80 % RH (contract expects 5901.6)':
    run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 80),
};
out.anchorPositionsOnLinearScale = (() => {
  const values = Object.values(out.anchors as Record<string, { condensed: number }>).map(a => a.condensed);
  const lower = 0, upper = 6000;
  const pct = (v: number) => +(((v - lower) / (upper - lower)) * 100).toFixed(1);
  const [A, B, C] = values.map(pct);
  return { scale: '0 to 6000 g/m2, chosen for this check only', lower, upper, A, B, C,
    gaps: { A_B: +(B - A).toFixed(1), B_C: +(C - B).toFixed(1) } };
})();
fs.mkdirSync('evidence/eval/contract-sprint-01-r4', { recursive: true });
fs.writeFileSync('evidence/eval/contract-sprint-01-r4/solver-check.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
