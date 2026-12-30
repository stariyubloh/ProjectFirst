// Ключ — український текст. Якщо перекладу немає, показується оригінал.
import { en } from './i18n.en';
export type Lang = 'uk' | 'en';

const read = (): Lang => { try { return localStorage.getItem('lang') === 'en' ? 'en' : 'uk'; } catch { return 'uk'; } };
export const i18n = $state({ lang: read() });

export function setLang(lang: Lang) {
  if (lang === i18n.lang) return;
  try {
    localStorage.setItem('lang', lang);
    location.reload();   // тексти в даних (архетипи, стилі, стосунки) обчислюються один раз при завантаженні
  } catch {
    i18n.lang = lang;
  }
}

export const t = (key: string, ...args: (string | number)[]) =>
  ((i18n.lang === 'en' && en[key]) || key).replace(/\{(\d)\}/g, (_, i) => String(args[+i]));
