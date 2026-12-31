// Особиста розмова з дівчиною: раз на тиждень, не більше двох тем
import { t as tx } from '../i18n.svelte';
import { moveMorale } from './morale';
import { nudge, relationsOf } from './relations';
import { loyaltyOf } from './loyalty';
import { stressOf } from './staff';
import { mainIds } from './lineup';
import { ceilingFor, ovrOf } from './rating';
import type { Fighter, GameState } from './types';

export const TOPICS_PER_TALK = 2;
export type Topic = 'how' | 'gym' | 'mate';
export type Reply = { label: string; apply: () => string };          // apply повертає її реакцію
export type Scene = { line: string; replies: Reply[] };

export const trustOf = (f: Fighter) => f.trust ?? 40;
export const trustLabel = (v: number) =>
  v < 30 ? tx('Насторожена') : v < 60 ? tx('Стримана') : v < 80 ? tx('Довіряє') : tx('Відкрита з тобою');

export function moodOf(f: Fighter): { label: string; color: string } {
  if (f.injury) return { label: tx('Пригнічена травмою'), color: '#e5534b' };
  if (f.fatigue >= 60) return { label: tx('Виснажена'), color: '#d29922' };
  if (stressOf(f) >= 60) return { label: tx('На взводі'), color: '#d29922' };
  if (f.morale < 40) return { label: tx('Засмучена'), color: '#e5534b' };
  if (f.morale >= 80) return { label: tx('Окрилена'), color: '#3fb950' };
  return { label: tx('Спокійна'), color: '#7fb4ff' };
}

export function opening(f: Fighter): string {
  if (trustOf(f) < 30) return tx('{0} сідає на край стільця й схрещує руки. «Викликали? Я слухаю».', f.name);
  if (f.morale < 40) return tx('{0} мовчки сідає навпроти й довго дивиться в підлогу. «Що?»', f.name);
  if (trustOf(f) >= 70) return tx('{0} зручно вмощується й усміхається. «Добре, що покликали. Про що поговоримо?»', f.name);
  return tx('{0} заходить і сідає навпроти. «Привіт. Щось сталося?»', f.name);
}

const stamp = (state: GameState) => `${state.league.season}:${state.week}`;
export const usedTopics = (state: GameState, f: Fighter): Topic[] =>
  f.talk?.when === stamp(state) ? (f.talk.topics as Topic[]) : [];

// Подруга чи суперниця по клубу, про яку є що сказати
export function mateOf(state: GameState, id: string) {
  const squad = state.clubs[state.playerClubId].fighterIds;
  return relationsOf(state, id).find((r) => squad.includes(r.otherId)) ?? null;
}

