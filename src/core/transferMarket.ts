import type { GameState, Fighter, Club } from './types';
import { ovrOf } from './rating';
import { MIN_SQUAD, MAX_SQUAD, AI_MIN, type TransferResult } from './transfers';
import { transferState, logTransfer } from './transferLog';

export const OFFER_LIFETIME = 2;     // скільки тижнів діє пропозиція
const MAX_PENDING_OFFERS = 3;        // не більше стількох пропозицій одночасно
const BOT_POACH_CHANCE = 0.15;       // шанс, що ШІ-клуб спробує когось купити цього тижня
const BOT_RESERVE = 3000;            // скільки грошей ШІ залишає про запас
const LIST_SALE_CHANCE = 0.55;       // щотижневий шанс пропозиції за виставлену бійчиню
const BOT_LIST_CHANCE = 0.1;         // шанс, що ШІ-клуб виставить бійчиню цього тижня
const BOT_UNLIST_CHANCE = 0.15;      // шанс, що ШІ-клуб зніме свою з трансферу
const MAX_PRICE_MULT = 1.5;          // боти не платять більше ніж 1.5 × ринкової ціни
const COOLDOWN = 4;                  // тижнів, протягом яких щойно куплену не чіпають знову

const value = (f: Fighter) => ovrOf(f) + f.potential * 1.5 - Math.max(0, f.age - 28);
const round100 = (n: number) => Math.round(n / 100) * 100;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function clubOf(state: GameState, fighterId: string): Club | undefined {
  return Object.values(state.clubs).find((c) => c.fighterIds.includes(fighterId));
}

// Базова вартість: залежить від зарплати, потенціалу та віку
export function baseFee(f: Fighter): number {
  const age = f.age <= 22 ? 1.2 : f.age >= 31 ? 0.6 : 1;
  return round100(f.salary * (12 + 3 * f.potential) * age);
}

// Ціна, за яку клуб погодиться її віддати: зірок клуб цінує дорожче
export function askingPrice(state: GameState, f: Fighter): number {
  const club = clubOf(state, f.id);
  let mult = 1;
  if (club) {
    const rank = club.fighterIds
      .map((id) => state.fighters[id])
      .sort((a, b) => value(b) - value(a))
      .findIndex((x) => x.id === f.id);
    mult = rank === 0 ? 1.5 : rank === 1 ? 1.25 : 1;
  }
  return round100(baseFee(f) * mult);
}

function recentlyMoved(state: GameState, fighterId: string): boolean {
  return (state.transfers?.history ?? []).some(
    (r) => r.kind === 'poach' && r.fighterId === fighterId && state.week - r.week <= COOLDOWN,
  );
}

// Сам перехід: гроші, склади, історія, скасування інших пропозицій на неї
function move(state: GameState, f: Fighter, from: Club, to: Club, fee: number) {
  to.money -= fee;
  from.money += fee;
  from.fighterIds = from.fighterIds.filter((id) => id !== f.id);
  to.fighterIds.push(f.id);
  f.fresh = false;
  delete f.contract;   // новий клуб укладає новий контракт
  if (from.id === state.playerClubId) {
    delete state.training.plans[f.id];
    delete state.training.last[f.id];
  }
  const t = transferState(state);
  t.offers = t.offers.filter((o) => o.fighterId !== f.id);
  delete t.listed?.[f.id];
  logTransfer(state, {
    kind: 'poach', fighterId: f.id, fighterName: f.name,
    fromClubId: from.id, toClubId: to.id, fee,
  });
}

export const maxListPrice = (state: GameState, f: Fighter) =>
  round100(askingPrice(state, f) * MAX_PRICE_MULT);

// Ціна купівлі: для виставленої іншим клубом — та, яку він назначив
export const priceFor = (state: GameState, f: Fighter) =>
  Math.min(state.transfers?.listed?.[f.id] ?? askingPrice(state, f), f.contract?.release ?? Infinity);

