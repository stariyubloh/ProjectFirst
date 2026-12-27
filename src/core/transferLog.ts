import type { GameState } from './types';

export type TransferKind = 'poach' | 'signing' | 'release';

export type TransferRecord = {
  id: number;
  season: number;
  week: number;
  kind: TransferKind;            // poach: перехід між клубами; signing/release: вільні агентки
  fighterId: string;
  fighterName: string;
  fromClubId: string | null;     // null = вільна агентка
  toClubId: string | null;       // null = звільнена
  fee: number;
};

export type TransferOffer = {
  id: number;
  fighterId: string;             // бійчиня з твого клубу
  fromClubId: string;            // клуб, що хоче її купити
  fee: number;
  createdWeek: number;
  expiresWeek: number;
};

export type TransferState = {
  nextId: number;
  history: TransferRecord[];
  offers: TransferOffer[];
  listed?: Record<string, number>; // виставлені на трансфер: id бійчині -> твоя ціна
};

export const HISTORY_SEASONS = 2;   // скільки сезонів зберігається історія

// Створює стан трансферів, якщо його ще немає. Викликати лише з дій (не з $derived).
export function transferState(state: GameState): TransferState {
  if (!state.transfers) state.transfers = { nextId: 1, history: [], offers: [] };
  return state.transfers;
}

// Безпечне читання для інтерфейсу: нічого не створює
export const offersOf = (state: GameState): TransferOffer[] => state.transfers?.offers ?? [];
export const historyOf = (state: GameState): TransferRecord[] => state.transfers?.history ?? [];

export function logTransfer(state: GameState, rec: Omit<TransferRecord, 'id' | 'season' | 'week'>) {
  const t = transferState(state);
  t.history.unshift({ ...rec, id: t.nextId++, season: state.league.season, week: state.week });
  // зберігаємо поточний і попередні сезони, решту прибираємо
  const oldest = state.league.season - (HISTORY_SEASONS - 1);
  t.history = t.history.filter((r) => r.season >= oldest);
}
