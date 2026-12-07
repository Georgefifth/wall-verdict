import type { Climate } from './types';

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
