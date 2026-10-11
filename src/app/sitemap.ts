import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { site } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...source.getPages().map(page => ({ url: site.url + page.url }))];
}
