import { isStarter } from './starters';
import type { GameState } from './types';
import { initMax } from './rating';
import type { Fixture, MatchRecord } from '../ui/Dashboard.svelte';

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
    // старі збереження не мають полів Залу слави
    data.game.seasonStats ??= {};
    data.game.hallOfFame ??= [];
    // прибираємо випадкових агенток зі старих збережень
    data.game.freeAgents = data.game.freeAgents.filter(isStarter);
    Object.values(data.game.fighters as GameState['fighters']).forEach(initMax);
    return data;
  } catch {
    return null;
  }
}
