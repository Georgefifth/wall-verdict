import type { Layer, MonthResult } from '../lib/types';

interface Props {
  layers: Layer[];
  month: MonthResult;
  width: number;
}

function niceStep(raw: number): number {
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 5, 10]) if (m * pow >= raw) return m * pow;
  return 10 * pow;
}

export function ProfileChart({ layers, month, width }: Props) {
  const mobile = width < 480;
  const height = mobile ? 300 : 330;
  const padL = 46;
  const padR = 58;
  const padT = 24;
  const padB = 54;
  const w = Math.max(width, 320);
  const plotW = Math.max(10, w - padL - padR);
  const plotH = height - padT - padB;
  const total = layers.reduce((s, l) => s + l.mm, 0) || 1;
  const pts = month.points;
  const xs = (d: number): number => padL + (d / total) * plotW;

  const tMin = Math.min(...pts.map(p => p.temperature)) - 1.5;
  const tMax = Math.max(...pts.map(p => p.temperature)) + 1.5;
  const yt = (t: number): number => padT + plotH - ((t - tMin) / (tMax - tMin)) * plotH;
  const pMax = Math.max(...pts.map(p => Math.max(p.saturation, p.vapour, p.unconstrained))) * 1.08;
  const yp = (p: number): number => padT + plotH - (p / pMax) * plotH;

  const tStep = niceStep((tMax - tMin) / 4);
  const tTicks: number[] = [];
  for (let t = Math.ceil(tMin / tStep) * tStep; t <= tMax; t += tStep) tTicks.push(t);
  const pStep = niceStep(pMax / 4);
  const pTicks: number[] = [];
  for (let p = 0; p <= pMax; p += pStep) pTicks.push(p);

  const tempLine = pts.map(p => `${xs(p.depth).toFixed(2)},${yt(p.temperature).toFixed(2)}`).join(' ');
  const satLine = pts.map(p => `${xs(p.depth).toFixed(2)},${yp(p.saturation).toFixed(2)}`).join(' ');
  const vapLine = pts.map(p => `${xs(p.depth).toFixed(2)},${yp(p.vapour).toFixed(2)}`).join(' ');

  // Hatched zone where the unconstrained vapour pressure would exceed saturation.
  const zones: string[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const f0 = pts[i].unconstrained - pts[i].saturation;
    const f1 = pts[i + 1].unconstrained - pts[i + 1].saturation;
    if (f0 <= 0 && f1 <= 0) continue;
    const lerp = (a: number, b: number): number => (b - a === 0 ? 0 : -a / (b - a));
    const d0 = pts[i].depth;
    const d1 = pts[i + 1].depth;
    let dStart = d0;
    let dEnd = d1;
    if (f0 <= 0) dStart = d0 + (d1 - d0) * lerp(f0, f1);
    if (f1 <= 0) dEnd = d0 + (d1 - d0) * lerp(f0, f1);
    const upper: string[] = [];
    const lower: string[] = [];
    const at = (d: number, key: 'unconstrained' | 'saturation'): number => {
      const a = pts[i];
      const b = pts[i + 1];
      const t = (d - d0) / (d1 - d0 || 1);
      return a[key] + (b[key] - a[key]) * t;
    };
    upper.push(`${xs(dStart).toFixed(2)},${yp(at(dStart, 'unconstrained')).toFixed(2)}`);
    lower.push(`${xs(dStart).toFixed(2)},${yp(at(dStart, 'saturation')).toFixed(2)}`);
    upper.push(`${xs(dEnd).toFixed(2)},${yp(at(dEnd, 'unconstrained')).toFixed(2)}`);
    lower.push(`${xs(dEnd).toFixed(2)},${yp(at(dEnd, 'saturation')).toFixed(2)}`);
    zones.push([...upper, ...lower.reverse()].join(' '));
  }

  const depths: number[] = [0];
  for (let i = 0; i < layers.length; i++) depths.push(depths[i] + layers[i].mm);

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={`Temperature and vapour pressure profile through the wall for ${month.name}. Temperature falls from ${pts[pts.length - 1].temperature.toFixed(1)} degrees at the room face to ${pts[0].temperature.toFixed(1)} degrees outside. ${month.condensing.length ? `The vapour pressure crosses saturation at ${month.condensing.map(i => `${depths[i]} millimetres`).join(' and ')}: the wall condenses there.` : 'The vapour pressure stays below saturation everywhere: nothing condenses.'}`}>
      <defs>
        <pattern id="chart-wet" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--state-fail-soft)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--state-fail)" strokeWidth="1.75" />
        </pattern>
      </defs>

      {tTicks.map(t => (
        <g key={`t${t}`}>
          <line x1={padL} y1={yt(t)} x2={padL + plotW} y2={yt(t)} stroke="var(--chart-grid)" strokeWidth="1" />
          <text x={padL - 8} y={yt(t) + 4} textAnchor="end" className="chart-tick">{Math.round(t)}°C</text>
        </g>
      ))}
      {pTicks.map(p => (
        <text key={`p${p}`} x={padL + plotW + 8} y={yp(p) + 4} className="chart-tick">{Math.round(p)}</text>
      ))}
      <text x={padL + plotW + 8} y={padT - 10} className="chart-tick">Pa</text>

      {pts.slice(1, -1).map((p, i) => (
        <line key={`b${i}`} x1={xs(p.depth)} y1={padT} x2={xs(p.depth)} y2={padT + plotH} stroke="var(--chart-grid)" strokeWidth="1" />
      ))}

      {zones.map((z, i) => <polygon key={`z${i}`} points={z} fill="url(#chart-wet)" />)}

      <polyline points={satLine} fill="none" stroke="var(--chart-saturation)" strokeWidth="2" strokeDasharray="7 5" />
      <polyline points={tempLine} fill="none" stroke="var(--chart-temp)" strokeWidth="2.5" />
      <polyline points={vapLine} fill="none" stroke="var(--chart-vapour)" strokeWidth="2.5" />

      {month.condensing.map(i => (
        <g key={`w${i}`}>
          <line x1={xs(pts[i].depth)} y1={padT} x2={xs(pts[i].depth)} y2={padT + plotH} stroke="var(--state-fail)" strokeWidth="1.5" />
          <path d={`M ${xs(pts[i].depth)} ${yp(pts[i].saturation) + 2} l -7 14 h 14 z`} fill="var(--state-fail)" />
        </g>
      ))}

      {pts.map((p, i) => (
        <circle key={`n${i}`} cx={xs(p.depth)} cy={yp(p.vapour)} r="2.5" fill="var(--chart-vapour)" />
      ))}

      <text x={xs(pts[pts.length - 1].depth) - 6} y={yt(pts[pts.length - 1].temperature) - 8} textAnchor="end" className="chart-label" fill="var(--chart-temp)">Temperature</text>
      <text x={padL + 6} y={yp(pts[0].vapour) - 8} className="chart-label" fill="var(--chart-vapour)">Water the air is holding</text>
      <text x={padL + 6} y={yp(pts[0].saturation) + 16} className="chart-label" fill="var(--chart-saturation)">Water the air could hold</text>

      <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="var(--border-strong)" strokeWidth="1" />
      {pts.map((p, i) => (
        <text key={`d${i}`} x={Math.min(Math.max(xs(p.depth), padL + 12), padL + plotW - 16)} y={padT + plotH + 18} textAnchor="middle" className="chart-tick">{Math.round(depths[i])}</text>
      ))}
      <text x={padL + plotW / 2} y={height - 8} textAnchor="middle" className="chart-axis-title">Depth through the wall, outside to room (mm)</text>
    </svg>
  );
}
