// SailTok serves a worldwide audience, so every bundled locale is offered in the
// switcher. The three primary languages (Russian, English, Romanian) are fully
// translated and listed first. New users (no language cookie) open in Russian,
// and any untranslated key falls back to Russian. ka_ge is intentionally left
// out for now: its bundle is only ~40% translated and would read as broken.
export const fallbackLng = 'ru';
export const languages = [
  fallbackLng,
  'en',
  'ro',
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
  'bn',
];

export const defaultNS = 'translation';
export const cookieName = 'i18next';
export const headerName = 'x-i18next-current-language';
