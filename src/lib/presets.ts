import type { Material } from './types';
import type { DraftLayer, DraftWall } from './input';
import { materials } from '../data/materials';

let counter = 0;
export const newKey = (): string => `id-${++counter}`;

export function byId(id: string): Material {
  const found = materials.find(m => m.id === id);
  if (!found) throw new Error(`Unknown material: ${id}`);
  return found;
}

export const layer = (id: string, thickness: string): DraftLayer => ({ key: newKey(), material: byId(id), thickness });

export const exampleWall = (): DraftWall => ({
  id: newKey(),
  name: 'Example wall — brick, insulated inside',
  layers: [layer('brick', '275'), layer('wood-fibre', '50'), layer('plasterboard', '12.5')],
});

export function outsideInsulatedWall(source: DraftWall): DraftWall {
  let layers = source.layers.map(l => ({ ...l, key: newKey() }));
  const index = layers.findIndex(l => l.material.group === 'insulation');
  if (index > 0) layers = [layers.splice(index, 1)[0], ...layers];
  else if (index < 0) layers = [layer('wood-fibre', '50'), ...layers];
  return { id: newKey(), name: 'Same wall, insulation outside', layers };
}

export function baselineWall(source: DraftWall): DraftWall {
  const layers = source.layers
    .filter(l => l.material.group !== 'insulation')
    .map(l => ({ ...l, key: newKey() }));
  return { id: newKey(), name: 'Un-insulated baseline', layers };
}

export function cloneWall(source: DraftWall): DraftWall {
  return {
    id: newKey(),
    name: `${source.name} (copy)`,
    layers: source.layers.map(l => ({ ...l, key: newKey() })),
  };
}

// Concise closed-picker labels: generic family + brand, so the three default
// rows are never cut off at 1366 px. Full product names stay in the Sources panel.
const shortLabels: Record<string, string> = {
  brick: 'Solid brick — Wienerberger',
  pir: 'Rigid foam PIR — Ediltec',
  eps70: 'Rigid foam EPS — Jablite',
  xps: 'Rigid foam XPS — Jackodur',
  'wood-fibre': 'Wood-fibre board — STEICOinternal',
  'wood-fibre-rigid': 'Wood-fibre board, rigid — STEICO',
  'mineral-wool': 'Blown mineral wool — Knauf',
  cellulose: 'Blown cellulose — Warmcel',
  'hemp-jute': 'Hemp-jute mat — HempFlax',
  cork: 'Cork board — Amorim',
  'calcium-silicate': 'Calcium silicate board — redstone',
  'lime-plaster': 'Lime plaster — Baumit',
  'cement-lime-render': 'Cement-lime render — Baumit',
  plasterboard: 'Gypsum plasterboard — Rigips',
  'gypsum-fibre': 'Gypsum fibreboard — fermacell',
  osb: 'OSB sheathing — EGGER',
  aircrete: 'Aircrete block — Celcon',
};

export function pickerLabel(m: Material): string {
  return shortLabels[m.id] ?? m.name;
}

export function shortName(m: Material): string {
  return m.name.includes('—') ? m.name.split('—')[0].trim() : m.name;
}
