import { isStarter } from './starters';
import type { GameState } from './types';
import { initMax } from './rating';
import { updateContracts } from './contracts';
import type { Fixture, MatchRecord } from '../ui/Dashboard.svelte';
import { undergroundRoster } from '../data/underground';

const KEY = 'fight-manager-save';
const VERSION = 1;

export type SaveData = {
  version: number;
  game: GameState;
  fixture: Fixture;
  history: MatchRecord[];
  selectedId: string;
};

export function saveGame(data: Omit<SaveData, 'version'>) {
  // stringify поза try: Svelte має прочитати всі поля, щоб ефект стежив за змінами
  const json = JSON.stringify({ version: VERSION, ...data });
  try {
    localStorage.setItem(KEY, json);
  } catch (e) {
    console.error('Не вдалося зберегти гру', e);
  }
}

export function loadGame(): SaveData | null {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (data?.version !== VERSION) return null;
    if (data.game.board?.fired) return null;   // після звільнення кар'єру не продовжити
    // старі збереження не мають полів Залу слави
    data.game.seasonStats ??= {};
    data.game.hallOfFame ??= [];
    data.game.league.myResults ??= {};
    data.game.facilities ??= { gym: 0, rehab: 0 };
    data.game.relations ??= {};
    data.game.relNews ??= [];
    data.game.training ??= { team: 5, plans: {}, last: {} };
    Object.values(data.game.fighters as GameState['fighters']).forEach(initMax);
    // у підписаних із підпілля теж силует замість фото
    for (const f of Object.values(data.game.fighters as GameState['fighters'])) {
      if (!f.id.startsWith('ug')) continue;
      const place = Number(f.id.slice(2));                  // 'ug7' → 7
      f.portrait = `p${undergroundRoster[place - 1][3]}.jpg`; // [3] — номер портрета
    }
    updateContracts(data.game);
    return data;
  } catch {
    return null;
  }
}