export function listFighter(state: GameState, fighterId: string, price: number): TransferResult {
  const me = state.clubs[state.playerClubId];
  const f = state.fighters[fighterId];
  if (!f || !me.fighterIds.includes(fighterId)) return { ok: false, reason: 'Цієї бійчині немає у твоєму складі.' };
  if (me.fighterIds.length <= MIN_SQUAD) return { ok: false, reason: `У складі має бути щонайменше ${MIN_SQUAD} бійчини.` };
  const max = maxListPrice(state, f);
  if (!Number.isInteger(price) || price <= 0 || price > max) {
    return { ok: false, reason: `Ціна має бути цілим числом від $1 до $${max}.` };
  }
  const t = transferState(state);
  (t.listed ??= {})[fighterId] = price;
  t.offers = t.offers.filter((o) => o.fighterId !== fighterId);
  return { ok: true, message: `${f.name} виставлена на трансфер за $${price}.` };
}

export function unlistFighter(state: GameState, fighterId: string) {
  const t = transferState(state);
  delete t.listed?.[fighterId];
  t.offers = t.offers.filter((o) => o.fighterId !== fighterId);
}

// Боти пропонують твою ціну за виставлених бійчинь; рішення завжди за тобою
function offerForListed(state: GameState): string[] {
  const news: string[] = [];
  const t = transferState(state);
  const me = state.clubs[state.playerClubId];
  for (const [id, price] of Object.entries(t.listed ?? {})) {
    if (!me.fighterIds.includes(id) || Math.random() >= LIST_SALE_CHANCE) continue;
    const f = state.fighters[id];
    // ринкова ціна могла впасти після виставлення
    if (price > maxListPrice(state, f)) continue;
    const buyers = Object.values(state.clubs).filter(
      (c) => c.id !== me.id && c.fighterIds.length < MAX_SQUAD && c.money - price >= BOT_RESERVE
        && !t.offers.some((o) => o.fighterId === id && o.fromClubId === c.id),
    );
    if (buyers.length === 0) continue;
    const buyer = shuffle(buyers)[0];
    t.offers.push({
      id: t.nextId++, fighterId: id, fromClubId: buyer.id, fee: price,
      createdWeek: state.week, expiresWeek: state.week + OFFER_LIFETIME,
    });
    news.push(`Клуб «${buyer.name}» пропонує $${price} за ${f.name}. Відповідь у вкладці «Трансфери».`);
  }
  return news;
}

// ШІ-клуби виставляють найслабших бійчинь і часом знімають їх з трансферу
function updateBotListings(state: GameState): string[] {
  const news: string[] = [];
  const listed = (transferState(state).listed ??= {});
  for (const club of Object.values(state.clubs)) {
    if (club.id === state.playerClubId) continue;
    const onSale = club.fighterIds.filter((id) => listed[id] !== undefined);
    if (onSale.length > 0) {
      for (const id of onSale) {
        if (club.fighterIds.length <= AI_MIN || Math.random() < BOT_UNLIST_CHANCE) delete listed[id];
      }
    } else if (club.fighterIds.length > AI_MIN && Math.random() < BOT_LIST_CHANCE) {
      const f = club.fighterIds
        .map((id) => state.fighters[id])
        .reduce((w, x) => (value(x) < value(w) ? x : w));
      listed[f.id] = round100(askingPrice(state, f) * (0.8 + Math.random() * 0.2));
      news.push(`«${club.name}» виставила на трансфер ${f.name} за $${listed[f.id]}.`);
    }
  }
  return news;
}

// Чому гравець зараз не може переманити цю бійчиню (null = може)
export function poachBlockReason(state: GameState, fighterId: string): string | null {
  const me = state.clubs[state.playerClubId];
  const f = state.fighters[fighterId];
  const seller = f ? clubOf(state, fighterId) : undefined;
  if (!f || !seller) return 'Ця бійчиня не грає в жодному клубі.';
  if (seller.id === me.id) return 'Вона вже в твоєму клубі.';
  if (me.fighterIds.length >= MAX_SQUAD) return `Склад заповнений (максимум ${MAX_SQUAD}).`;
  if (seller.fighterIds.length <= AI_MIN) {
    return `${seller.name} не продає: у них має лишитись щонайменше ${AI_MIN} бійчинь.`;
  }
  if (recentlyMoved(state, fighterId)) {
    return `${f.name} нещодавно змінила клуб, зачекай кілька тижнів.`;
  }
  const price = priceFor(state, f);
  if (me.money < price) return `Не вистачає грошей: потрібно $${price}.`;
  return null;
}

