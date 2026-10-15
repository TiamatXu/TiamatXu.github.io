import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { site } from '@/lib/site';
import { standalonePages } from '@/lib/standalone-pages';

export default function sitemap(): MetadataRoute.Sitemap {
  return [...Object.values(standalonePages).map(page => ({ url: site.url + (page.url === '/' ? '' : page.url) })), ...source.getPages().map(page => ({ url: site.url + page.url }))];
}
