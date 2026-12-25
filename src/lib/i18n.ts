import { defineI18n } from 'fumadocs-core/i18n';

export const i18n = defineI18n({
  defaultLanguage: 'zh',
  languages: ['zh', 'en'],
  hideLocale: 'default-locale',
});

export type Locale = typeof i18n.languages[number];

export function splitPath(path: string): { lang: Locale; path: string } {
  const [, prefix, ...rest] = path.split('/');
  return prefix === 'en' || prefix === 'zh'
    ? { lang: prefix, path: '/' + rest.join('/') }
    : { lang: 'zh', path };
}

export function localized(href: string, lang: Locale) {
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  const [path] = href.split(/[?#]/);
  const base = splitPath(path).path;
  return (lang === 'en' ? '/en' + (base === '/' ? '' : base) : base) + href.slice(path.length);
}

export function alternates(url: string, lang: Locale) {
  return {
    canonical: localized(url, lang),
    languages: { 'zh-CN': localized(url, 'zh'), en: localized(url, 'en') },
  };
}
