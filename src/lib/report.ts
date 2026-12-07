import type { Climate, Conditions, Layer, YearResult } from './types';
import { pickerLabel } from './presets';

export const LIMITATION = 'One-dimensional steady state solved per month; no moisture storage, no rain, not a WUFI result.';
export const THRESHOLD_SOURCE = 'https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf';
export const METHOD_SOURCE = 'https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf';
export const mass = (value: number): string => value < 0.05 ? '0' : value.toFixed(1);
export const millimetres = (grams: number): string => (grams / 1000).toFixed(3);
export const wetMonths = (year: YearResult) => year.months.filter(m => m.condensed > 0.05);
export const boundaryName = (layers: Layer[], index: number): string => `${layers[index - 1].material.name} / ${layers[index].material.name}`;

export function verdict(layers: Layer[], year: YearResult): string {
  const wet = wetMonths(year);
  if (!wet.length) return `No month gets wet inside; ${year.mouldPass ? 'the inside surface also clears both mould-risk thresholds.' : 'the cold inside surface still fails the mould-risk screen.'}`;
  const names = wet.map(m => m.name).join(', ');
  const boundary = year.months[year.worstMonth].condensing[0];
  return `${names}: water forms between ${layers[boundary - 1].material.name} and ${layers[boundary].material.name}; ${year.retained < 0.05 ? 'it dries within the annual cycle.' : 'it does not fully dry within the annual cycle.'}`;
}

export interface ReportWall { name: string; layers: Layer[]; result: YearResult }
export interface CustomClimateInfo { baseName: string; edited: boolean[] }

export function buildReport(walls: ReportWall[], room: Conditions, climate: Climate, custom: CustomClimateInfo | null = null): string {
  const lines = [
    'Wall Verdict — monthly wall screening report',
    `Room: ${room.temperature} °C, ${room.rh} % RH. Outside: ${custom ? 'Custom monthly climate (user-entered values).' : `${climate.name}.`}`,
  ];
  if (custom) {
    lines.push(
      'The outdoor monthly figures below are user-entered, not published means.',
      `Starting point: ${custom.baseName} — published long-term monthly means (climate source: ${climate.source})`,
      'Custom monthly climate — month | outdoor °C | % RH:',
      ...climate.months.map((m, i) => `${m.name} | ${m.temperature} | ${m.rh}${custom.edited[i] ? ' | edited' : ''}`),
    );
  } else {
    lines.push(climate.note, `Climate source: ${climate.source}`);
  }
  lines.push(
    'Method: monthly Glaser diffusion calculation (BS EN ISO 13788, section 6 method); not certified conformity or building-control approval.',
    `Public worked-method reference: ${METHOD_SOURCE}`,
    'Heat flow: ISO 6946 series calculation, U = 1 / (0.13 + Σ(d/λ) + 0.04); d in metres.',
    'Surface screening limits: fRsi ≥ 0.75 and Tsi ≥ 15 °C (fixed guidance thresholds, not a humidity-dependent mould prediction).',
    `Threshold source: government Research into resistance to moisture in buildings, R1_M10 Research Summary: ${THRESHOLD_SOURCE}`,
    'Water amounts: g/m²; 1000 g/m² = 1 mm water. Vapour permeability of air: 2 × 10⁻¹⁰ kg/(m·s·Pa).',
    'Annual cycle starts at the first condensing month following a dry month, from dry interfaces. Potential drying assumes wet condensation planes; actual evaporation is limited by stored condensate.',
    LIMITATION,
    'Also excludes air leakage, capillary transport, junctions, built-in moisture and changing material properties. Product facings/membranes are not implicit. Confirm the actual assembly with a qualified professional.',
  );
  for (const wall of walls) {
    const y = wall.result;
    lines.push('', wall.name, verdict(wall.layers, y), 'Layers, outside → room:');
    wall.layers.forEach((layer, i) => {
      const label = pickerLabel(layer.material);
      const full = layer.material.name !== label ? ` (${layer.material.name})` : '';
      lines.push(`${i + 1}. ${label}${full}, ${layer.mm} mm; λ ${layer.material.lambda} W/(m·K); μ ${layer.material.mu}; sd ${(layer.mm / 1000 * layer.material.mu).toFixed(3)} m. ${layer.material.sourceLabel}: ${layer.material.source}`, layer.material.licenceNote, layer.material.note ?? '');
    });
    lines.push(`U-value: ${y.u.toFixed(3)} W/m²K (ISO 6946 series calculation; no regulatory pass/fail).`,
      `Condensation: ${mass(y.condensed)} g/m² (${millimetres(y.condensed)} mm), limit 0 g/m², ${wetMonths(y).length ? 'FAIL' : 'PASS'}.`,
      `Potential drying: ${mass(y.dryingCapacity)} g/m² (${millimetres(y.dryingCapacity)} mm).`,
      `Retained at cycle end: ${mass(y.retained)} g/m², limit 0 g/m², ${y.retained < 0.05 ? 'PASS' : 'FAIL'}. Peak stored: ${mass(y.peak)} g/m². Cycle begins ${climate.months[y.startMonth].name}.`,
      `Surface: fRsi ${y.frsi.toFixed(3)} against ≥ 0.75; coldest Tsi ${y.minTsi.toFixed(1)} °C against ≥ 15 °C; ${y.mouldPass ? 'PASS' : 'FAIL'}.`,
      'Month | formed g/m² | evaporated g/m² | retained g/m² | condensing boundary');
    y.months.forEach(m => lines.push(`${m.name} | ${mass(m.condensed)} | ${mass(m.evaporated)} | ${mass(m.retained)} | ${m.condensing.map(i => boundaryName(wall.layers, i)).join('; ') || 'None'}`));
  }
  return lines.join('\n');
}
