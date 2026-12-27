export type Style =
  | 'boxing' | 'wrestling' | 'taekwondo' | 'jiujitsu'
  | 'muaitai' | 'karate' | 'judo';

export const styleLabels: Record<Style, string> = {
  boxing: 'Бокс',
  wrestling: 'Боротьба',
  taekwondo: 'Тхеквондо',
  jiujitsu: 'Джиу-джитсу',
  muaitai: 'Муай-тай',
  karate: 'Карате',
  judo: 'Дзюдо',
};

export const allStyles = Object.keys(styleLabels) as Style[];


export const beats: Record<Style, Style[]> = {
  wrestling: ['jiujitsu', 'judo'],
  jiujitsu:  ['boxing', 'karate'],
  boxing:    ['taekwondo', 'karate'],
  taekwondo: ['wrestling', 'judo'],
  muaitai:   ['boxing', 'taekwondo'],
  karate:    ['wrestling', 'muaitai'],
  judo:      ['muaitai', 'jiujitsu'],
};

export const STYLE_BONUS = 0.1;

export function styleModifier(mine: Style, theirs: Style): number {
  if (beats[mine].includes(theirs)) return STYLE_BONUS;
  if (beats[theirs].includes(mine)) return -STYLE_BONUS;
  return 0;
}

// Підказка в інтерфейсі будується сама зі списку beats
export const matchupLines: string[] = allStyles.flatMap((s) =>
  beats[s].length
    ? [`${styleLabels[s]} сильніший за: ${beats[s].map((x) => styleLabels[x]).join(', ')}`]
    : [],
);