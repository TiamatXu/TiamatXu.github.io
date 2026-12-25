import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { getTableOfContents } from 'fumadocs-core/content/toc';
import { navigationLinks, site } from '../src/lib/site';
import { standalonePages } from '../src/lib/standalone-pages';
import { filesIn, parseContent, readMdx, walk } from './content-utils';

const paths = filesIn('content/docs', '.mdx');
const routes = new Map(paths.map((path) => {
  const url = (path.endsWith('.en.mdx') ? '/en/notes/' : '/notes/') + path.replace(/^content\/docs\//, '').replace(/(?:\.en)?\.mdx$/, '').replace(/(^|\/)index$/, '');
  return [url.replace(/\/$/, '') || '/', { path, ...readMdx(path) }];
}));
for (const page of Object.values(standalonePages)) routes.set(page.url, { path: page.file, ...parseContent(page.body) });
let links = 0;
let images = 0;
const errors: string[] = [];

function check(href: string, current: string, location: string, image = false) {
  const url = new URL(href, site.url + current);
  if (url.origin !== site.url) return;
  const pathname = decodeURIComponent(url.pathname).replace(/\/$/, '') || '/';
  const target = routes.get(pathname);
  if (image) images++; else links++;
  if (!target && !existsSync('public' + pathname)) { errors.push(`${location}: missing target ${href}`); return; }
  if (!target || !url.hash) return;
  const id = decodeURIComponent(url.hash.slice(1));
  const anchors = new Set(getTableOfContents(target.content).map((item) => decodeURIComponent(item.url.slice(1))));
  walk(target.tree, (node) => {
    const explicit = node.attributes?.find((attribute) => attribute.name === 'id')?.value;
    if (typeof explicit === 'string') anchors.add(explicit);
  });
  if (!anchors.has(id)) errors.push(`${location}: missing anchor ${href}`);
}

for (const [url, page] of routes) {
  walk(page.tree, (node) => {
    const location = `${page.path}:${node.position?.start.line ?? 1}`;
    if (node.type === 'link' || node.type === 'definition' || node.type === 'image') check(node.url!, url, location, node.type === 'image');
    for (const attr of node.attributes ?? []) {
      if ((attr.name === 'href' || attr.name === 'src') && typeof attr.value === 'string') check(attr.value, url, location, attr.name === 'src');
    }
  });
}
for (const item of navigationLinks()) check(item.url, '/', 'navigation');
for (const path of filesIn('content/docs', '.json')) {
  const meta = JSON.parse(readFileSync(path, 'utf8'));
  for (const page of meta.pages ?? []) {
    if (typeof page !== 'string' || page.startsWith('---') || page === '...') continue;
    const link = page.match(/^\[[^\]]+\]\(([^)]+)\)$/);
    if (link) {
      check(link[1], '/', path);
      continue;
    }
    const value = page.replace(/^!/, '');
    const dir = path.replace(/\/meta(?:\.en)?\.json$/, '');
    assert.ok(existsSync(`${dir}/${value}.mdx`) || existsSync(`${dir}/${value}/meta.json`), `${path}: missing sidebar entry ${page}`);
  }
}
assert.deepEqual(errors, [], errors.join('\n'));
console.log(`PASS links: ${routes.size} source pages, ${links} internal links/navigation entries, ${images} local images; all targets and anchors resolve.`);