// Гравець переманює бійчиню з іншого клубу
export function poachFighter(state: GameState, fighterId: string): TransferResult {
  const reason = poachBlockReason(state, fighterId);
  if (reason) return { ok: false, reason };

  const me = state.clubs[state.playerClubId];
  const f = state.fighters[fighterId];
  const seller = clubOf(state, fighterId)!;
  const price = priceFor(state, f);
  move(state, f, seller, me, price);
  return { ok: true, message: `${f.name} переходить із клубу «${seller.name}». Витрати: $${price}.` };
}

// Прийняти пропозицію ШІ-клубу купити твою бійчиню
export function acceptOffer(state: GameState, offerId: number): TransferResult {
  const t = transferState(state);
  const offer = t.offers.find((o) => o.id === offerId);
  if (!offer) return { ok: false, reason: 'Ця пропозиція вже недійсна.' };
  const me = state.clubs[state.playerClubId];
  const buyer = state.clubs[offer.fromClubId];
  const f = state.fighters[offer.fighterId];

  if (!me.fighterIds.includes(offer.fighterId)) {
    t.offers = t.offers.filter((o) => o.id !== offerId);
    return { ok: false, reason: 'Цієї бійчині вже немає у твоєму складі.' };
  }
  if (me.fighterIds.length <= MIN_SQUAD) {
    return { ok: false, reason: `Після продажу у складі лишиться менше ${MIN_SQUAD} бійчин.` };
  }
  if (buyer.fighterIds.length >= MAX_SQUAD || buyer.money < offer.fee) {
    t.offers = t.offers.filter((o) => o.id !== offerId);
    return { ok: false, reason: `${buyer.name} вже не може завершити угоду. Пропозицію скасовано.` };
  }
  move(state, f, me, buyer, offer.fee);
  return { ok: true, message: `${f.name} переходить до клубу «${buyer.name}». Ти отримав $${offer.fee}.` };
}

export function rejectOffer(state: GameState, offerId: number): TransferResult {
  const t = transferState(state);
  const offer = t.offers.find((o) => o.id === offerId);
  if (!offer) return { ok: false, reason: 'Ця пропозиція вже недійсна.' };
  t.offers = t.offers.filter((o) => o.id !== offerId);
  const f = state.fighters[offer.fighterId];
  return { ok: true, message: `Ти відхилив пропозицію клубу «${state.clubs[offer.fromClubId].name}» щодо ${f.name}.` };
}

// Щотижня: старі пропозиції зникають, а ШІ-клуби намагаються переманити сильніших.
// Якщо ціль у клубі гравця, ШІ надсилає пропозицію; інакше угода відбувається одразу.
export function toggleWatch(state: GameState, fighterId: string) {
  const list = state.watched ?? [];
  state.watched = list.includes(fighterId) ? list.filter((id) => id !== fighterId) : [...list, fighterId];
}

// Клуби, які минулого тижня придивилися до відстежуваних, тепер підписують їх
function closeDeals(state: GameState): string[] {
  const news: string[] = [];
  for (const d of state.interest ?? []) {
    const f = state.fighters[d.fighterId];
    const buyer = state.clubs[d.buyerId];
    const seller = clubOf(state, d.fighterId);
    // угода зривається, якщо ти випередив, склад змінився або забракло грошей
    if (!seller || seller.id !== d.sellerId || seller.fighterIds.length <= AI_MIN) continue;
    const price = priceFor(state, f);
    if (buyer.fighterIds.length >= MAX_SQUAD || buyer.money - price < BOT_RESERVE) continue;
    move(state, f, seller, buyer, price);
    news.push(`👁 «${buyer.name}» підписала ${f.name}, за якою ти стежиш, за $${price}.`);
  }
  state.interest = [];
  return news;
}

