import type { Conditions, Layer, Material } from './types';

export interface DraftLayer { key: string; material: Material; thickness: string }
export interface DraftWall { id: string; name: string; layers: DraftLayer[] }
export interface InputError { field: string; message: string }

export function validateInput(layers: DraftLayer[], temperature: string, humidity: string): InputError[] {
  const errors: InputError[] = [];
  if (layers.length < 2) errors.push({ field: 'layers', message: 'A wall needs at least two layers. Add a layer, or load the example wall.' });
  for (const layer of layers) {
    const mm = Number(layer.thickness);
    if (!Number.isFinite(mm)) errors.push({ field: layer.key, message: 'Thickness is in millimetres, for example 50.' });
    else if (!layer.thickness.trim() || mm < 1 || mm > 400) errors.push({ field: layer.key, message: 'Enter a thickness between 1 mm and 400 mm; keep the total under 1000 mm.' });
  }
  if (layers.reduce((sum, l) => sum + Number(l.thickness), 0) >= 1000) errors.push({ field: 'layers', message: 'That is thicker than any real wall we checked against — keep the total under 1000 mm.' });
  const t = Number(temperature), rh = Number(humidity);
  if (!temperature.trim() || !Number.isFinite(t) || t < 5 || t > 35) errors.push({ field: 'temperature', message: 'Enter a room temperature between 5 °C and 35 °C.' });
  if (rh > 90) errors.push({ field: 'humidity', message: 'That humidity is above where this screening tool is valid (up to 90 %). A wall in a wet room needs a specialist assessment.' });
  else if (!humidity.trim() || !Number.isFinite(rh) || rh < 1) errors.push({ field: 'humidity', message: 'Enter room moisture between 1 % and 90 % relative humidity.' });
  return errors;
}

export function toLayers(layers: DraftLayer[]): Layer[] {
  return layers.map(layer => ({ material: layer.material, mm: Number(layer.thickness) }));
}

export function toRoom(temperature: string, humidity: string): Conditions {
  return { temperature: Number(temperature), rh: Number(humidity) };
}
