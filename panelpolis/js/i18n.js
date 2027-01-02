// Panelpolis – nyelvek. Csak a választott nyelv fájlja töltődik be.
export const LANGS = [['hu', 'Magyar'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português'], ['ru', 'Русский'], ['zh', '中文']];
export const READY = ['hu'];
let D = {};
export let lang = 'hu';
export async function setLang(l) { D = (await import(`./i18n/${l}.js`)).default; lang = l; document.documentElement.lang = l; }
export function t(k, p) {
  let s = D[k];
  if (s == null) return k;
  if (p && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (m, a) => (p[a] ?? m));
  return s;
}
