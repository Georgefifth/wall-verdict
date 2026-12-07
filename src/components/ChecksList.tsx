import { CheckCircle2, XCircle } from 'lucide-react';
import type { Layer, YearResult } from '../lib/types';
import { mass, millimetres, THRESHOLD_SOURCE } from '../lib/report';

interface GaugeProps {
  caption: string;
  limitLabel: string;
  valueLabel: string;
  pass: boolean;
  passIsAbove: boolean;
  valueFrac: number; // 0..1, schematic position of the achieved value along the rule
}

function Gauge({ caption, limitLabel, valueLabel, pass, passIsAbove, valueFrac }: GaugeProps) {
  const tickPos = passIsAbove ? 38 : 62;
  const frac = Math.min(0.97, Math.max(0.03, valueFrac));
  const valuePos = pass
    ? (passIsAbove ? tickPos - 18 + 12 * frac : tickPos + 18 - 12 * frac)
    : (passIsAbove ? tickPos - 26 * frac : tickPos + 26 * frac);
  return (
    <div className="gauge">
      <div className="gauge-rule" aria-hidden="true">
        <span className="gauge-end pass-end"><CheckCircle2 size={16} strokeWidth={1.75} /></span>
        <span className="gauge-tick" style={{ left: `${tickPos}%` }} />
        <span className="gauge-flag" style={{ left: `${Math.min(94, Math.max(6, valuePos))}%` }}>{valueLabel}</span>
        <span className="gauge-end fail-end"><XCircle size={16} strokeWidth={1.75} /></span>
      </div>
      <p className="gauge-caption"><span className="gauge-limit">Limit: {limitLabel}</span> · {caption}</p>
    </div>
  );
}

function PassFail({ pass }: { pass: boolean }) {
  return pass
    ? <span className="passfail pass"><CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" /> Pass</span>
    : <span className="passfail fail"><XCircle size={18} strokeWidth={1.75} aria-hidden="true" /> Fail</span>;
}

interface Props {
  layers: Layer[];
  year: YearResult;
}

export function ChecksList({ layers, year }: Props) {
  const wet = year.months.filter(m => m.condensed > 0.05);
  const condensationPass = wet.length === 0;
  const dryingPass = year.retained < 0.05;
  const sd = (l: Layer): number => l.mm / 1000 * l.material.mu;
  const totalSd = layers.reduce((s, l) => s + sd(l), 0);
  return (
    <div className="checks">
      <div className="check-row" data-pass={condensationPass}>
        <div className="check-head">
          <h3>1 · Condensation, month by month</h3>
          <PassFail pass={condensationPass} />
        </div>
        <Gauge
          caption={condensationPass
            ? 'no month forms water at any layer boundary'
            : `water forms in ${wet.map(m => m.name).join(', ')}`}
          limitLabel="0 g/m² formed over the year"
          valueLabel={`${mass(year.condensed)} g/m² formed (${millimetres(year.condensed)} mm)`}
          pass={condensationPass}
          passIsAbove={false}
          valueFrac={Math.min(1, year.condensed / 2000)}
        />
        <p className="check-clause">Checked with the monthly Glaser method of BS EN ISO 13788: water forms wherever the vapour pressure in the wall passes the saturation pressure at a layer boundary. Total sd of this wall: {totalSd.toFixed(2)} m of air.</p>
      </div>

      <div className="check-row" data-pass={dryingPass}>
        <div className="check-head">
          <h3>2 · Drying capacity over the year</h3>
          <PassFail pass={dryingPass} />
        </div>
        <Gauge
          caption={dryingPass
            ? 'everything that formed evaporates again before the cycle restarts'
            : 'water is still stored in the wall when the cycle restarts'}
          limitLabel="0 g/m² left at the end of the annual cycle"
          valueLabel={`${mass(year.retained)} g/m² left (can dry ${mass(year.dryingCapacity)} g/m²)`}
          pass={dryingPass}
          passIsAbove={false}
          valueFrac={Math.min(1, year.retained / Math.max(year.condensed, 100))}
        />
        <p className="check-clause">The annual cycle runs twelve months from the first dry month, per the monthly Glaser method; peak stored water this year: {mass(year.peak)} g/m².</p>
      </div>

      <div className="check-row" data-pass={year.mouldPass}>
        <div className="check-head">
          <h3>3 · Risk of black mould on the inside surface</h3>
          <PassFail pass={year.mouldPass} />
        </div>
        <Gauge
          caption="fRsi — how close the inside surface is to room temperature"
          limitLabel="fRsi ≥ 0.75"
          valueLabel={`fRsi ${year.frsi.toFixed(3)}`}
          pass={year.frsi >= 0.75}
          passIsAbove
          valueFrac={Math.min(1, year.frsi)}
        />
        <Gauge
          caption="inside surface temperature in the coldest month"
          limitLabel="Tsi ≥ 15 °C"
          valueLabel={`Tsi ${year.minTsi.toFixed(1)} °C`}
          pass={year.minTsi >= 15}
          passIsAbove
          valueFrac={Math.min(1, Math.max(0, (year.minTsi - 5) / 15))}
        />
        <p className="check-clause">
          Thresholds quoted from the UK government research summary “Research into resistance to moisture in buildings” (R1_M10, Open Government Licence): <a href={THRESHOLD_SOURCE} target="_blank" rel="noreferrer">assets.publishing.service.gov.uk R1_M10_Research_Summary.pdf</a>. Fixed guidance thresholds, not a humidity-dependent mould prediction.
        </p>
      </div>

      <div className="check-row uvalue">
        <div className="check-head">
          <h3>4 · Heat leaking through the wall (U-value)</h3>
        </div>
        <p className="uvalue-line">
          <span className="data-value">U = {year.u.toFixed(3)} W/m²K</span> — ISO 6946 series calculation, U = 1 / (Rsi + Σ(dᵢ/λᵢ) + Rse) with Rsi 0.13 and Rse 0.04 m²K/W. No pass or fail: this tool does not judge the U-value against a regulatory limit.
        </p>
      </div>
    </div>
  );
}
