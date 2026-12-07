import { describe, expect, it } from 'vitest';
import { toLayers, toRoom, validateClimateValue, validateInput, type DraftLayer } from './input';
import type { Material } from './types';

const material: Material = { id: 'fixture', name: 'Analytic fixture', lambda: 1, mu: 20, source: 'https://www.physibel.be/uploads/knowledge_bases/document/117/B19_Glaser_method.pdf', sourceLabel: 'Physibel B19 brickwork fixture', licenceNote: 'Cited numeric facts.', group: 'brick' };
const stack = (thickness = '215'): DraftLayer[] => [{ key: 'a', material, thickness }, { key: 'b', material, thickness: '12.5' }];

describe('user input boundary', () => {
  it('accepts decimal thicknesses, room conditions and the full permitted ranges', () => {
    expect(validateInput(stack(), '20', '55')).toEqual([]);
    expect(validateInput(stack('1'), '5', '1')).toEqual([]);
    expect(validateInput(stack('400'), '35', '90')).toEqual([]);
    expect(toLayers(stack())[1].mm).toBe(12.5);
    expect(toRoom('20', '55')).toEqual({ temperature: 20, rh: 55 });
  });
  it.each(['', ' ', '0', '-3', '4000', '400.01', 'NaN', 'Infinity', 'fifty'])('rejects invalid thickness %s without changing the draft', value => {
    const draft = stack(value);
    expect(validateInput(draft, '20', '60')[0].field).toBe('a');
    expect(draft[0].thickness).toBe(value);
  });
  it('rejects one or zero layers with an example recovery instruction', () => {
    for (const layers of [[], stack().slice(0, 1)]) expect(validateInput(layers, '20', '60')[0].message).toContain('load the example wall');
  });
  it('rejects a total at or above 1000 mm', () => {
    const layers = ['400', '400', '200'].map((thickness, i) => ({ key: String(i), material, thickness }));
    expect(validateInput(layers, '20', '60')).toContainEqual(expect.objectContaining({ field: 'layers' }));
    layers[2].thickness = '199.9';
    expect(validateInput(layers, '20', '60')).toEqual([]);
  });
  it.each(['95', '120', '91'])('refuses high humidity %s with a concrete next step', rh => {
    expect(validateInput(stack(), '20', rh)[0].message).toContain('specialist assessment');
  });
  it.each(['', '0', '-1', 'abc', 'Infinity'])('rejects invalid humidity %s', rh => {
    expect(validateInput(stack(), '20', rh)[0].field).toBe('humidity');
  });
  it.each(['', '-20', '36', 'abc', 'Infinity'])('rejects invalid room temperature %s', t => {
    expect(validateInput(stack(), t, '55')[0].field).toBe('temperature');
  });
});

describe('custom monthly weather boundaries', () => {
  it.each(['-30', '-5', '0', '4.7', '45'])('accepts outdoor temperature %s', value => {
    expect(validateClimateValue('temperature', value)).toBeNull();
  });
  it.each(['-31', '46', '100', '', 'abc', 'Infinity'])('rejects outdoor temperature %s with the permitted range', value => {
    const message = validateClimateValue('temperature', value);
    expect(message).not.toBeNull();
    if (value !== '' && value !== 'abc' && value !== 'Infinity') expect(message).toBe('Enter an outdoor temperature between -30 °C and 45 °C.');
  });
  it.each(['10', '55', '87.5', '100'])('accepts relative humidity %s', value => {
    expect(validateClimateValue('rh', value)).toBeNull();
  });
  it.each(['9', '101', '', 'abc', 'Infinity'])('rejects relative humidity %s with the permitted range', value => {
    const message = validateClimateValue('rh', value);
    expect(message).not.toBeNull();
    if (value !== '' && value !== 'abc' && value !== 'Infinity') expect(message).toBe('Enter a relative humidity between 10 % and 100 %.');
  });
});
