import type { Fighter, Potential } from './types';


export const CEILING: Record<Potential, number> = { 1: 66, 2: 73, 3: 80, 4: 87, 5: 94 };

export const ceilingOf = (p: number) => CEILING[p as Potential];

export const ovrExact = (stats: Fighter['stats']) =>
  Object.values(stats).reduce((a, b) => a + b, 0) / 5;

export const ovrOf = (f: { stats: Fighter['stats'] }) => Math.round(ovrExact(f.stats));

// Мінімум зірок, щоб стеля не була нижчою за поточний рівень
export function minStarsFor(ovr: number): Potential {
  for (const p of [1, 2, 3, 4, 5] as Potential[]) if (ovr <= CEILING[p]) return p;
  return 5;
}