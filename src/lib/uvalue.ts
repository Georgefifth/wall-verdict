import type { Layer } from './types';

export const RSI = 0.13;
export const RSE = 0.04;
export function uValue(layers: Layer[], rsi = RSI, rse = RSE): number {
  return 1 / (rsi + layers.reduce((r, l) => r + l.mm / 1000 / l.material.lambda, 0) + rse);
}
export function surface(u: number, inside: number, outside: number, rsi = RSI) {
  const frsi = 1 - u * rsi;
  return { frsi, tsi: outside + frsi * (inside - outside) };
}
