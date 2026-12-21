export type Style = 'boxing' | 'wrestling' | 'taekwondo' | 'jiujitsu' |'muaitai'|'karate'|'judo';

export const styleLabels: Record<Style, string> = {
  boxing: 'Бокс',
  wrestling: 'Боротьба',
  taekwondo: 'Тхеквондо',
  jiujitsu: 'Джиу-джитсу',
  muaitai: 'Муай-тай',
  karate: 'Карате',
  judo: 'Дзюдо'
};

export const allStyles = Object.keys(styleLabels) as Style[];


export const beats: Record<Style, Style> = {
  wrestling: 'jiujitsu',
  jiujitsu: 'boxing',
  boxing: 'taekwondo',
  taekwondo: 'wrestling',
  muaitai: 'boxing',
  karate:'wrestling',
  judo:'boxing'
};


export const STYLE_BONUS = 0.1;

export function styleModifier(mine: Style, theirs: Style): number {
  if (beats[mine] === theirs) return STYLE_BONUS;
  if (beats[theirs] === mine) return -STYLE_BONUS;
  return 0;
}


export const matchupLines: string[] = [
  ...(Object.keys(beats) as Style[]).map((s) => `${styleLabels[s]} сильніший за ${styleLabels[beats[s]]}`),
  'Бокс ↔ Боротьба і Джиу-джитсу ↔ Тхеквондо: рівні',
];