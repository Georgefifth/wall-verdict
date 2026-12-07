import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { DraftLayer, DraftWall, InputError } from '../lib/input';
import type { Material } from '../lib/types';
import { materials } from '../data/materials';
import { byId, layer as makeLayer, pickerLabel } from '../lib/presets';

const GROUPS: { label: string; groups: Material['group'][] }[] = [
  { label: 'Masonry', groups: ['brick', 'block'] },
  { label: 'Insulation', groups: ['insulation'] },
  { label: 'Boards', groups: ['board'] },
  { label: 'Plaster and render', groups: ['render'] },
];

interface Props {
  wall: DraftWall;
  errors: InputError[];
  showErrors: boolean;
  registerField: (key: string, el: HTMLElement | null) => void;
  onLayers: (layers: DraftLayer[]) => void;
  onLoadExample: () => void;
}

export function LayerTable({ wall, errors, showErrors, registerField, onLayers, onLoadExample }: Props) {
  const errorFor = (field: string): InputError | undefined =>
    showErrors ? errors.find(e => e.field === field) : undefined;
  const wallError = showErrors ? errors.find(e => e.field === `${wall.id}:layers`) : undefined;

  const update = (index: number, patch: Partial<DraftLayer>): void => {
    onLayers(wall.layers.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  };
  const move = (index: number, dir: -1 | 1): void => {
    const target = index + dir;
    if (target < 0 || target >= wall.layers.length) return;
    const layers = [...wall.layers];
    [layers[index], layers[target]] = [layers[target], layers[index]];
    onLayers(layers);
  };

  return (
    <div className="layer-table">
      {wallError && (
        <p className="field-error wall-error" role="alert">{wallError.message}</p>
      )}
      {wall.layers.length === 1 && (
        <p className="table-note">A wall needs at least two layers to compare outside with inside. Add a layer, or <button type="button" className="text-button" onClick={onLoadExample}>load the example wall</button>.</p>
      )}
      <div className="layer-head" aria-hidden="true">
        <span>Material</span>
        <span>Thickness (mm)</span>
        <span className="col-data">How fast heat passes (λ, W/m·K)</span>
        <span className="col-data">How much it blocks moisture (μ)</span>
        <span className="col-source">Where this number came from</span>
        <span />
      </div>
      <ul className="layer-rows">
        {wall.layers.map((l, i) => {
          const err = errorFor(l.key);
          const errId = `err-${l.key}`;
          return (
            <li key={l.key} className="layer-row">
              <div className="layer-main">
                <select
                  className="layer-select"
                  value={l.material.id}
                  aria-label={`Material for layer ${i + 1}, outside to inside`}
                  onChange={e => update(i, { material: byId(e.target.value) })}
                >
                  {GROUPS.map(group => (
                    <optgroup key={group.label} label={group.label}>
                      {materials.filter(m => group.groups.includes(m.group)).map(m => (
                        <option key={m.id} value={m.id}>{pickerLabel(m)}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span className="layer-mm">
                  <input
                    className="layer-thickness"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={l.thickness}
                    aria-label={`Thickness in millimetres for layer ${i + 1}, ${pickerLabel(l.material)}`}
                    aria-invalid={err ? true : undefined}
                    aria-describedby={err ? errId : undefined}
                    ref={el => registerField(l.key, el)}
                    onChange={e => update(i, { thickness: e.target.value })}
                  />
                  <span className="unit">mm</span>
                </span>
                <span className="layer-controls">
                  <button type="button" className="icon-button" aria-label={`Move layer ${i + 1} towards the outside`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} strokeWidth={1.75} /></button>
                  <button type="button" className="icon-button" aria-label={`Move layer ${i + 1} towards the room`} disabled={i === wall.layers.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} strokeWidth={1.75} /></button>
                  <button type="button" className="icon-button danger" aria-label={`Remove layer ${i + 1}, ${l.material.name}`} onClick={() => onLayers(wall.layers.filter((_, j) => j !== i))}><Trash2 size={18} strokeWidth={1.75} /></button>
                </span>
              </div>
              <div className="layer-data">
                <span className="col-data data-value">λ {l.material.lambda}</span>
                <span className="col-data data-value">μ {l.material.mu}</span>
                <span className="col-source source-cell">
                  <a href={l.material.source} target="_blank" rel="noreferrer">{l.material.sourceLabel}</a>
                </span>
              </div>
              {err && <p className="field-error" id={errId} role="alert">{err.message}</p>}
            </li>
          );
        })}
      </ul>
      <details className="numbers-disclosure">
        <summary>Where these numbers come from</summary>
        <ul className="numbers-list">
          {wall.layers.map((l, i) => (
            <li key={l.key}>
              <strong>Layer {i + 1}: {l.material.name}</strong>
              <span className="data-value">λ {l.material.lambda} W/m·K · μ {l.material.mu} · sd {(Number(l.thickness || 0) / 1000 * l.material.mu).toFixed(2)} m of air</span>
              <a href={l.material.source} target="_blank" rel="noreferrer">{l.material.sourceLabel}</a>
              <span className="source-url">{l.material.source}</span>
              <span className="licence-note">{l.material.licenceNote}</span>
              {l.material.note && <span className="material-note">{l.material.note}</span>}
            </li>
          ))}
        </ul>
      </details>
      <div className="table-actions">
        <button
          type="button"
          className="pill-outline"
          onClick={() => onLayers([...wall.layers, makeLayer('cement-lime-render', '10')])}
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" /> Add a layer
        </button>
        <button type="button" className="text-button" onClick={onLoadExample}>
          <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" /> Load the example wall
        </button>
      </div>
    </div>
  );
}