export function topicsFor(state: GameState, f: Fighter): { id: Topic; label: string }[] {
  const used = usedTopics(state, f);
  if (used.length >= TOPICS_PER_TALK) return [];
  const mate = mateOf(state, f.id);
  const list: { id: Topic; label: string }[] = [
    { id: 'how', label: tx('🗣 Запитати, як вона насправді') },
    { id: 'gym', label: tx('📈 Поговорити про форму в залі') },
  ];
  if (mate) list.push({ id: 'mate', label: tx('👥 Запитати про {0}', mate.name) });
  return list.filter((t) => !used.includes(t.id));
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const trust = (f: Fighter, d: number) => { f.trust = clamp(trustOf(f) + d); };
const stress = (f: Fighter, d: number) => { f.stress = clamp(stressOf(f) + d); };
const morale = (f: Fighter, d: number) => moveMorale(f, d, tx('Розмова з менеджером'));
const loyalty = (f: Fighter, d: number) => { f.loyalty = clamp(loyaltyOf(f) + d); };

// бійцівські натури люблять жорсткість, вразливі сприймають її болісно
const tough = (f: Fighter) => ['alpha', 'brawler', 'ironWall', 'berserker', 'veteran'].includes(f.archetype);
const tender = (f: Fighter) => ['prodigy', 'iceQueen', 'rebel', 'glassCannon'].includes(f.archetype);

function how(state: GameState, f: Fighter): Scene {
  if (f.injury) return {
    line: tx('«Болить. Але найгірше сидіти й дивитися, як інші тренуються».'),
    replies: [
      { label: tx('Лікуйся спокійно, місце за тобою'), apply: () => { trust(f, 8); morale(f, 5); return tx('«Дякую. Мені це треба було почути».'); } },
      { label: tx('Ти потрібна якнайшвидше'), apply: () => { trust(f, -6); stress(f, 10); return tx('«Зрозуміла…» Вона відводить погляд.'); } },
    ],
  };
  if (f.fatigue >= 55) return {
    line: tx('«Чесно? Ноги як ватяні. Я вже не пам’ятаю, коли висипалась».'),
    replies: [
      { label: tx('Візьми кілька днів відпочинку'), apply: () => { f.fatigue = clamp(f.fatigue - 15); trust(f, 6); return tx('«Серйозно? Добре. Повернусь свіжою».'); } },
      { label: tx('Терпи, зараз не час'), apply: () => {
        if (tough(f)) { trust(f, 3); morale(f, 3); return tx('«Та я й не просилася. Витримаю».'); }
        trust(f, -5); stress(f, 8); return tx('«Як скажете». Голос у неї холодний.');
      } },
    ],
  };
  if (stressOf(f) >= 55) return {
    line: tx('«Усе дратує. Перед боєм кручуся пів ночі й прокручую помилки».'),
    replies: [
      { label: tx('Давай розберемося, що тисне'), apply: () => { stress(f, -15); trust(f, 6); return tx('Ви довго говорите. Наприкінці вона видихає: «Стало легше».'); } },
      { label: tx('Випусти це на рингу'), apply: () => {
        if (tough(f)) { morale(f, 6); stress(f, -5); return tx('«Оце розмова. Дайте мені суперницю».'); }
        stress(f, 6); trust(f, -3); return tx('«Легко сказати…»');
      } },
    ],
  };
  if (f.morale < 45) return {
    line: tx('«Не знаю. Здається, я тут уже нікому нічого не доведу».'),
    replies: [
      { label: tx('Я в тебе вірю'), apply: () => { morale(f, trustOf(f) >= 60 ? 10 : 6); trust(f, 4); return tx('«Гаразд. Спробую ще раз».'); } },
      { label: tx('Зберися, клубу потрібен результат'), apply: () => {
        if (tough(f)) { morale(f, 6); return tx('Вона стискає кулаки: «Буде вам результат».'); }
        morale(f, -5); trust(f, -6); return tx('«Дякую за підтримку». Двері грюкають трохи гучніше, ніж треба.');
      } },
    ],
  };
  if (f.contract && f.contract.until <= state.league.season) return {
    line: tx('«Контракт закінчується. Хочу знати, чи ви на мене розраховуєте».'),
    replies: [
      { label: tx('Хочу, щоб ти лишилася'), apply: () => { trust(f, 6); loyalty(f, 6); return tx('«Тоді обговоримо умови. Я не проти залишитися».'); } },
      { label: tx('Подивимось на результати'), apply: () => { trust(f, -5); loyalty(f, -5); return tx('«Тоді і я подивлюся на пропозиції».'); } },
    ],
  };
  if (!mainIds(state, state.playerClubId).includes(f.id)) return {
    line: tx('«Набридло сидіти в запасі. Я готова виходити».'),
    replies: [
      { label: tx('Доведи на тренуваннях, і місце твоє'), apply: () => { trust(f, 4); morale(f, 3); return tx('«Домовились. Стежте за мною».'); } },
      { label: tx('Основу вже визначено'), apply: () => { trust(f, -6); morale(f, -6); return tx('«Тобто старатися нема сенсу?»'); } },
    ],
  };
  return {
    line: tx('«Усе добре. Форма є, голова на місці».'),
    replies: [
      { label: tx('Добре чути, тримай темп'), apply: () => { trust(f, 4); return tx('«Триматиму».'); } },
      { label: tx('Тільки не розслабляйся'), apply: () => {
        if (tough(f)) { morale(f, 3); return tx('«Я? Ніколи».'); }
        stress(f, 5); return tx('«Та я й не збиралася…»');
      } },
    ],
  };
}

function gym(f: Fighter): Scene {
  const peak = ovrOf(f) >= ceilingFor(f);
  return {
    line: peak ? tx('«Здається, я вичавила із себе все. Далі тільки тримати рівень».')
      : f.fatigue >= 45 ? tx('«Працюю, але під кінець тренування техніка сиплеться».')
      : tx('«Відчуваю, що ще можу додати. Що думаєте ви?»'),
    replies: [
      { label: tx('Похвалити за роботу'), apply: () => { morale(f, tender(f) ? 6 : 4); trust(f, 3); return tx('«Приємно, що це помічають».'); } },
      { label: tx('Вимагати більше'), apply: () => {
        if (tough(f)) { trust(f, 5); stress(f, 3); return tx('«Нарешті хтось не гладить по голові».'); }
        if (tender(f)) { morale(f, -5); trust(f, -4); return tx('«Я й так стараюся з усіх сил».'); }
        stress(f, 6); return tx('«Гаразд. Додам».');
      } },
    ],
  };
}

function mate(state: GameState, f: Fighter): Scene {
  const r = mateOf(state, f.id)!;
  const other = state.fighters[r.otherId];
  const hostile = ['rivals', 'enemies', 'dislike'].includes(r.kind);
  if (!hostile) return {
    line: r.kind === 'lovers' ? tx('Вона трохи червоніє. «{0}? З нею мені спокійно».', other.name)
      : r.kind === 'friendlyRivals' ? tx('«{0}? Хочу її перемогти. Але без злості».', other.name)
      : tx('«{0}? З нею легко. Тренуватися разом саме задоволення».', other.name),
    replies: [
      { label: tx('Тримайтеся разом'), apply: () => { nudge(state, f.id, other.id, { bond: 8, rivalry: 0, romance: 0 }); trust(f, 3); return tx('«Так і буде».'); } },
      { label: tx('Дружба не повинна заважати боротьбі за основу'), apply: () => {
        nudge(state, f.id, other.id, { bond: -3, rivalry: 10, romance: 0 });
        if (tough(f)) { morale(f, 4); return tx('«Не хвилюйтеся, на килимі подруг немає».'); }
        trust(f, -4); return tx('«Навіщо ви нас зіштовхуєте?»');
      } },
    ],
  };
  return {
    line: tx('«{0}? Не починайте. Вона мене дратує самою присутністю».', other.name),
    replies: [
      { label: tx('Спробуйте помиритися'), apply: () => {
        // що більше довіри, то охочіше вона прислухається
        if (Math.random() < 0.2 + trustOf(f) / 125) {
          nudge(state, f.id, other.id, { bond: 10, rivalry: -20, romance: 0 }, tx('{0} і {1} поговорили після втручання менеджера.', f.name, other.name));
          return tx('«Добре. Заради команди спробую».');
        }
        stress(f, 8); trust(f, -3); return tx('«Ні. І не просіть».');
      } },
      { label: tx('Я на твоєму боці'), apply: () => {
        trust(f, 8); trust(other, -8); nudge(state, f.id, other.id, { bond: -5, rivalry: 8, romance: 0 });
        return tx('«Я це запам’ятаю». {0} навряд чи зрадіє, коли дізнається.', other.name);
      } },
      { label: tx('Доведи все на килимі'), apply: () => {
        nudge(state, f.id, other.id, { bond: 0, rivalry: 12, romance: 0 }); morale(f, 4);
        return tx('«Із задоволенням».');
      } },
    ],
  };
}

// Тема вважається використаною, щойно її відкрили: перезавантаження вікна не дає переграти
export function startTopic(state: GameState, f: Fighter, topic: Topic): Scene {
  const used = usedTopics(state, f);
  f.talk = { when: stamp(state), topics: [...used, topic] };
  return topic === 'how' ? how(state, f) : topic === 'gym' ? gym(f) : mate(state, f);
}

// Виконує відповідь і повертає реакцію та що змінилося
export function answer(f: Fighter, reply: Reply): { text: string; changes: { label: string; d: number }[] } {
  const snap = () => [
    [tx('Довіра'), trustOf(f)], [tx('Мораль'), f.morale], [tx('Стрес'), stressOf(f)],
    [tx('Втома'), f.fatigue], [tx('Лояльність'), loyaltyOf(f)],
  ] as const;
  const before = snap();
  const text = reply.apply();
  const changes = snap().map(([label, v], i) => ({ label, d: v - before[i][1] })).filter((c) => c.d);
  return { text, changes };
}
