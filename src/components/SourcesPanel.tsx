import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { DraftWall } from '../lib/input';
import type { Climate, Conditions, Layer, YearResult } from '../lib/types';
import { buildReport, METHOD_SOURCE, THRESHOLD_SOURCE } from '../lib/report';
import { toLayers } from '../lib/input';

interface Props {
  walls: DraftWall[];
  years: YearResult[] | null;
  room: Conditions;
  climate: Climate;
  baseClimate: Climate;
  customEdited: boolean[] | null;
}

function legacyCopy(text: string): boolean {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement('textarea'), { value: text });
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }
}

export function SourcesPanel({ walls, years, room, climate, baseClimate, customEdited }: Props) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'selected' | 'failed'>('idle');

  const used = walls.flatMap(w => w.layers.map(l => l.material));
  const unique = used.filter((m, i) => used.findIndex(x => x.id === m.id) === i);
  const report = years
    ? buildReport(
        walls.map((w, i) => ({ name: w.name, layers: toLayers(w.layers) as Layer[], result: years[i] })),
        room,
        climate,
        customEdited ? { baseName: baseClimate.name, edited: customEdited } : null,
      )
    : null;

  async function copyReport(): Promise<void> {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopyState('copied');
    } catch {
      if (legacyCopy(report)) setCopyState('copied');
      else {
        const pre = document.getElementById('report-text');
        if (pre) {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          setCopyState('selected');
        } else setCopyState('failed');
      }
    }
  }

  return (
    <div className="sources">
      <h2 id="sources-heading">Sources and method</h2>
      <div className="method-columns">
        <section aria-labelledby="method-h">
          <h3 id="method-h">The method</h3>
          <p>Wall Verdict screens your build-up with the monthly Glaser method of BS EN ISO 13788: heat conduction and vapour diffusion through the layers, solved once per month against a published climate of monthly means. It is a screening flag, not a WUFI result and not a building-control approval. Public worked-method reference: <a href={METHOD_SOURCE} target="_blank" rel="noreferrer">Physibel, “Introduction to the Glaser method” (B19)</a> — {METHOD_SOURCE}</p>
          <p>Surface-mould thresholds (fRsi ≥ 0.75, Tsi ≥ 15 °C) are quoted from the UK government research summary R1_M10 under the Open Government Licence: <a href={THRESHOLD_SOURCE} target="_blank" rel="noreferrer">R1_M10 Research Summary (gov.uk)</a> — {THRESHOLD_SOURCE}</p>
          {customEdited ? (
            <p>Outside weather: Custom monthly climate — <span className="example-tag">custom climate</span> User-entered monthly values, not published means. Starting point: {baseClimate.name}, published long-term monthly means — Source: <a href={baseClimate.source} target="_blank" rel="noreferrer">BRE IP 2/05</a> — {baseClimate.source}</p>
          ) : (
            <p>Outside weather: {climate.name} — <span className="example-tag">example data</span> {climate.note} Source: <a href={climate.source} target="_blank" rel="noreferrer">BRE IP 2/05</a> — {climate.source}</p>
          )}
        </section>
        <section aria-labelledby="materials-h">
          <h3 id="materials-h">Every material number used on this page</h3>
          <p>Only materials with a published source are offered in the picker — anything we cannot cite is left out rather than approximated. Published design values disagree between tools for the same named material, so every row prints its own source. If a link does not open, the URL is printed here beside it.</p>
          <table className="sources-table">
            <thead>
              <tr><th scope="col">Material</th><th scope="col">λ W/m·K</th><th scope="col">μ</th><th scope="col">Where this number came from</th></tr>
            </thead>
            <tbody>
              {unique.map(m => (
                <tr key={m.id}>
                  <th scope="row">{m.name}</th>
                  <td className="data-value">{m.lambda}</td>
                  <td className="data-value">{m.mu}</td>
                  <td>
                    <a href={m.source} target="_blank" rel="noreferrer">{m.sourceLabel}</a>
                    <span className="source-url">{m.source}</span>
                    <span className="licence-note">{m.licenceNote}</span>
                    {m.note && <span className="material-note">{m.note}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="report-block" aria-labelledby="report-h">
        <div className="report-head">
          <h3 id="report-h">Your report</h3>
          {report && (
            <button type="button" className="pill-primary" onClick={copyReport}>
              {copyState === 'copied' ? <Check size={17} strokeWidth={1.75} aria-hidden="true" /> : <Copy size={17} strokeWidth={1.75} aria-hidden="true" />}
              Copy the report
            </button>
          )}
        </div>
        <p className="report-status" role="status">
          {copyState === 'copied' && 'Copied — this text is safe to paste into an email.'}
          {copyState === 'selected' && 'The clipboard is blocked here — the report text below is selected, so press Copy in your browser menu or Ctrl+C.'}
          {copyState === 'failed' && 'Copy failed — the full report is printed below; select it to copy.'}
          {copyState === 'idle' && !report && 'Run the check to generate your report text.'}
        </p>
        {report && <pre id="report-text" className="report-text" tabIndex={0}>{report}</pre>}
      </section>
    </div>
  );
}
