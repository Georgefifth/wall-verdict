import { RotateCcw } from 'lucide-react';
import type { ClimateDraft } from '../lib/climate';
import type { ClimateFieldKind } from '../lib/input';

interface Props {
  draft: ClimateDraft;
  monthNames: string[];
  baseName: string;
  errors: Record<string, string>;
  showReset: boolean;
  registerField: (key: string, el: HTMLInputElement | null) => void;
  onChange: (index: number, kind: ClimateFieldKind, value: string) => void;
  onCommit: (index: number, kind: ClimateFieldKind) => void;
  onReset: () => void;
}

export const climateFieldKey = (index: number, kind: ClimateFieldKind): string => `climate-${index}-${kind}`;

export function ClimateEditor({ draft, monthNames, baseName, errors, showReset, registerField, onChange, onCommit, onReset }: Props) {
  return (
    <div className="climate-editor" id="climate-editor" role="group" aria-label="Custom monthly weather editor">
      <p className="climate-editor-note">
        Your own outdoor weather, month by month. Values you change are labelled “custom climate” everywhere on this page and marked as user-entered in the copied report — they are never presented as published data.
      </p>
      <div className="climate-months">
        {draft.months.map((month, i) => {
          const tKey = climateFieldKey(i, 'temperature');
          const rKey = climateFieldKey(i, 'rh');
          const tErr = errors[tKey];
          const rErr = errors[rKey];
          return (
            <div key={monthNames[i]} className={`climate-month${draft.edited[i] ? ' edited' : ''}`}>
              <span className="climate-month-name">
                {monthNames[i].slice(0, 3)}
                {draft.edited[i] && <span className="climate-edited-tag">edited</span>}
              </span>
              <label className="climate-input">
                <span className="field-label">Outdoor °C</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={month.temperature}
                  className={tErr ? 'invalid' : undefined}
                  aria-label={`${monthNames[i]} outdoor temperature in degrees Celsius`}
                  aria-invalid={tErr ? true : undefined}
                  aria-describedby={tErr ? `err-${tKey}` : undefined}
                  ref={el => registerField(tKey, el)}
                  onChange={e => onChange(i, 'temperature', e.target.value)}
                  onBlur={() => onCommit(i, 'temperature')}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onCommit(i, 'temperature'); } }}
                />
              </label>
              <label className="climate-input">
                <span className="field-label">% RH</span>
                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={month.rh}
                  className={rErr ? 'invalid' : undefined}
                  aria-label={`${monthNames[i]} outdoor relative humidity in percent`}
                  aria-invalid={rErr ? true : undefined}
                  aria-describedby={rErr ? `err-${rKey}` : undefined}
                  ref={el => registerField(rKey, el)}
                  onChange={e => onChange(i, 'rh', e.target.value)}
                  onBlur={() => onCommit(i, 'rh')}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onCommit(i, 'rh'); } }}
                />
              </label>
              {(tErr || rErr) && <p className="field-error climate-field-error" id={`err-${tErr ? tKey : rKey}`} role="alert">{tErr ?? rErr}</p>}
            </div>
          );
        })}
      </div>
      {showReset && (
        <button type="button" className="pill-quiet climate-reset" onClick={onReset}>
          <RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" /> Back to {baseName}
        </button>
      )}
    </div>
  );
}
