import type { Material } from '../lib/types';

export interface SectionRow { material: Material; mm: number; label: string }

interface Props {
  rows: SectionRow[];
  wetInterface: number | null;
  wetText: string | null;
  width: number;
}

const groupFill: Record<Material['group'], string> = {
  brick: 'var(--layer-brick)',
  block: 'var(--layer-block)',
  insulation: 'var(--layer-insulation)',
  board: 'var(--layer-board)',
  render: 'var(--layer-render)',
};

// The wet label lives on its own row between the end labels (y ≤ 17) and the
// wall (y ≥ 50), on an opaque plate, so it can never overlap "Outside"/"Room"
// or leave the drawing, wherever the wet interface falls.
const WET_FONT = '700 13px "Public Sans", "Helvetica Neue", Arial, sans-serif';
const END_LABEL_Y = 14;
const PLATE_Y = 21;
const PLATE_H = 20;
const PLATE_TEXT_Y = 35;
const CONNECTOR_Y = 31;
const LEADER_BOTTOM = 43;

let measureCtx: CanvasRenderingContext2D | null | undefined;
function measureTextWidth(text: string, font: string): number {
  if (measureCtx === undefined) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * 7.5;
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

export function SectionDrawing({ rows, wetInterface, wetText, width }: Props) {
  const height = 236;
  const wallTop = 50;
  const wallH = 112;
  const padL = 16;
  const padR = 16;
  const plotW = Math.max(10, width - padL - padR);
  const total = rows.reduce((s, r) => s + (Number.isFinite(r.mm) ? r.mm : 0), 0);

  if (!rows.length || total <= 0) {
    return (
      <div className="section-empty" style={{ minHeight: height }}>
        <svg width="100%" height="120" aria-hidden="true">
          <rect x="8" y="8" width="95%" height="104" fill="none" stroke="var(--border-strong)" strokeDasharray="6 5" rx="6" />
        </svg>
        <p>Add your first layer (start with the outside brick or block)</p>
      </div>
    );
  }

  const x = (mm: number): number => padL + (mm / total) * plotW;
  let cursor = 0;
  const bands = rows.map(row => {
    const x0 = x(cursor);
    cursor += row.mm;
    const x1 = x(cursor);
    return { row, x0, w: Math.max(1, x1 - x0), mid: (x0 + x1) / 2 };
  });

  const wetX = wetInterface !== null && wetInterface > 0 && wetInterface < rows.length
    ? x(rows.slice(0, wetInterface).reduce((s, r) => s + r.mm, 0))
    : null;
  const wetLabel = wetText ? wetText.split(',')[0] : '';
  const plateW = wetLabel ? measureTextWidth(wetLabel, WET_FONT) + 16 : 0;
  const plateHalf = plateW / 2;
  const plateCenter = wetX !== null
    ? Math.min(Math.max(wetX, padL + plateHalf), Math.max(padL + plateHalf, width - padR - plateHalf))
    : 0;
  const plateX = plateCenter - plateHalf;

  return (
    <svg width={width || '100%'} height={height} viewBox={`0 0 ${Math.max(width, 10)} ${height}`} role="img" aria-label={`Section drawing of the wall, outside face on the left, room on the right. Layers outside to inside: ${rows.map(r => `${r.label} millimetres of ${r.material.name}`).join(', ')}.${wetText ? ` ${wetText}` : ''}`}>
      <defs>
        <pattern id="sec-brick" width="26" height="13" patternUnits="userSpaceOnUse">
          <rect width="26" height="13" fill={groupFill.brick} />
          <path d="M0 6.5 H26 M13 0 V6.5 M0 6.5 H26 M6.5 6.5 V13 M19.5 6.5 V13" stroke="var(--text-primary)" strokeOpacity="0.22" strokeWidth="1" fill="none" />
        </pattern>
        <pattern id="sec-block" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill={groupFill.block} />
          <circle cx="2.5" cy="2.5" r="0.8" fill="var(--text-primary)" fillOpacity="0.22" />
          <circle cx="7.5" cy="7.5" r="0.8" fill="var(--text-primary)" fillOpacity="0.22" />
        </pattern>
        <pattern id="sec-wet" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="var(--state-fail-soft)" />
          <line x1="0" y1="0" x2="0" y2="7" stroke="var(--state-fail)" strokeWidth="2" />
        </pattern>
      </defs>

      <text x={padL} y={END_LABEL_Y} className="sec-end-label">Outside</text>
      <text x={width - padR} y={END_LABEL_Y} textAnchor="end" className="sec-end-label">Room</text>

      {bands.map((band, i) => {
        const fill = band.row.material.group === 'brick' ? 'url(#sec-brick)'
          : band.row.material.group === 'block' ? 'url(#sec-block)'
          : groupFill[band.row.material.group];
        return (
          <g key={i}>
            <rect x={band.x0} y={wallTop} width={band.w} height={wallH} fill={fill} />
            {band.row.material.group === 'board' && band.w >= 7 && (
              <>
                <line x1={band.x0 + 2.5} y1={wallTop} x2={band.x0 + 2.5} y2={wallTop + wallH} stroke="var(--text-primary)" strokeOpacity="0.3" strokeWidth="1" />
                <line x1={band.x0 + band.w - 2.5} y1={wallTop} x2={band.x0 + band.w - 2.5} y2={wallTop + wallH} stroke="var(--text-primary)" strokeOpacity="0.3" strokeWidth="1" />
              </>
            )}
            <rect x={band.x0} y={wallTop} width={band.w} height={wallH} fill="none" stroke="var(--text-primary)" strokeOpacity="0.35" strokeWidth="1" />
          </g>
        );
      })}

      {(() => {
        const dimY = wallTop + wallH + 10;
        const tierY = [wallTop + wallH + 30, wallTop + wallH + 46, wallTop + wallH + 62];
        const tierEnd = [-Infinity, -Infinity, -Infinity];
        return bands.map((band, i) => {
          const text = `${band.row.label} mm`;
          const half = (text.length * 7.2 + 8) / 2;
          // Clamp the label inside the drawing so thin edge bands (12.5 mm, 0 mm)
          // can never be pushed onto each other, then keep a 6 px gap per tier.
          const lo = padL + half + 2;
          const hi = Math.max(lo, width - padR - half - 2);
          const center = Math.min(Math.max(band.mid, lo), hi);
          let tier = 0;
          while (tier < tierEnd.length - 1 && center - half < tierEnd[tier] + 6) tier++;
          tierEnd[tier] = Math.max(tierEnd[tier], center + half);
          const y = tierY[tier];
          return (
            <g key={`dim-${i}`} className="sec-dim">
              <line x1={band.x0 + 1} y1={dimY} x2={band.x0 + band.w - 1} y2={dimY} stroke="var(--text-muted)" strokeWidth="1" />
              <line x1={band.x0 + 1} y1={dimY - 4} x2={band.x0 + 1} y2={dimY + 4} stroke="var(--text-muted)" strokeWidth="1" />
              <line x1={band.x0 + band.w - 1} y1={dimY - 4} x2={band.x0 + band.w - 1} y2={dimY + 4} stroke="var(--text-muted)" strokeWidth="1" />
              {tier > 0 && <line x1={center} y1={dimY + 4} x2={center} y2={y - 10} stroke="var(--text-muted)" strokeWidth="1" />}
              <text x={center} y={y} textAnchor="middle" className="sec-dim-label">{text}</text>
            </g>
          );
        });
      })()}

      {wetX !== null && (
        <g>
          <rect x={wetX - 5} y={wallTop} width="10" height={wallH} fill="url(#sec-wet)" stroke="var(--state-fail)" strokeWidth="1" />
          {wetX < plateX && <line x1={wetX} y1={CONNECTOR_Y} x2={plateX} y2={CONNECTOR_Y} stroke="var(--state-fail)" strokeWidth="1.5" />}
          {wetX > plateX + plateW && <line x1={plateX + plateW} y1={CONNECTOR_Y} x2={wetX} y2={CONNECTOR_Y} stroke="var(--state-fail)" strokeWidth="1.5" />}
          <line x1={wetX} y1={CONNECTOR_Y} x2={wetX} y2={LEADER_BOTTOM} stroke="var(--state-fail)" strokeWidth="1.5" />
          <path d={`M ${wetX} ${wallTop} l -5.5 -7 h 11 z`} fill="var(--state-fail)" />
          <rect x={plateX} y={PLATE_Y} width={plateW} height={PLATE_H} rx="6" fill="var(--state-fail-soft)" stroke="var(--state-fail)" strokeWidth="1" />
          <text x={plateCenter} y={PLATE_TEXT_Y} textAnchor="middle" className="sec-wet-label">
            {wetLabel}
          </text>
        </g>
      )}
    </svg>
  );
}
