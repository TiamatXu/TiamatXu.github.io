import assert from 'node:assert/strict';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import { filesIn } from './content-utils';
import baseline from '../tasks/migration-baseline.json';
import { checkSection, sectionCount, sectionPageCount } from './check-sections';
import { i18n, localized, splitPath } from '../src/lib/i18n';
import { activeSection, site } from '../src/lib/site';
import { standalonePages } from '../src/lib/standalone-pages';

const base = new URL(process.env.SITE_CHECK_URL ?? 'http://127.0.0.1:3000');
const articleFiles = filesIn('content/docs', '.mdx');
function articleRoute(path: string) {
  return ('/notes/' + path.replace(/^content\/docs\//, '').replace(/(?:\.en)?\.mdx$/, '').replace(/(^|\/)index$/, '')).replace(/\/$/, '');
}
const containers = new Map(baseline.pages.map(page => [articleRoute(page.path), page.containers]));
const translated = new Set(articleFiles.filter(path => path.endsWith('.en.mdx')).map(articleRoute));
const originals = new Set([...Object.values(standalonePages).map(page => page.url), ...articleFiles.map(articleRoute)]);
const routes = new Set(i18n.languages.flatMap(lang => [...originals].map(path => localized(path, lang))));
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
  return fetch(new URL(path, base), { method, redirect: 'manual', signal: AbortSignal.timeout(10000) });
}

for (const route of routes) {
  const response = await request(route);
  assert.equal(response.status, 200, `${route}: HTTP ${response.status}`);
  assert.match(response.headers.get('content-type') ?? '', /text\/html/, route);
  const html = await response.text();
  const { path, lang } = splitPath(route);
  const standalone = Object.values(standalonePages).find(page => page.url === path);
  assert.ok(html.includes(`<html lang="${lang === 'en' ? 'en' : 'zh-CN'}"`), route);
  assert.match(html, /<link rel="icon" href="\/favicon\.ico" type="image\/x-icon"/, route);
  assert.match(html, /<link rel="apple-touch-icon" href="\/logo\.png"/, route);
  assert.match(html, /<a class="site-wordmark" aria-label="Tiamat"[^>]*><picture><source [^>]*prefers-reduced-motion[^>]*logo\.png"\/><img src="\/logo\.svg"[^>]*alt=""/, route);
  const section = activeSection(route, lang);
  const crumb = html.match(/<a class="site-section" href="([^"]+)">([^<]+)<\/a>/);
  assert.deepEqual(crumb?.slice(1), section && [section.url, section.text], `${route}: incorrect section in header`);
  for (const alt of i18n.languages) {
    const tag = alt === 'en' ? 'en' : 'zh-CN';
    const url = html.match(new RegExp(`<link rel="alternate" hrefLang="${tag}" href="([^"]+)"`))?.[1];
    assert.ok(url && new URL(url).href === new URL(localized(path, alt), site.url).href, `${route}: missing alternate ${tag}`);
  }
  if (standalone) {
    assert.doesNotMatch(html, /id="(?:nd-notebook-layout|nd-sidebar|nd-page)"/, `${route}: standalone page is inside the document layout`);
    if (path === '/') {
      assert.match(html, /<source [^>]*prefers-reduced-motion[^>]*logo\.webp"\/><img src="\/logo\.svg"/, route);
      const directory = html.match(/<section id="sitemap"[^>]*>([\s\S]*?)<\/div><\/section>/)?.[1];
      assert.ok(directory, `${route}: missing site directory`);
      assert.equal(directory.match(/<h3>/g)?.length, 6, route);
      for (const [, href, body] of directory.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
        assert.equal(body.includes('<svg'), href.startsWith('https://'), `${route}: external link arrow on ${href}`);
      }
    }
    if (path !== '/') assert.match(html, /data-page-kind="standalone"/, `${route}: missing standalone page content`);
    if (lang === 'zh' && standalone.body) assert.ok(html.includes(`<p>${standalone.body}</p>`), `${route}: missing original page body`);
  } else {
    assert.match(html, /id="nd-notebook-layout"/, `${route}: article lost its Fumadocs layout`);
    checkSection(route, html);
    const expected = containers.get(path);
    assert.ok(expected, route);
    const folds = expected.filter(item => item.type === 'details').length;
    const groups = expected.filter(item => item.type === 'code-group').length;
    assert.equal(html.match(/\bdata-accordion-value="/g)?.length ?? 0, folds, `${route}: Fumadocs accordions`);
    assert.equal(html.match(/role="tablist"/g)?.length ?? 0, groups, `${route}: Fumadocs code groups`);
    assert.equal(html.match(/style="--callout-color:/g)?.length ?? 0, expected.length - folds - groups, `${route}: Fumadocs callouts`);
    assert.equal(html.includes('class="translation-notice"'), lang === 'en' && !translated.has(path), `${route}: translation status`);
  }
  assert.match(html, lang === 'en' ? /aria-label="Main navigation"/ : /aria-label="主导航"/, `${route}: shared site navigation missing`);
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

function headingIds(route: string) {
  const { html } = documents.get(route)!;
  return [...html.matchAll(/<h[2-6]\b[^>]*\bid="([^"]+)"/g)].map(match => decode(match[1]));
}
for (const route of translated) {
  assert.deepEqual(headingIds(localized(route, 'en')), headingIds(route), `${route}: language switch loses heading anchors`);
}

for (const [route, { html }] of documents) {
  const destinations = new Set<string>();
  outgoing.set(route, destinations);
  for (const tag of html.matchAll(/<(a|img|link|script)\b[^>]*>/gi)) {
    if (/rel="(?:canonical|alternate)"/.test(tag[0])) continue;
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
    if (splitPath(path).lang !== splitPath(route).lang) errors.push(`${route}: link changes locale ${href}`);
    destinations.add(path);
    if (url.hash.length > 1) {
      anchors++;
      const id = decodeURIComponent(url.hash.slice(1));
      if (!target.ids.has(id)) errors.push(`${route}: missing rendered anchor ${href}`);
    }
  }
}
const reached = new Set(i18n.languages.map(lang => localized('/', lang)));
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
for (const lang of i18n.languages) for (const query of ['RAG', '检索']) {
  const client = staticClient({ from: new URL('/api/search.json', base).href, locale: lang });
  const results = await client.search(query);
  assert.ok(Array.isArray(results) && results.length > 0, `search ${query}: no results`);
  for (const result of results) {
    const url = new URL(result.url, base);
    const target = documents.get(url.pathname);
    assert.ok(target && url.origin === base.origin && splitPath(url.pathname).lang === lang, `search ${query}: invalid result ${result.url}`);
    if (url.hash) assert.ok(target.ids.has(decodeURIComponent(url.hash.slice(1))), `search ${query}: missing anchor ${result.url}`);
  }
  searches.push(`${lang}/${query} (${results.length} results)`);
}
const sitemapResponse = await request('/sitemap.xml');
assert.equal(sitemapResponse.status, 200);
const sitemap = new Set([...(await sitemapResponse.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(match => decode(match[1])));
assert.deepEqual(sitemap, new Set([...routes].map(route => new URL(route, site.url).href)));
const robotsResponse = await request('/robots.txt');
assert.equal(robotsResponse.status, 200);
assert.match(await robotsResponse.text(), new RegExp(`Sitemap: ${site.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/sitemap.xml`));
const removedRoutes = baseline.pages.filter(page => page.removed)
  .flatMap(page => i18n.languages.map(lang => localized(articleRoute(page.path), lang)));
for (const route of removedRoutes) {
  assert.equal((await request(route)).status, 404, `${route}: deleted article still served`);
}
console.log(`PASS removed: ${removedRoutes.length} former article URLs return 404.`);
assert.equal((await request('/notes/__migration_missing__')).status, 404);
assert.equal((await request('/notes')).status, 404);
assert.equal((await request('/en/notes/__missing__')).status, 404);
const prefixed = await request('/zh/notes/ai/agent/introduction');
if (process.env.PAGES_BUILD === '1') assert.equal(prefixed.status, 404);
else assert.equal(prefixed.headers.get('location'), '/notes/ai/agent/introduction');

console.log(`PASS rendered: ${documents.size} pages, ${links} internal links, ${anchors} anchors, ${assets.size} local assets; all HTTP targets resolve.`);
console.log('PASS containers: Fumadocs accordions, code groups and callouts match each original article in both languages.');
console.log(`PASS locales: ${translated.size} English translations with matching heading IDs, ${originals.size - Object.keys(standalonePages).length - translated.size} explicit Chinese originals, same-language page links, canonical URLs and alternates.`);
console.log(`PASS navigation: ${reached.size}/${routes.size} pages reachable from the homepage.`);
console.log(`PASS layouts: ${i18n.languages.length * Object.keys(standalonePages).length} standalone React pages without document rails; ${i18n.languages.length * (originals.size - Object.keys(standalonePages).length)} Fumadocs article/index pages; shared navigation on every page.`);
console.log(`PASS sections: ${sectionCount} isolated directories, ${sectionPageCount} articles with scoped sidebars and pagination, ${originals.size - Object.keys(standalonePages).length - sectionPageCount} articles without either per language.`);
console.log(`PASS endpoints: search ${searches.join(', ')}, sitemap ${sitemap.size} URLs, robots, missing-page 404.`);
