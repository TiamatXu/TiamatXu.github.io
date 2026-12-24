import assert from 'node:assert/strict';
import { filesIn } from './content-utils';
import { checkSection, sectionCount, sectionPageCount } from './check-sections';
import { site } from '../src/lib/site';
import { standalonePages } from '../src/lib/standalone-pages';

const base = new URL(process.env.SITE_CHECK_URL ?? 'http://127.0.0.1:3000');
const routes = new Set<string>([...Object.values(standalonePages).map(page => page.url), ...filesIn('content/docs', '.mdx').map(path =>
  ('/notes/' + path.replace(/^content\/docs\//, '').replace(/\.mdx$/, '').replace(/(^|\/)index$/, '')).replace(/\/$/, ''),
)]);
const documents = new Map<string, { html: string; ids: Set<string> }>();
const outgoing = new Map<string, Set<string>>();
const assets = new Set<string>();
const errors: string[] = [];
let links = 0;
let anchors = 0;

function decode(value: string) {
  return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#(?:x([\da-f]+)|(\d+));/gi,
    (_, hex: string, decimal: string) => String.fromCodePoint(parseInt(hex ?? decimal, hex ? 16 : 10)));
}

async function request(path: string, method = 'GET') {
  return fetch(new URL(path, base), { method, signal: AbortSignal.timeout(10000) });
}

for (const route of routes) {
  const response = await request(route);
  assert.equal(response.status, 200, `${route}: HTTP ${response.status}`);
  assert.match(response.headers.get('content-type') ?? '', /text\/html/, route);
  const html = await response.text();
  const standalone = Object.values(standalonePages).find(page => page.url === route);
  if (standalone) {
    assert.doesNotMatch(html, /id="(?:nd-notebook-layout|nd-sidebar|nd-page)"/, `${route}: standalone page is inside the document layout`);
    if (route !== '/') assert.match(html, /data-page-kind="standalone"/, `${route}: missing standalone page content`);
    if (standalone.body) assert.ok(html.includes(`<p>${standalone.body}</p>`), `${route}: missing original page body`);
  } else {
    assert.match(html, /id="nd-notebook-layout"/, `${route}: article lost its Fumadocs layout`);
    checkSection(route, html);
  }
  assert.match(html, /aria-label="主导航"/, `${route}: shared site navigation missing`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, `${route}: missing canonical URL`);
  assert.equal(new URL(canonical).href, new URL(route, site.url).href, `${route}: incorrect canonical URL`);
  assert.equal(html.match(/<h1\b/g)?.length, 1, `${route}: expected one page title`);
  if (route === '/notes/memo/introduction') {
    assert.match(html, /最后更新于/);
    assert.doesNotMatch(html, /id="nd-toc"|data-toc-popover|\/edit\/master\/content\/docs\//);
  }
  const ids = new Set([...html.matchAll(/<[a-z][^>]*\bid="([^"]+)"[^>]*>/gi)].map(match => decode(match[1])));
  documents.set(route, { html, ids });
}

for (const [route, { html }] of documents) {
  const destinations = new Set<string>();
  outgoing.set(route, destinations);
  for (const tag of html.matchAll(/<(a|img|link|script)\b[^>]*>/gi)) {
    if (tag[0].includes('rel="canonical"')) continue;
    const attribute = tag[1].toLowerCase() === 'img' || tag[1].toLowerCase() === 'script' ? 'src' : 'href';
    const value = tag[0].match(new RegExp(`\\b${attribute}="([^"]*)"`, 'i'))?.[1];
    if (!value) continue;
    const href = decode(value);
    if (/^(?:mailto:|tel:|data:|javascript:)/.test(href)) continue;
    const url = new URL(href, new URL(route, base));
    if (url.origin !== base.origin && url.origin !== site.url) continue;
    const path = decodeURIComponent(url.pathname).replace(/\/$/, '') || '/';
    if (tag[1].toLowerCase() !== 'a') { assets.add(url.pathname + url.search); continue; }
    links++;
    const target = documents.get(path);
    if (!target) { errors.push(`${route}: missing rendered link ${href}`); continue; }
    destinations.add(path);
    if (url.hash.length > 1) {
      anchors++;
      const id = decodeURIComponent(url.hash.slice(1));
      if (!target.ids.has(id)) errors.push(`${route}: missing rendered anchor ${href}`);
    }
  }
}
const reached = new Set(['/']);
for (const page of reached) {
  for (const next of outgoing.get(page)!) reached.add(next);
}
for (const page of routes) if (!reached.has(page)) errors.push(`${page}: unreachable from the homepage`);
assert.deepEqual(errors, [], errors.join('\n'));
for (const asset of assets) {
  const response = await request(asset, 'HEAD');
  assert.equal(response.status, 200, `${asset}: HTTP ${response.status}`);
}

const searches: string[] = [];
for (const query of ['RAG', '检索']) {
  const response = await request('/api/search?query=' + encodeURIComponent(query));
  assert.equal(response.status, 200, `search ${query}: HTTP ${response.status}`);
  const results = await response.json() as { url: string }[];
  assert.ok(Array.isArray(results) && results.length > 0, `search ${query}: no results`);
  for (const result of results) {
    const url = new URL(result.url, base);
    const target = documents.get(url.pathname);
    assert.ok(target && url.origin === base.origin, `search ${query}: invalid result ${result.url}`);
    if (url.hash) assert.ok(target.ids.has(decodeURIComponent(url.hash.slice(1))), `search ${query}: missing anchor ${result.url}`);
  }
  searches.push(`${query} (${results.length} results)`);
}
const sitemapResponse = await request('/sitemap.xml');
assert.equal(sitemapResponse.status, 200);
const sitemap = new Set([...(await sitemapResponse.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => decode(match[1])));
assert.deepEqual(sitemap, new Set([...routes].map(route => site.url + (route === '/' ? '' : route))));
const robotsResponse = await request('/robots.txt');
assert.equal(robotsResponse.status, 200);
assert.match(await robotsResponse.text(), new RegExp(`Sitemap: ${site.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/sitemap.xml`));
assert.equal((await request('/notes/__migration_missing__')).status, 404);
assert.equal((await request('/notes')).status, 404);

console.log(`PASS rendered: ${documents.size} pages, ${links} internal links, ${anchors} anchors, ${assets.size} local assets; all HTTP targets resolve.`);
console.log(`PASS navigation: ${reached.size}/${routes.size} pages reachable from the homepage.`);
console.log(`PASS layouts: ${Object.keys(standalonePages).length} standalone React pages without document rails; ${routes.size - Object.keys(standalonePages).length} Fumadocs article/index pages; shared navigation on every page.`);
console.log(`PASS sections: ${sectionCount} isolated directories, ${sectionPageCount} articles with scoped sidebars and pagination, ${routes.size - Object.keys(standalonePages).length - sectionPageCount} articles without either.`);
console.log(`PASS endpoints: search ${searches.join(', ')}, sitemap ${sitemap.size} URLs, robots, missing-page 404.`);
