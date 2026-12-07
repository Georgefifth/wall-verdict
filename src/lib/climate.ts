import type { Climate } from './types';
import { validateClimateValue } from './input';

export interface ClimateDraftMonth {
  temperature: string;
  rh: string;
}

export interface ClimateDraft {
  months: ClimateDraftMonth[];
  edited: boolean[];
}

export const CUSTOM_CLIMATE_NAME = 'Custom monthly climate';

export function initClimateDraft(base: Climate): ClimateDraft {
  return {
    months: base.months.map(m => ({ temperature: String(m.temperature), rh: String(m.rh) })),
    edited: base.months.map(() => false),
  };
}

export function draftIsEdited(draft: ClimateDraft | null): boolean {
  return draft !== null && draft.edited.some(Boolean);
}

export function applyClimateDraft(base: Climate, draft: ClimateDraft): Climate {
  return {
    ...base,
    name: CUSTOM_CLIMATE_NAME,
    note: 'User-entered monthly outdoor values; not published means.',
    months: base.months.map((m, i) => ({
      ...m,
      temperature: Number(draft.months[i].temperature),
      rh: Number(draft.months[i].rh),
    })),
  };
}

// The committed custom-weather snapshot: the climate the screen, the comparison
// columns and the copied report all read from, plus the edited-month flags.
export interface CustomClimateState {
  climate: Climate;
  edited: boolean[];
}

// A month counts as edited while either of its values differs from the preset.
export function monthEdited(base: Climate, draft: ClimateDraft, index: number): boolean {
  const m = draft.months[index];
  return Number(m.temperature) !== base.months[index].temperature
    || Number(m.rh) !== base.months[index].rh;
}

export function climateDraftValid(draft: ClimateDraft): boolean {
  return draft.months.every(m =>
    validateClimateValue('temperature', m.temperature) === null
    && validateClimateValue('rh', m.rh) === null);
}

// Pure transition for every draft commit (blur, Enter, Check). While any month
// is invalid the committed snapshot must stay untouched, so the last valid solve
// keeps showing on screen and in the copied report; blurring a valid field can
// never silently fall back to the preset.
export function commitClimateDraft(
  base: Climate,
  next: ClimateDraft,
  current: CustomClimateState | null,
): { draft: ClimateDraft; custom: CustomClimateState | null } {
  const edited = next.months.map((_, i) => monthEdited(base, next, i));
  const draft: ClimateDraft = { ...next, edited };
  if (!climateDraftValid(draft)) return { draft, custom: current };
  if (edited.some(Boolean)) return { draft, custom: { climate: applyClimateDraft(base, draft), edited } };
  return { draft, custom: null };
}
