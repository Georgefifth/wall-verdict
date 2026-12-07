import type { Climate } from '../lib/types';

export const CLIMATE_SOURCE = 'https://www.vent.nz/wp-content/uploads/2018/07/BRE-Modelling-and-controlling-interstitialcondensation-in-buildings.pdf';
const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const rows = [
  { id: 'london', name: 'UK · London (Heathrow)', temperatures: [4.9, 4.7, 6.9, 8.8, 12.6, 15.7, 17.9, 17.6, 14.9, 11.2, 7.6, 5.9], rh: [84, 82, 77, 71, 69, 69, 68, 70, 75, 81, 84, 86] },
  { id: 'edinburgh', name: 'UK · Edinburgh (Turnhouse)', temperatures: [3.5, 3.7, 5.3, 7, 9.9, 12.8, 14.7, 14.4, 12.1, 9.2, 5.8, 4.3], rh: [83, 81, 78, 75, 75, 75, 76, 78, 80, 82, 83, 84] },
];
export const climates: Climate[] = rows.map(row => ({
  id: row.id, name: row.name, source: CLIMATE_SOURCE,
  note: 'Example data: BRE IP 2/05, Table 2, published long-term monthly means; not current weather or a moisture-design year.',
  months: names.map((name, i) => ({ name, days: days[i], temperature: row.temperatures[i], rh: row.rh[i] })),
}));
