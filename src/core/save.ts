import { restoreCups } from './trophies';
import { t as tx } from '../i18n.svelte';
import { isStarter } from './starters';
import { seedCareer } from './hall';
import type { GameState } from './types';
import { initMax } from './rating';
import { updateContracts } from './contracts';
import type { Fixture, MatchRecord } from '../ui/Dashboard.svelte';
import { undergroundRoster } from '../data/underground';

export const SLOTS = [1, 2, 3, 4, 5] as const;
export type Slot = (typeof SLOTS)[number];
const KEY = (slot: Slot) => `fight-manager-save-${slot}`;
const OLD_KEY = 'fight-manager-save';   // єдине автозбереження з попередніх версій
const RESUME = 'fight-manager-resume';  // тимчасова копія на час перемикання мови
const VERSION = 1;

export type SaveData = {
  version: number;
  game: GameState;
  fixture: Fixture;
  history: MatchRecord[];
  selectedId: string;
  savedAt?: number;
};
type GameData = Omit<SaveData, 'version' | 'savedAt'>;

// старе автозбереження переносимо в перший слот
try {
  const old = localStorage.getItem(OLD_KEY);
  if (old && !localStorage.getItem(KEY(1))) localStorage.setItem(KEY(1), old);
  if (old) localStorage.removeItem(OLD_KEY);
} catch (e) {
  console.error(e);
}

export function saveGame(slot: Slot, data: GameData): boolean {
  try {
    localStorage.setItem(KEY(slot), JSON.stringify({ version: VERSION, savedAt: Date.now(), ...data }));
    return true;
  } catch (e) {
    console.error(tx('Не вдалося зберегти гру'), e);
    return false;
  }
}

function parse(json: string | null): SaveData | null {
  try {
    const data = JSON.parse(json ?? 'null');
    if (data?.version !== VERSION) return null;
    if (data.game.board?.fired) return null;   // після звільнення кар'єру не продовжити
    // старі збереження не мають полів Залу слави
    data.game.seasonStats ??= {};
    seedCareer(data.game);
    // усі дівчата в грі повнолітні: у старих збереженнях були 17-річні з академії
    for (const f of [...Object.values(data.game.fighters as GameState['fighters']), ...(data.game.academy ?? [])]) {
      f.age = Math.max(18, f.age);
    }
    data.game.hallOfFame ??= [];
    data.game.league.myResults ??= {};
    data.game.facilities ??= { gym: 0, rehab: 0, academy: 0 };
    data.game.facilities.academy ??= 0;
    data.game.relations ??= {};
    data.game.relNews ??= [];
    data.game.training ??= { team: 5, plans: {}, last: {} };
    Object.values(data.game.fighters as GameState['fighters']).forEach(initMax);
    (data.game.academy ?? []).forEach(initMax);
    // у підписаних із підпілля теж силует замість фото
    for (const f of Object.values(data.game.fighters as GameState['fighters'])) {
      if (!f.id.startsWith('ug')) continue;
      const place = Number(f.id.slice(2));                  // 'ug7' → 7
      f.portrait = `p${undergroundRoster[place - 1][3]}.jpg`; // [3] — номер портрета
    }
    restoreCups(data.game);
    updateContracts(data.game);
    return data;
  } catch {
    return null;
  }
}

export function loadGame(slot: Slot): SaveData | null {
  try {
    return parse(localStorage.getItem(KEY(slot)));
  } catch {
    return null;
  }
}

// Коротко про слот для меню; null, якщо слот порожній
export function slotInfo(slot: Slot) {
  const data = loadGame(slot);
  if (!data) return null;
  const { game } = data;
  return {
    code: game.clubs[game.playerClubId].code,
    club: game.clubs[game.playerClubId].name,
    season: game.league.season,
    week: game.week,
    savedAt: data.savedAt,
  };
}

// Перемикання мови перезавантажує сторінку: незбережену партію тримаємо тимчасово
export function stashGame(data: GameData, unsaved: boolean) {
  try {
    sessionStorage.setItem(RESUME, JSON.stringify({ version: VERSION, unsaved, ...data }));
  } catch (e) {
    console.error(e);
  }
}

export function takeStash(): { save: SaveData; unsaved: boolean } | null {
  try {
    const json = sessionStorage.getItem(RESUME);
    sessionStorage.removeItem(RESUME);
    const save = parse(json);
    return save && { save, unsaved: !!(save as SaveData & { unsaved?: boolean }).unsaved };
  } catch {
    return null;
  }
}
