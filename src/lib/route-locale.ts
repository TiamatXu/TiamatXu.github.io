import { notFound } from 'next/navigation';
import type { Locale } from './i18n';

export type LocaleProps = { params: Promise<{ lang: string }> };

export function routeLocale({ lang }: { lang: string }): Locale {
  if (lang !== 'zh' && lang !== 'en') notFound();
  return lang;
}
