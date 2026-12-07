export interface Material {
  id: string;
  name: string;
  lambda: number;
  mu: number;
  source: string;
  sourceLabel: string;
  licenceNote: string;
  group: 'brick' | 'insulation' | 'board' | 'render' | 'block';
  note?: string;
}

export interface Layer { material: Material; mm: number }
export interface ClimateMonth { name: string; temperature: number; rh: number; days: number }
export interface Climate { id: string; name: string; source: string; note: string; months: ClimateMonth[] }
export interface Conditions { temperature: number; rh: number }
export interface Point { depth: number; sd: number; temperature: number; saturation: number; vapour: number; unconstrained: number }
export interface Profile { points: Point[]; condensing: number[]; rates: number[]; u: number; tsi: number; frsi: number; margin: number }
export interface MonthResult extends Profile { name: string; condensed: number; evaporated: number; retained: number; water: number[] }
export interface YearResult {
  months: MonthResult[];
  condensed: number;
  dryingCapacity: number;
  retained: number;
  peak: number;
  startMonth: number;
  worstMonth: number;
  u: number;
  frsi: number;
  minTsi: number;
  mouldPass: boolean;
}
