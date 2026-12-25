import { createFromSource } from 'fumadocs-core/search/server';
import { findPath } from 'fumadocs-core/page-tree';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

export const { staticGET: GET } = createFromSource(source, {
  buildIndex(page) {
    const path = findPath(source.getPageTree(page.locale).children, node => node.type === 'page' && node.url === page.url);
    if (!path) throw new Error(`文章未列入目录：${page.url}`);
    const breadcrumbs = path.flatMap(node => node.type === 'folder' && typeof node.name === 'string' ? [node.name] : []);
    const { title, description, structuredData } = page.data;
    return { id: page.url, url: page.url, title, description, structuredData, breadcrumbs };
  },
});
