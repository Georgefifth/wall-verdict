import type { DraftWall } from '../lib/input';
import type { Layer, YearResult } from '../lib/types';
import { mass } from '../lib/report';
import { verdictSentence } from '../lib/uiVerdict';
import { MonthStrip } from './MonthStrip';
import { PencilLine, Trash2 } from 'lucide-react';

interface Props {
  walls: DraftWall[];
  layersList: Layer[][];
  years: YearResult[];
  editIndex: number;
  compareIndex: number;
  mobile: boolean;
  climateName: string;
  climateTag: string;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
  onSelectMonth: (wallIndex: number, monthIndex: number) => void;
  onSelectCompare: (index: number) => void;
}

export function ComparisonBand({ walls, layersList, years, editIndex, compareIndex, mobile, climateName, climateTag, onEdit, onRemove, onSelectMonth, onSelectCompare }: Props) {
  return (
    <div className="comparison">
      <div className="segmented" role="group" aria-label="Choose which build-up to show">
        {walls.map((w, i) => (
          <button
            key={w.id}
            type="button"
            className={`segment${i === compareIndex ? ' active' : ''}`}
            aria-pressed={i === compareIndex}
            onClick={() => onSelectCompare(i)}
          >
            {`Build-up ${i + 1}`}
          </button>
        ))}
      </div>
      <p className="comparison-weather">
        Outside weather for every column: {climateName} <span className="example-tag">{climateTag}</span>
      </p>
      <div className="comparison-columns">
        {walls.map((w, i) => (
          <div
            key={w.id}
            className={`comparison-column${i === editIndex ? ' editing' : ''}${mobile && i !== compareIndex ? ' hidden-mobile' : ''}`}
            aria-label={w.name}
          >
            <h3>{w.name}{i === editIndex && <span className="editing-tag">editing above</span>}</h3>
            <p className="comparison-sentence">{verdictSentence(layersList[i], years[i])}</p>
            <MonthStrip year={years[i]} compact mobileOrder={mobile} onSelect={m => onSelectMonth(i, m)} />
            <dl className="comparison-figures">
              <div><dt>Water trapped g/m²</dt><dd className="data-value">{mass(years[i].condensed)}</dd></div>
              <div><dt>Left at cycle end g/m²</dt><dd className="data-value">{mass(years[i].retained)}</dd></div>
              <div><dt>U W/m²K</dt><dd className="data-value">{years[i].u.toFixed(3)}</dd></div>
              <div><dt>Risk of black mould</dt><dd className={years[i].mouldPass ? 'state-pass' : 'state-fail'}>{years[i].mouldPass ? 'Clears limits' : 'Fails limits'}</dd></div>
            </dl>
            <div className="comparison-actions">
              <button type="button" className="text-button" onClick={() => onEdit(i)}><PencilLine size={15} strokeWidth={1.75} aria-hidden="true" /> Edit this build-up</button>
              {walls.length > 1 && (
                <button type="button" className="text-button danger" onClick={() => onRemove(i)}><Trash2 size={15} strokeWidth={1.75} aria-hidden="true" /> Remove</button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="comparison-table-mobile">
        <h3>All build-ups side by side</h3>
        <table>
          <thead>
            <tr><th scope="col">Build-up</th><th scope="col">Trapped g/m²</th><th scope="col">Left g/m²</th><th scope="col">U W/m²K</th><th scope="col">Mould</th></tr>
          </thead>
          <tbody>
            {walls.map((w, i) => (
              <tr key={w.id}>
                <th scope="row">{w.name}</th>
                <td className="data-value">{mass(years[i].condensed)}</td>
                <td className="data-value">{mass(years[i].retained)}</td>
                <td className="data-value">{years[i].u.toFixed(3)}</td>
                <td className={years[i].mouldPass ? 'state-pass' : 'state-fail'}>{years[i].mouldPass ? 'Clears' : 'Fails'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
