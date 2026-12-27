import { roster } from '../data/roster';

const ids = new Set(roster.flatMap((c) => c.fighters.map((_, i) => `${c.code}${i + 1}`)));

// Чи була дівчина в стартовому складі якогось клубу
export const isStarter = (fighterId: string) => ids.has(fighterId);
