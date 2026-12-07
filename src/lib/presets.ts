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
  name: 'Example wall — 275 mm solid brick, insulated inside',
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

const pickerNames: Record<string, string> = {
  brick: 'Solid brick',
  pir: 'Rigid foam insulation board (PIR)',
  eps70: 'Rigid foam insulation board (EPS)',
  xps: 'Rigid foam insulation board (XPS)',
  'wood-fibre': 'Wood-fibre insulation board, for internal walls',
  'wood-fibre-rigid': 'Wood-fibre insulation board, rigid',
  'mineral-wool': 'Blown mineral wool, cavity fill',
  cellulose: 'Blown cellulose insulation',
  'hemp-jute': 'Hemp and jute insulation mat',
  cork: 'Expanded cork insulation board',
  'calcium-silicate': 'Calcium silicate insulation board',
  'lime-plaster': 'Lime plaster',
  'cement-lime-render': 'Cement-lime render, exterior topcoat',
  plasterboard: 'Gypsum plasterboard',
  'gypsum-fibre': 'Gypsum fibreboard',
  osb: 'OSB sheathing board',
  aircrete: 'Aircrete block',
};

export function pickerLabel(m: Material): string {
  const generic = pickerNames[m.id] ?? m.name;
  const product = m.name.includes('—') ? m.name.split('—').slice(1).join('—').trim() : m.name;
  return `${generic} — ${product}`;
}

export function shortName(m: Material): string {
  return m.name.includes('—') ? m.name.split('—')[0].trim() : m.name;
}
