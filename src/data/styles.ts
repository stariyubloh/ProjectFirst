export type Style = 'boxing' | 'wrestling' | 'taekwondo' | 'jiujitsu';

export const styleLabels: Record<Style, string> = {
  boxing: 'Бокс',
  wrestling: 'Боротьба',
  taekwondo: 'Тхеквондо',
  jiujitsu: 'Джиу-джитсу',
};

export const allStyles = Object.keys(styleLabels) as Style[];