import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getSlugs } from 'fumadocs-core/source';
import { localized, splitPath } from '../src/lib/i18n';
import { filesIn } from './content-utils';

const directories = ['memo', 'linux', 'ai/rag', 'ai/agent', 'ai/trends', 'doc-site', 'todo'];
const sections = directories.map(directory => {
  const prefix = '/notes/' + directory + '/';
  const meta = JSON.parse(readFileSync(`content/docs/${directory}/meta.json`, 'utf8'));
  assert.equal(meta.root, true, `${directory}: missing section root`);
  const entries: string[] = meta.pages;
  const groups = entries.filter(item => item.startsWith('---') && !item.startsWith('---['))
    .map(item => item.slice(3, -3));
  const pages = entries.filter(item => !item.startsWith('---')).map(item =>
    item.match(/^\[[^\]]+\]\(([^)]+)\)$/)?.[1] ?? prefix + item);
  const files = filesIn('content/docs/' + directory, '.mdx').filter(path => !path.endsWith('.en.mdx'));
  const expected = files.map(path => '/notes/' + getSlugs(path.slice('content/docs/'.length)).join('/'));
  assert.deepEqual([...pages].sort(), expected.sort(), `${directory}: missing, duplicate or unrelated article`);
  const enMeta = JSON.parse(readFileSync(`content/docs/${directory}/meta.en.json`, 'utf8'));
  assert.equal(enMeta.root, true, directory);
  const englishGroups = (enMeta.pages as string[]).filter(item => item.startsWith('---') && !item.startsWith('---['))
    .map(item => item.slice(3, -3));
  return { prefix, pages, groups, englishGroups };
});

function links(html: string) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(match => match[1]);
}

export function checkSection(route: string, html: string) {
  const { lang, path } = splitPath(route);
  const section = sections.find(item => path.startsWith(item.prefix));
  const sidebar = html.match(/<aside\b[^>]*id="nd-sidebar"[^>]*>([\s\S]*?)<\/aside>/)?.[1];
  const pagination = html.match(/<div[^>]*aria-label="(?:栏目翻页|Section pagination)"[^>]*>([\s\S]*?)<\/article>/)?.[1];
  const header = html.match(/<header\b[^>]*id="nd-subnav"[^>]*>([\s\S]*?)<\/header>/)?.[1];
  assert.ok(header, `${route}: missing content navigation`);
  assert.doesNotMatch(header, /data-search/, `${route}: search is still in the content header`);
  assert.doesNotMatch(html, /返回全部分区|Back to all sections/, route);
  if (!section) {
    assert.equal(sidebar, undefined, `${route}: unexpected article sidebar`);
    assert.equal(pagination, undefined, `${route}: unexpected article pagination`);
    assert.doesNotMatch(html, /docs-sidebar-(?:collapse|open|panel)|section-select|\bdata-search(?:-full)?="/, route);
    return;
  }
  assert.ok(sidebar, `${route}: missing sidebar`);
  assert.match(header, /site-brand"[\s\S]*?site-section"[\s\S]*?docs-sidebar-collapse"[\s\S]*?desktop-navigation"/, route);
  assert.doesNotMatch(sidebar, /aria-controls="nd-sidebar"/, route);
  assert.equal(html.match(/\bdata-search-full="/g)?.length, 1, `${route}: missing or duplicate search`);
  assert.match(sidebar, /section-select"[\s\S]*?data-search-full="/, `${route}: expected section switcher before search`);
  const pages = section.pages.map(url => localized(url, lang));
  assert.deepEqual(links(sidebar), pages, `${route}: wrong sidebar order or section`);
  const groups = [...sidebar.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(match => match[1]);
  assert.deepEqual(groups, lang === 'en' ? section.englishGroups : section.groups, `${route}: wrong sidebar headings`);
  const active = [...sidebar.matchAll(/<a\b[^>]*data-active="true"[^>]*>/g)].map(match => match[0]);
  assert.deepEqual(links(active.join('')), [route], `${route}: incorrect active page`);
  const index = pages.indexOf(route);
  assert.ok(index >= 0, `${route}: not in section`);
  const footerDisabled = ['/notes/memo/introduction', '/notes/memo/exam-tutorial'].includes(path);
  const neighbours = [pages[index - 1], pages[index + 1]].filter(Boolean);
  assert.deepEqual(links(pagination ?? ''), footerDisabled ? [] : neighbours, `${route}: invalid pagination`);
}

export const sectionCount = sections.length;
export const sectionPageCount = sections.reduce((sum, item) => sum + item.pages.length, 0);
