import { CheckCircle2, XCircle } from 'lucide-react';
import type { Layer, YearResult } from '../lib/types';
import { mass, millimetres, THRESHOLD_SOURCE } from '../lib/report';
import { condensationScale, dryingScale, frsiScale, gaugePositions, tsiScale, type GaugeScale } from '../lib/gauge';

interface GaugeProps extends GaugeScale {
  caption: string;
  limitLabel: string;
  valueLabel: string;
}

function Gauge({ caption, limitLabel, valueLabel, ...scale }: GaugeProps) {
  const { tickFrac, valueFrac } = gaugePositions(scale);
  const pos = Math.min(94, Math.max(6, valueFrac * 100));
  const tick = Math.min(96, Math.max(4, tickFrac * 100));
  const anchor = pos >= 75 ? '-100%' : pos <= 25 ? '0%' : '-50%';
  const passEnd = <span className="gauge-end pass-end"><CheckCircle2 size={16} strokeWidth={1.75} /></span>;
  const failEnd = <span className="gauge-end fail-end"><XCircle size={16} strokeWidth={1.75} /></span>;
  return (
    <div className="gauge">
      <div className="gauge-rule" aria-hidden="true">
        {scale.passIsAbove ? failEnd : passEnd}
        <span className="gauge-tick" style={{ left: `${tick}%` }} />
        <span className="gauge-flag" style={{ left: `${pos}%`, transform: `translateX(${anchor})` }}>{valueLabel}</span>
        {scale.passIsAbove ? passEnd : failEnd}
      </div>
      <p className="gauge-caption"><span className="gauge-limit">Limit: {limitLabel}</span> · {caption}</p>
    </div>
  );
}

// Condensation gauge: one linear scale with its two endpoints printed on screen.
// The pill centre sits exactly at (total − lower) / (upper − lower) of the rule —
// no clamping, no anchor shifting, no autofit — and every value carries its word.
function CondensationGauge({ scale, caption }: { scale: GaugeScale; caption: string }) {
  const { tickFrac, valueFrac, pass } = gaugePositions(scale);
  return (
    <div className="gauge gauge-linear">
      <div className="gauge-rule" aria-hidden="true">
        <span className="gauge-end pass-end"><CheckCircle2 size={16} strokeWidth={1.75} /></span>
        <span className="gauge-tick" style={{ left: `${tickFrac * 100}%` }} />
        <span className="gauge-flag" style={{ left: `${valueFrac * 100}%` }}>
          {pass ? 'Pass' : 'Fail'} · {mass(scale.value)} g/m²
        </span>
        <span className="gauge-end fail-end"><XCircle size={16} strokeWidth={1.75} /></span>
      </div>
      <div className="gauge-ends" aria-hidden="true">
        <span className="data-value">{mass(scale.min)} g/m²</span>
        <span className="data-value">{scale.max} g/m²</span>
      </div>
      <p className="gauge-caption">
        <span className="gauge-limit">Limit: 0 g/m² formed (the tick at the left end)</span> · one linear scale from {mass(scale.min)} to {scale.max} g/m² · {caption}
      </p>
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
        {!condensationPass && dryingPass && (
          <p className="check-subtitle">Condenses in winter; check drying capacity below — a wall that dries out again within the year clears the annual screen.</p>
        )}
        <CondensationGauge
          scale={condensationScale(year.condensed)}
          caption={condensationPass
            ? 'no month forms water at any layer boundary'
            : `water forms in ${wet.map(m => m.name).join(', ')} — total ${mass(year.condensed)} g/m² formed (${millimetres(year.condensed)} mm)`}
        />
        <p className="check-clause">Checked with the monthly Glaser method of BS EN ISO 13788: water forms wherever the vapour pressure in the wall passes the saturation pressure at a layer boundary. Total sd of this wall: {totalSd.toFixed(2)} m of air.</p>
      </div>

      <div className="check-row" data-pass={dryingPass}>
        <div className="check-head">
          <h3>2 · Dries out within the year</h3>
          <PassFail pass={dryingPass} />
        </div>
        <Gauge
          caption={dryingPass
            ? 'everything that formed evaporates again before the cycle restarts'
            : `${mass(year.retained)} g/m² is still stored in the wall when the cycle restarts`}
          limitLabel={`can dry ≥ ${mass(year.condensed)} g/m² — everything that formed`}
          valueLabel={`can dry ${mass(year.dryingCapacity)} g/m²`}
          {...dryingScale(year.condensed, year.dryingCapacity)}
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
          {...frsiScale(year.frsi)}
        />
        <Gauge
          caption="inside surface temperature in the coldest month"
          limitLabel="Tsi ≥ 15 °C"
          valueLabel={`Tsi ${year.minTsi.toFixed(1)} °C`}
          {...tsiScale(year.minTsi)}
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
