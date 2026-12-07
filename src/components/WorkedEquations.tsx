import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import type { Climate, Conditions, Layer, YearResult } from '../lib/types';
import { workedEquations } from '../lib/equations';

interface Props {
  layers: Layer[];
  year: YearResult;
  room: Conditions;
  climate: Climate;
}

export function WorkedEquations({ layers, year, room, climate }: Props) {
  const [open, setOpen] = useState(false);
  const eq = useMemo(() => workedEquations(layers, year, room, climate), [layers, year, room, climate]);
  return (
    <div className="worked">
      <button
        type="button"
        className="eq-toggle"
        aria-expanded={open}
        aria-controls="worked-equations-panel"
        onClick={() => setOpen(o => !o)}
      >
        <Calculator size={16} strokeWidth={1.75} aria-hidden="true" />
        {open ? 'Hide worked equations' : 'Show worked equations'}
      </button>
      {open && (
        <div className="worked-panel" id="worked-equations-panel">
          <p className="worked-intro">Every number on this sheet, with the formula behind it and this build-up's own values substituted. Symbols: R = resistance to heat flow, λ = how fast heat passes, U = heat leaking through the wall, fRsi = cold-surface factor, Tsi = inside surface temperature, sd = moisture blocked by this layer (m of air), μ = how much the material blocks moisture.</p>
          <ul className="worked-lines">
            <li>{eq.filmLine}</li>
            {eq.rLines.map(line => <li key={line}>{line}</li>)}
            <li>{eq.rTotalLine}</li>
            <li>{eq.uLine}</li>
            <li>{eq.frsiLine}</li>
            <li>{eq.tsiLine}</li>
            {eq.monthNote && <li className="worked-note">{eq.monthNote}</li>}
            <li>{eq.sdHeader}</li>
            {eq.sdLines.map(line => <li key={line}>{line}</li>)}
            <li>{eq.sdTotalLine}</li>
          </ul>
        </div>
      )}
    </div>
  );
}