export function weeklyTransferMarket(state: GameState): string[] {
  const news: string[] = [];
  const t = transferState(state);
  const me = state.clubs[state.playerClubId];

  // 1. прострочені пропозиції
  t.offers = t.offers.filter((o) => {
    const mine = me.fighterIds.includes(o.fighterId);
    const alive = mine && state.week < o.expiresWeek;
    if (mine && !alive) {
      news.push(`Пропозиція клубу «${state.clubs[o.fromClubId].name}» щодо ${state.fighters[o.fighterId].name} втратила чинність.`);
    }
    return alive;
  });

  news.push(...closeDeals(state));
  news.push(...updateBotListings(state), ...offerForListed(state));

  // 2. ШІ-клуби
  const bots = shuffle(Object.values(state.clubs).filter((c) => c.id !== state.playerClubId));
  for (const buyer of bots) {
    if (Math.random() > BOT_POACH_CHANCE) continue;
    if (buyer.fighterIds.length >= MAX_SQUAD) continue;

    const squad = buyer.fighterIds.map((id) => state.fighters[id]);
    const worst = squad.reduce((w, f) => (value(f) < value(w) ? f : w));

    const cands: Fighter[] = [];
    for (const seller of Object.values(state.clubs)) {
      if (seller.id === buyer.id) continue;
      const mine = seller.id === me.id;
      if (seller.fighterIds.length <= (mine ? MIN_SQUAD : AI_MIN)) continue;
      for (const id of seller.fighterIds) {
        const f = state.fighters[id];
        if (value(f) <= value(worst) + 4) continue;              // потрібне помітне посилення
        if (recentlyMoved(state, id)) continue;
        if (state.interest?.some((d) => d.fighterId === id)) continue;
        if (t.offers.some((o) => o.fighterId === id)) continue;
        if (mine && t.listed?.[id] !== undefined) continue;      // за твоїх виставлених пропозиції окремі
        if (buyer.money - priceFor(state, f) < BOT_RESERVE) continue;
        cands.push(f);
        if (mine) cands.push(f, f, f);                            // твої бійчині помітніші для ШІ (вага ×4)
      }
    }
    if (cands.length === 0) continue;

    cands.sort((a, b) => value(b) - value(a));
    const f = cands[Math.floor(Math.random() * Math.min(10, cands.length))];
    const seller = clubOf(state, f.id)!;
    const price = priceFor(state, f);

    const clause = f.contract?.release ?? Infinity;
    if (seller.id === me.id && price >= clause && buyer.money - clause >= BOT_RESERVE) {
      move(state, f, me, buyer, clause);
      news.push(`«${buyer.name}» сплатила відступні $${clause}: ${f.name} залишає твій клуб.`);
    } else if (seller.id === me.id) {
      if (t.offers.length >= MAX_PENDING_OFFERS) continue;
      let fee = round100(price * (1 + Math.random() * 0.25));
      if (buyer.money - fee < BOT_RESERVE) fee = price;
      t.offers.push({
        id: t.nextId++, fighterId: f.id, fromClubId: buyer.id, fee,
        createdWeek: state.week, expiresWeek: state.week + OFFER_LIFETIME,
      });
      news.push(`Клуб «${buyer.name}» пропонує $${fee} за ${f.name}. Відповідь у вкладці «Трансфери».`);
    } else if (state.watched?.includes(f.id)) {
      // відстежувану не підписують одразу: у тебе є тиждень, щоб випередити
      (state.interest ??= []).push({ fighterId: f.id, buyerId: buyer.id, sellerId: seller.id });
      news.push(`👁 «${buyer.name}» хоче підписати ${f.name}. У тебе є тиждень, щоб переманити її першим.`);
    } else {
      move(state, f, seller, buyer, price);
      news.push(`Трансфер: «${buyer.name}» переманила ${f.name} із клубу «${seller.name}» за $${price}.`);
    }
  }
  return news;
}
