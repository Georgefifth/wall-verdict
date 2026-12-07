import type { InputError } from '../lib/input';
import type { Climate, Conditions, Layer, YearResult } from '../lib/types';
import { LIMITATION } from '../lib/report';
import { actionLine, verdictSentence, verdictSubline } from '../lib/uiVerdict';
import { useElementWidth } from '../lib/useElementWidth';
import { MonthStrip } from './MonthStrip';
import { ProfileChart } from './ProfileChart';
import { ChecksList } from './ChecksList';
import { WorkedEquations } from './WorkedEquations';
import { AlertTriangle } from 'lucide-react';

interface Props {
  layers: Layer[] | null;
  year: YearResult | null;
  errors: InputError[];
  showErrors: boolean;
  mobile: boolean;
  chartMonth: number;
  compareLabel: string;
  room: Conditions;
  climate: Climate;
  climateIsCustom: boolean;
  climateOpen: boolean;
  onEditWeather: () => void;
  onCompare: () => void;
  onSelectMonth: (monthIndex: number) => void;
  onLoadExample: () => void;
}

export function VerdictPanel({ layers, year, errors, showErrors, mobile, chartMonth, compareLabel, room, climate, climateIsCustom, climateOpen, onEditWeather, onCompare, onSelectMonth, onLoadExample }: Props) {
  const [chartRef, chartWidth] = useElementWidth<HTMLDivElement>();
  const blocking = showErrors && errors.length > 0;

  return (
    <div className="verdict-panel">
      {blocking && (
        <div className="refusal" role="alert">
          <p className="refusal-head"><AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" /> That is outside what this method can answer.</p>
          <ul>
            {errors.map((e, i) => <li key={i}>{e.message}</li>)}
          </ul>
          <p className="refusal-next">Fix the highlighted field and press “Check this wall, month by month” again — everything else you typed is kept.</p>
          {errors.some(e => e.message.includes('at least two layers')) && (
            <button type="button" className="pill-outline" onClick={onLoadExample}>Load the example wall</button>
          )}
        </div>
      )}
      {!blocking && !year && (
        <p className="verdict-empty">Your answer will appear here, month by month.</p>
      )}
      {!blocking && year && layers && (
        <>
          <p className="verdict-sentence">{verdictSentence(layers, year)}</p>
          <p className="verdict-subline">{verdictSubline(year)}</p>
          <p className="verdict-weather">
            <span className="verdict-weather-text">
              Outside weather used: <strong>{climateIsCustom ? 'your custom monthly values' : climate.name}</strong>
              <span className="example-tag">{climateIsCustom ? 'custom climate' : 'example data'}</span>
            </span>
            <button type="button" className="pill-quiet" aria-expanded={climateOpen} onClick={onEditWeather}>Edit weather</button>
          </p>
          <p className="limitation"><strong>What this check can and cannot tell you:</strong> {LIMITATION}</p>
          <p className="verdict-action">{actionLine(layers, year)}</p>
          <MonthStrip year={year} mobileOrder={mobile} onSelect={onSelectMonth} />
          <WorkedEquations layers={layers} year={year} room={room} climate={climate} />
          <p className="chart-caption">Showing {year.months[chartMonth].name}{chartMonth === year.worstMonth && condensationProblem(year) ? ' (the worst month)' : ''}: temperature and vapour pressure through the wall, against what the air could hold. The hatched zone is where water forms.</p>
          <div ref={chartRef} className="chart-holder">
            {chartWidth > 0 && <ProfileChart layers={layers} month={year.months[chartMonth]} width={chartWidth} />}
          </div>
          <ChecksList layers={layers} year={year} />
          <div className="verdict-actions">
            <button type="button" className="pill-outline" onClick={onCompare}>{compareLabel}</button>
            <a className="text-button" href="#sources">Where these numbers come from</a>
          </div>
        </>
      )}
    </div>
  );
}

const condensationProblem = (year: YearResult): boolean =>
  year.months.some(m => m.condensed > 0.05) || year.retained >= 0.05 || !year.mouldPass;
