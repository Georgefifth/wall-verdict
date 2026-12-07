import { Check, Droplets, Wind } from 'lucide-react';
import type { YearResult } from '../lib/types';
import { mass } from '../lib/report';

interface Props {
  year: YearResult;
  compact?: boolean;
  mobileOrder?: boolean;
  onSelect: (monthIndex: number) => void;
}

type CellState = 'wet' | 'drying' | 'dry';

const stateOf = (condensed: number, evaporated: number): CellState =>
  condensed > 0.05 ? 'wet' : evaporated > 0.05 ? 'drying' : 'dry';

const WORD: Record<CellState, string> = { wet: 'Wet', drying: 'Drying', dry: 'Dry' };
const ICON: Record<CellState, typeof Droplets> = { wet: Droplets, drying: Wind, dry: Check };

export function MonthStrip({ year, compact = false, mobileOrder = false, onSelect }: Props) {
  const indices = [...Array(12).keys()];
  if (mobileOrder) {
    const wet = indices.filter(i => stateOf(year.months[i].condensed, year.months[i].evaporated) === 'wet');
    indices.sort((a, b) => (wet.includes(a) ? 0 : 1) - (wet.includes(b) ? 0 : 1) || a - b);
  }
  return (
    <div className={`month-strip${compact ? ' compact' : ''}`} role="group" aria-label="Twelve month results">
      {indices.map(i => {
        const m = year.months[i];
        const state = stateOf(m.condensed, m.evaporated);
        const Icon = ICON[state];
        const qty = state === 'wet' ? `+${mass(m.condensed)}` : state === 'drying' ? `−${mass(m.evaporated)}` : '0';
        const worst = i === year.worstMonth && state === 'wet';
        return (
          <button
            key={m.name}
            type="button"
            className={`month-cell ${state}${worst ? ' worst' : ''}`}
            onClick={() => onSelect(i)}
            aria-label={`${m.name}: ${WORD[state].toLowerCase()}, ${qty} grams of water per square metre${worst ? ', worst month' : ''}. Open the numbers for ${m.name}.`}
          >
            <span className="m-name">{m.name.slice(0, 3)}{worst && <span className="m-worst">Worst</span>}</span>
            <span className="m-signal"><Icon size={compact ? 13 : 16} strokeWidth={1.75} aria-hidden="true" /><span className="m-word">{WORD[state]}</span></span>
            <span className="m-qty">{qty} g/m²</span>
          </button>
        );
      })}
    </div>
  );
}
