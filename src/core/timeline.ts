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

  // один кадр на раунд: здоров'я кожної зменшується щонайбільше один раз
  result.rounds.forEach((r, i) => {
    round = i + 1;
    const w = r.winner;
    const l = w === 0 ? 1 : 0;
    if (i > 0) for (const s of [0, 1]) stamina[s] = Math.min(100, stamina[s] + 3);

    const lines = [tx('Раунд {0}', round) + '.'];
    for (const att of [w, l] as const) {
      const def = att === 0 ? 1 : 0;
      const damage = r.damage[def];
      stamina[att] -= 2 + (100 - (att === 0 ? a : b).stats.stamina) / 10;
      if (!damage) continue;
      health[def] -= damage;
      landed[att] += damage;
      energy += damage * 0.6 - 1;
      lines.push(tx('{0}: {1}. {2} пропускає (−{3}).', names[att], pick(moves[result.styles[att]]), names[def], damage));
    }

    score[w]++;
    if (r.ko) {
      energy = 100;
      lines.push(tx('{0}: {1}! {2} падає. НОКАУТ!', names[w], pick(moves[result.styles[w]]), names[l]));
    } else {
      lines.push(tx('Гонг. Раунд {0} за бійчинею {1}.', round, names[w]));
    }
    push(lines.join(' '));
  });

  push(tx('Переможниця: {0} ({1})', names[result.winnerId === a.id ? 0 : 1], result.method));
  return frames;
}
