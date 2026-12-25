import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { i18n, localized } from '@/lib/i18n';
import { site } from '@/lib/site';
import { standalonePages } from '@/lib/standalone-pages';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return i18n.languages.flatMap(lang => [
    ...Object.values(standalonePages).map(page => ({ url: new URL(localized(page.url, lang), site.url).href })),
    ...source.getPages(lang).map(page => ({ url: site.url + page.url })),
  ]);
}
