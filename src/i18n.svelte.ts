// Ключ — український текст. Якщо перекладу немає, показується оригінал.
import { en } from './i18n.en';
export type Lang = 'uk' | 'en';

const read = (): Lang => { try { return localStorage.getItem('lang') === 'en' ? 'en' : 'uk'; } catch { return 'uk'; } };
export const i18n = $state({ lang: read() });

export function setLang(lang: Lang) {
  i18n.lang = lang;
  try { localStorage.setItem('lang', lang); } catch { /* лише до перезавантаження */ }
}

export const t = (key: string, ...args: (string | number)[]) =>
  ((i18n.lang === 'en' && en[key]) || key).replace(/\{(\d)\}/g, (_, i) => String(args[+i]));
