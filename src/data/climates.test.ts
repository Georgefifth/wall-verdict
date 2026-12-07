import { describe, expect, it } from 'vitest';
import { climates, CLIMATE_SOURCE } from './climates';

describe('BRE IP 2/05 Table 2 climate transcription', () => {
  it('attributes both complete non-leap monthly example series', () => {
    expect(CLIMATE_SOURCE).toBe('https://www.vent.nz/wp-content/uploads/2018/07/BRE-Modelling-and-controlling-interstitialcondensation-in-buildings.pdf');
    for (const climate of climates) {
      expect(climate.months).toHaveLength(12);
      expect(climate.months.reduce((sum, m) => sum + m.days, 0)).toBe(365);
      expect(new Set(climate.months.map(m => m.name)).size).toBe(12);
      expect(climate.note).toContain('Example data');
      expect(climate.note).toContain('not current weather');
      expect(climate.months.every(m => m.rh > 0 && m.rh <= 100)).toBe(true);
    }
  });
  it('matches the published London and Edinburgh winter and summer means', () => {
    expect(climates[0].months[0]).toMatchObject({ name: 'January', temperature: 4.9, rh: 84 });
    expect(climates[0].months[6]).toMatchObject({ name: 'July', temperature: 17.9, rh: 68 });
    expect(climates[1].months[0]).toMatchObject({ name: 'January', temperature: 3.5, rh: 83 });
    expect(climates[1].months[6]).toMatchObject({ name: 'July', temperature: 14.7, rh: 76 });
    expect(climates[1].months[11]).toMatchObject({ name: 'December', temperature: 4.3, rh: 84 });
  });
});
