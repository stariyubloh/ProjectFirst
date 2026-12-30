// Що тренер знає про чужих: потенціал дівчат з інших клубів прихований,
// доки вона не стане твоєю (вільні агентки теж відкриті).
import type { GameState } from './types';

export const potentialHidden = (state: GameState, fighterId: string) =>
  Object.values(state.clubs).some((c) => c.id !== state.playerClubId && c.fighterIds.includes(fighterId));
