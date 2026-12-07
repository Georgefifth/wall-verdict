import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Conditions, Layer, MonthResult } from '../lib/types';
import { boundaryName, mass } from '../lib/report';

interface Props {
  open: boolean;
  wallName: string;
  layers: Layer[];
  month: MonthResult | null;
  outside: Conditions | null;
  room: Conditions;
  onClose: () => void;
}

export function MonthDetail({ open, wallName, layers, month, outside, room, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const condensing = month?.condensing ?? [];
  const sentence = !month
    ? ''
    : condensing.length
      ? `This is where water appears, and how much: ${mass(month.condensed)} g/m² formed in ${month.name}${month.evaporated > 0.05 ? `, and ${mass(month.evaporated)} g/m² evaporated again` : ''}.`
      : `Nothing condenses this month. The closest the wall came was ${Math.round(month.margin)} Pa below saturation.`;

  return (
    <dialog
      ref={ref}
      className="month-dialog"
      aria-labelledby="month-detail-title"
      onClose={onClose}
    >
      {month && (
        <div className="month-dialog-inner">
          <div className="month-dialog-head">
            <h1 id="month-detail-title">{month.name} — {wallName}</h1>
            <form method="dialog">
              <button type="submit" className="icon-button" aria-label="Close month detail" value="close"><X size={20} strokeWidth={1.75} /></button>
            </form>
          </div>
          <p className="month-sentence">{sentence}</p>
          <p className="month-conditions data-value">
            Outside: {outside?.temperature.toFixed(1)} °C, {outside ? Math.round(outside.rh) : '–'} % RH · Room: {room.temperature} °C, {room.rh} % RH
          </p>
          <div className="month-table-scroll">
            <table className="month-table">
              <thead>
                <tr>
                  <th scope="col">Position in the wall</th>
                  <th scope="col">Temperature (°C)</th>
                  <th scope="col">What the air could hold (Pa)</th>
                  <th scope="col">What it is holding (Pa)</th>
                  <th scope="col">Water stored (g/m²)</th>
                </tr>
              </thead>
              <tbody>
                {month.points.map((p, i) => (
                  <tr key={i} className={condensing.includes(i) ? 'row-wet' : undefined}>
                    <th scope="row">
                      {i === 0 ? 'Outside face' : i === month.points.length - 1 ? 'Room face' : `Between ${boundaryName(layers, i)}`}
                      {condensing.includes(i) && <span className="row-wet-tag"> gets wet here</span>}
                    </th>
                    <td className="data-value">{p.temperature.toFixed(2)}</td>
                    <td className="data-value">{Math.round(p.saturation)}</td>
                    <td className="data-value">{Math.round(p.vapour)}</td>
                    <td className="data-value">{mass(month.water[i] ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <form method="dialog" className="month-dialog-actions">
            <button type="submit" className="pill-outline" value="back" autoFocus>Back to the year</button>
          </form>
        </div>
      )}
    </dialog>
  );
}
