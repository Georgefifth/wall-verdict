// Evaluator check for the sprint-01 contract review, round 2. Runs the shipped solver
// (read-only) to confirm the numbers and month examples the contract cites.
import fs from 'node:fs';
import { solveYear } from '../../src/lib/glaser';
import { climates } from '../../src/data/climates';
import { materials } from '../../src/data/materials';

const london = climates.find(c => c.id === 'london')!;
const edinburgh = climates.find(c => c.id === 'edinburgh')!;
const mat = (id: string) => materials.find(m => m.id === id)!;
const wall = (...rows: [string, number][]) => rows.map(([id, mm]) => ({ material: mat(id), mm }));
const names = london.months.map(m => m.name);
const run = (layers: ReturnType<typeof wall>, rh: number, climate = london, temperature = 20) => {
  const y = solveYear(layers, { temperature, rh }, climate);
  const coldest = y.months.reduce((b, m, i) => m.tsi < y.months[b].tsi ? i : b, 0);
  return {
    condensed: +y.condensed.toFixed(1), worstMonth: names[y.worstMonth], coldestMonth: names[coldest],
    minTsi: +y.minTsi.toFixed(2), u: +y.u.toFixed(3), frsi: +y.frsi.toFixed(3),
    perMonthCondensed: y.months.map(m => +m.condensed.toFixed(1)),
    outdoorTemperature: climate.months.map(m => m.temperature),
  };
};

const out: Record<string, unknown> = {};
out.anchors = {
  'bundled example (275 brick, 50 wood-fibre, 12.5 plasterboard), 20 C / 60 % RH, London':
    run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 60),
  'contract anchor 763.2: 215 brick, 60 wood-fibre, 12.5 lime plaster, 20 C / 55 % RH':
    run(wall(['brick', 215], ['wood-fibre', 60], ['lime-plaster', 12.5]), 55),
  'contract anchor 3334.7: bundled example with row 2 changed to lime plaster, 70 % RH':
    run(wall(['brick', 275], ['wood-fibre', 50], ['lime-plaster', 12.5]), 70),
  'control: bundled example unchanged, 70 % RH': run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 70),
  'control: bundled example with lime plaster, 60 % RH': run(wall(['brick', 275], ['wood-fibre', 50], ['lime-plaster', 12.5]), 60),
  'contract anchor 5901.6: bundled example, 80 % RH': run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 80),
};

out.twoLayerWallsLondon = ['plasterboard', 'lime-plaster', 'osb', 'cement-lime-render'].map(board => ({
  stack: `275 brick + 12.5 ${board}, 20 C / 60 % RH`,
  ...run(wall(['brick', 275], [board as 'plasterboard', 12.5]), 60),
}));

// Search the picker for a stack whose condensing interface lies within the first 25 % of the thickness.
const thickness: Record<string, number[]> = {
  brick: [215, 275], 'lime-plaster': [12.5, 20], plasterboard: [12.5], osb: [12], 'gypsum-fibre': [12.5],
  'cement-lime-render': [15], pir: [50, 60], xps: [50, 60], eps70: [50, 60], 'wood-fibre': [50, 60],
  'wood-fibre-rigid': [40, 60], 'mineral-wool': [50], cellulose: [50], 'calcium-silicate': [40], 'hemp-jute': [40], cork: [40], aircrete: [100],
};
const nearOutside: object[] = [];
for (const first of materials) for (const a of thickness[first.id] ?? []) {
  for (const second of materials) for (const b of thickness[second.id] ?? []) {
    const layers = wall([first.id, a], [second.id, b]);
    const total = a + b;
    for (const [label, climate] of [['London', london], ['Edinburgh', edinburgh]] as const) {
      const y = solveYear(layers, { temperature: 20, rh: 55 }, climate);
      y.months.forEach((m, i) => m.condensed > 0.05 && m.condensing.forEach(node => {
        if (m.points[node].depth / total <= 0.25) nearOutside.push({
          stack: `${a} ${first.id} + ${b} ${second.id}`, climate: label, month: names[i],
          interfaceDepthMm: m.points[node].depth, totalMm: total, condensedThisMonth: +m.condensed.toFixed(1), year: +y.condensed.toFixed(1),
        });
      }));
    }
  }
}
out.nearOutsideTwoLayer = nearOutside.slice(0, 40);
out.nearOutsideTwoLayerCount = nearOutside.length;
out.twoLayerCondensingLondon = ['pir', 'xps', 'eps70', 'wood-fibre', 'mineral-wool', 'cellulose'].map(ins => ({
  stack: `275 brick + 50 ${ins}, 20 C / 60 % RH`,
  ...run(wall(['brick', 275], [ins as 'pir', 50]), 60),
}));

const custom = (edit: Record<number, number>) => ({
  ...london, months: london.months.map((m, i) => edit[i] === undefined ? m : { ...m, temperature: edit[i] }),
});
out.worstMonthEdits = {
  'bundled example, November outdoor temperature set to -5 C':
    run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 60, custom({ 10: -5 })),
  'bundled example, January outdoor temperature set to 10 C':
    run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 60, custom({ 0: 10 })),
  'bundled example, January outdoor temperature set to -5 C (contract check 5)':
    run(wall(['brick', 275], ['wood-fibre', 50], ['plasterboard', 12.5]), 60, custom({ 0: -5 })),
};

const outer: [string, number][] = [['cement-lime-render', 15], ['lime-plaster', 12.5], ['osb', 12], ['gypsum-fibre', 12.5], ['plasterboard', 12.5]];
const nearOutsideThree: object[] = [];
for (const [firstId, a] of outer) for (const mid of materials.filter(m => m.group === 'insulation')) for (const b of [50, 60]) {
  for (const [lastId, c] of [['plasterboard', 12.5], ['lime-plaster', 12.5]] as [string, number][]) {
    const layers = wall([firstId, a], [mid.id, b], [lastId, c]);
    const total = a + b + c;
    const y = solveYear(layers, { temperature: 20, rh: 55 }, london);
    const wetNodes = new Set(y.months.flatMap(m => m.condensed > 0.05 ? m.condensing : []));
    wetNodes.forEach(node => {
      if (y.months[y.worstMonth].condensed > 0 && y.condensed >= 100 && y.months[y.worstMonth].points[node].depth / total <= 0.25) nearOutsideThree.push({
        stack: `${a} ${firstId} + ${b} ${mid.id} + ${c} ${lastId}`, climate: 'London, 20 C / 55 % RH', worstMonth: names[y.worstMonth],
        interfaceDepthMm: y.months[y.worstMonth].points[node].depth, totalMm: total, wetNodesInWorstMonth: y.months[y.worstMonth].condensing.map(n => y.months[y.worstMonth].points[n].depth),
        year: +y.condensed.toFixed(1),
      });
    });
  }
}
out.nearOutsideThreeLayer = nearOutsideThree;
fs.mkdirSync('evidence/eval/contract-sprint-01-r2', { recursive: true });
fs.writeFileSync('evidence/eval/contract-sprint-01-r2/solver-check.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 1));
