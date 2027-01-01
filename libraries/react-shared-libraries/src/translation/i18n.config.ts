// SailTok is a Russian-first product: new users (no language cookie) open in
// Russian, and untranslated keys fall back to Russian. The switcher still lets
// anyone pick another language.
export const fallbackLng = 'ru';
export const languages = [
  fallbackLng,
  'en',
  'he',
  'zh',
  'fr',
  'es',
  'pt',
  'de',
  'it',
  'ja',
  'ko',
  'ar',
  'tr',
  'vi',
];

export const defaultNS = 'translation';
export const cookieName = 'i18next';
export const headerName = 'x-i18next-current-language';
