// Матч поточного туру для клубу гравця
import { botStyle, bestFor, disciplineRules } from './discipline';
import { currentMatchOf } from './league';
import { lineupIds } from './lineup';
import type { GameState } from './types';
import type { Fixture } from '../ui/Dashboard.svelte';

export function newFixture(state: GameState): Fixture {
  const m = currentMatchOf(state, state.playerClubId)!;
  const home = m.home === state.playerClubId;
  const oppClubId = home ? m.away : m.home;
  const healthy = lineupIds(state, oppClubId);
  const next: Fixture = {
    oppClubId,
    oppId: healthy[Math.floor(Math.random() * healthy.length)],
    home,
    played: false,
  };
  // на виїзді дисципліну обирає суперник; вдома — ти, вже на головному екрані
  if (!home && disciplineRules(state)) {
    next.style = botStyle(state, oppClubId, state.playerClubId);
    next.oppId = bestFor(state, oppClubId, next.style).id;
  }
  return next;
}
