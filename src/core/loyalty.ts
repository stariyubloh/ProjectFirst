import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import type { GameState, Fighter } from './types';
import { hasDrive } from './motives';
import { listFighter, askingPrice } from './transferMarket';

export const ASK_BELOW = 30;        // з такою лояльністю починає проситися з клубу
const ASK_CHANCE = 0.2;             // щотижневий шанс прохання
const TALK_CHANCE = 0.6;            // шанс переконати розмовою

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const base = (f: Fighter) => (hasDrive(f, 'money') ? 40 : hasDrive(f, 'legacy') ? 70 : 60);
export const loyaltyOf = (f: Fighter) => f.loyalty ?? base(f);
const change = (f: Fighter, d: number) => { f.loyalty = clamp(loyaltyOf(f) + d); };

// Щотижня для твого клубу
export function weeklyLoyalty(state: GameState) {
  const club = state.clubs[state.playerClubId];
  const squad = club.fighterIds.map((id) => state.fighters[id]);
  const top = Math.max(...squad.map((f) => f.salary));

  for (const f of squad) {
    // у новому клубі лояльність починається заново
    if (f.loyaltyClub !== club.id) {
      Object.assign(f, { loyaltyClub: club.id, loyalty: base(f), bouts: f.wins + f.losses, idle: 0 });
      delete f.trust;
      continue;
    }
    const bouts = f.wins + f.losses;
    const fought = bouts > (f.bouts ?? bouts);
    f.bouts = bouts;
    f.idle = fought || f.injury ? 0 : (f.idle ?? 0) + 1;

    let d = 0;
    if (fought) d += 2;
    if (f.idle >= 6) d -= 2;                       // давно не виходила на бій
    if (f.morale >= 70) d += 1;
    else if (f.morale < 40) d -= 3;
    if (hasDrive(f, 'money') && f.salary < top) d -= 1;
    // довіра, здобута в розмовах
    if ((f.trust ?? 40) >= 70) { moveMorale(f, 1, tx('Довіряє менеджеру')); d += 1; }
    else if ((f.trust ?? 40) <= 20) moveMorale(f, -1, tx('Не довіряє менеджеру'));
    change(f, d);
  }

  const asking = squad.find((f) =>
    loyaltyOf(f) < ASK_BELOW && state.transfers?.listed?.[f.id] === undefined && Math.random() < ASK_CHANCE);
  if (asking) state.loyaltyRequest = asking.id;
}

export type RequestAnswer = 'list' | 'talk' | 'refuse';

export function answerRequest(state: GameState, answer: RequestAnswer): { ok: boolean; text: string } {
  const f = state.fighters[state.loyaltyRequest!];
  delete state.loyaltyRequest;
  if (answer === 'list') {
    const r = listFighter(state, f.id, askingPrice(state, f));
    if (r.ok) return { ok: true, text: r.message };
    change(f, -5);
    return { ok: false, text: r.reason };
  }
  if (answer === 'talk') {
    if (Math.random() < TALK_CHANCE) {
      change(f, 15);
      return { ok: true, text: tx('{0} погодилася дати клубу ще один шанс.', f.name) };
    }
    change(f, -5);
    return { ok: false, text: tx('Розмова з {0} нічого не дала.', f.name) };
  }
  change(f, -10);
  moveMorale(f, -15, tx('Клуб відмовився відпустити її'));
  return { ok: false, text: tx('{0} ображена відмовою.', f.name) };
}
