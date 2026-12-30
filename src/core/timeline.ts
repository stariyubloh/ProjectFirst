import { t as tx } from '../i18n.svelte';
import type { Fighter } from './types';
import type { FightResult } from './fight';
import type { Style } from '../data/styles';

// Один кадр бою. Пари значень завжди у порядку [a, b].
export type Frame = {
  round: number;
  text: string;
  health: [number, number];
  stamina: [number, number];
  dominance: [number, number];
  energy: number;
  score: [number, number];
};

const moves: Record<Style, string[]> = {
  boxing: [tx('джеб у голову'), tx('хук зліва'), tx('аперкот'), tx('серія по корпусу')],
  wrestling: [tx('прохід у ноги'), tx('кидок через стегно'), tx('тейкдаун'), tx('тиск у партері')],
  taekwondo: [tx('удар ногою з розвороту'), tx('високий кік'), tx('боковий удар ногою'), tx('стрибковий удар')],
  jiujitsu: [tx('важіль ліктя'), tx('задушливий прийом'), tx('перехід у маунт'), tx('трикутник ногами')],
  muaitai: [tx('удар коліном'), tx('лоу-кік'), tx('удар ліктем'), tx('клінч і коліно')],
  karate: [tx('гяку-цукі'), tx('маваші-гері'), tx('удар ребром долоні'), tx('швидка контратака')],
  judo: [tx('іппон-сеой-наге'), tx('підсічка'), tx('утримання на татамі'), tx('больовий на руку')],
};

const EXCHANGES = 6; // обмінів ударами в раунді
const DAMAGE_SCALE = 0.6; // бій буває до 9 раундів, тож удари знімають менше здоров'я

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

// Кадри лише показують уже вирішений бій: переможниць раундів і нокаут задає simulateFight
export function buildTimeline(a: Fighter, b: Fighter, result: FightResult): Frame[] {
  const names = [a.name, b.name];
  const health: [number, number] = [100, 100];
  const stamina: [number, number] = [clamp(100 - a.fatigue / 2), clamp(100 - b.fatigue / 2)];
  const landed: [number, number] = [0, 0];
  const score: [number, number] = [0, 0];
  let energy = 30;
  let round = 1;
  const frames: Frame[] = [];

  const push = (text: string) => {
    const total = landed[0] + landed[1];
    frames.push({
      round,
      text,
      health: [clamp(health[0]), clamp(health[1])],
      stamina: [clamp(stamina[0]), clamp(stamina[1])],
      dominance: total
        ? [clamp((landed[0] / total) * 100), clamp((landed[1] / total) * 100)]
        : [0, 0],
      energy: clamp(energy),
      score: [score[0], score[1]],
    });
  };

  push(tx('Бій починається!'));

  result.rounds.forEach((r, i) => {
    round = i + 1;
    const w = r.winner;
    const l = w === 0 ? 1 : 0;

    // відпочинок між раундами
    if (i > 0) {
      for (const s of [0, 1]) stamina[s] = Math.min(100, stamina[s] + 8);
    }
    push(tx('Раунд {0}', round));

    // переможниця раунду влучає частіше: 4 або 5 разів із 6
    const hits = r.gap > 14 ? 5 : 4;
    const order = Array.from({ length: EXCHANGES }, (_, n) => (n < hits ? w : l))
      .sort(() => Math.random() - 0.5);

    for (const att of order) {
      const def = att === 0 ? 1 : 0;
      const fighter = att === 0 ? a : b;
      const damage = ((att === w ? 5 : 3) + Math.random() * 4) * DAMAGE_SCALE;

      // без нокауту здоров'я не опускається до нуля
      health[def] = Math.max(8, health[def] - damage);
      stamina[att] -= 2 + (100 - fighter.stats.stamina) / 25;
      stamina[def] -= 1;
      landed[att] += damage;
      energy += damage * 0.8 - 2;

      push(tx('{0}: {1}. {2} пропускає (−{3}).', names[att], pick(moves[result.styles[att]]), names[def], Math.round(damage)));
    }

    score[w]++;
    if (r.ko) {
      health[l] = 0;
      landed[w] += 25;
      energy = 100;
      push(tx('{0}: {1}! {2} падає. НОКАУТ!', names[w], pick(moves[result.styles[w]]), names[l]));
    } else {
      push(tx('Гонг. Раунд {0} за бійчинею {1}.', round, names[w]));
    }
  });

  push(tx('Переможниця: {0} ({1})', names[result.winnerId === a.id ? 0 : 1], result.method));
  return frames;
}
