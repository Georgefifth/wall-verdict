import type { Layer, YearResult } from './types';
import { mass, millimetres } from './report';
import { shortName } from './presets';

export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

export function wetMonthPhrase(year: YearResult): string {
  const names = year.months.map(m => m.name);
  const wet = year.months.map((m, i) => (m.condensed > 0.05 ? i : -1)).filter(i => i >= 0);
  if (!wet.length) return '';
  if (wet.length === 1) return names[wet[0]];
  let best = 0;
  let bestGap = -1;
  for (let k = 0; k < wet.length; k++) {
    const gap = (wet[(k + 1) % wet.length] - wet[k] + 12) % 12;
    if (gap > bestGap) { bestGap = gap; best = k; }
  }
  const runStart = wet[(best + 1) % wet.length];
  const runEnd = wet[best];
  const count = ((runEnd - runStart + 12) % 12) + 1;
  if (count === wet.length) return `${names[runStart]} to ${names[runEnd]}`;
  return wet.map(i => names[i]).join(', ');
}

export function verdictSentence(layers: Layer[], year: YearResult): string {
  const wet = year.months.some(m => m.condensed > 0.05);
  const mould = year.mouldPass
    ? 'the inside surface also clears both mould-risk limits'
    : 'the cold inside surface still fails the mould-risk screen';
  if (!wet) return `No month gets this wall wet inside, and ${mould}.`;
  const boundary = year.months[year.worstMonth].condensing[0];
  const a = lower(shortName(layers[boundary - 1].material));
  const b = lower(shortName(layers[boundary].material));
  const drying = year.retained < 0.05
    ? 'it dries out again within the year'
    : 'it does not fully dry out over the year';
  return `${wetMonthPhrase(year)}: water forms between the ${a} and the ${b}, and ${drying}.`;
}

export const FRSI_LIMIT = 0.75;
export const TSI_LIMIT = 15;

// Never round a failing fRsi up to the limit: 0.749 must not print as "0.75".
export function frsiText(frsi: number): string {
  const nearLimit = frsi > 0.74 && frsi < 0.76;
  return (frsi < FRSI_LIMIT || nearLimit) ? frsi.toFixed(3) : frsi.toFixed(2);
}

export function mouldPhrase(year: YearResult): string {
  const frsiPass = year.frsi >= FRSI_LIMIT;
  const tsiPass = year.minTsi >= TSI_LIMIT;
  const f = frsiText(year.frsi);
  const t = year.minTsi.toFixed(1);
  if (frsiPass && tsiPass) return `clears both limits (fRsi ${f}, coldest inside surface ${t} °C)`;
  if (!frsiPass && tsiPass) return `fails the surface-factor limit (fRsi ${f} < ${FRSI_LIMIT}); inside surface passes (${t} °C ≥ ${TSI_LIMIT} °C)`;
  if (frsiPass && !tsiPass) return `fails the inside-surface temperature limit (coldest inside surface ${t} °C < ${TSI_LIMIT} °C); fRsi passes (${f} ≥ ${FRSI_LIMIT})`;
  return `fails both limits (fRsi ${f} < ${FRSI_LIMIT}, coldest inside surface ${t} °C < ${TSI_LIMIT} °C)`;
}

export function verdictSubline(year: YearResult): string {
  const mould = `Risk of black mould: ${mouldPhrase(year)}.`;
  const wet = year.months.some(m => m.condensed > 0.05);
  if (!wet) {
    const margin = Math.min(...year.months.map(m => m.margin));
    return `No month condenses; the closest the wall came was ${Math.round(margin)} Pa below the condensation threshold. ${mould}`;
  }
  const stored = year.retained < 0.05
    ? 'Nothing is left stored when the annual cycle restarts.'
    : `${mass(year.retained)} g/m² is still stored when the annual cycle restarts.`;
  return `Water trapped over the year: ${mass(year.condensed)} g/m² (${millimetres(year.condensed)} mm). How much it can dry out: ${mass(year.dryingCapacity)} g/m². ${stored} ${mould}`;
}

export const ACTION_FAIL = 'What this means for you: move the insulation to the outside face, or choose a more vapour-open insulation board — then run the check again and compare.';
export const ACTION_PASS = 'What this means for you: this build-up clears the monthly screen. Keep the vapour-open layers on the warm side and re-run if you change any material.';
export const ACTION_BASELINE = 'What this means for you: this is an un-insulated baseline — compare adding external insulation or vapour-open internal insulation to lift fRsi above 0.75.';

export function actionLine(layers: Layer[], year: YearResult): string {
  const problem = year.months.some(m => m.condensed > 0.05) || year.retained >= 0.05 || !year.mouldPass;
  if (!problem) return ACTION_PASS;
  if (!layers.some(l => l.material.group === 'insulation')) return ACTION_BASELINE;
  return ACTION_FAIL;
}
