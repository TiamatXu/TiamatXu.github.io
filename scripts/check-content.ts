import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { filesIn, readMdx, parseContent, proseFingerprint, codeFingerprints, sha256, walk, assertReactContent, type ContentNode } from './content-utils';
import { standalonePages } from '../src/lib/standalone-pages';
import baseline from '../tasks/migration-baseline.json';
import adaptations from '../tasks/migration-adaptations.json';
const { assets, ...articles } = adaptations;

let blocks = 0;
let images = 0;
let containers = 0;
let removed = 0;
for (const entry of baseline.pages) {
  if (entry.removed) {
    assert.ok(!existsSync(entry.path), `${entry.path}: deleted page still present`);
    removed++;
    continue;
  }
  const standalone = Object.values(standalonePages).find(page => page.originalContent === entry.path);
  if (standalone) {
    assert.ok(existsSync(standalone.file), `${entry.path}: missing standalone React route`);
    assert.ok(!existsSync(entry.path), `${entry.path}: standalone page still has an MDX wrapper`);
  }
  const { data, tree }: { data: Record<string, unknown>; tree: ContentNode } = standalone
    ? { data: { ...standalone.metadata, title: standalone.title }, tree: parseContent(standalone.body).tree }
    : readMdx(entry.path);
  const adaptation = (articles as Record<string, { proseSha256: string; codes: { language: string; sha256: string }[] }>)[entry.path];
  assertReactContent(tree, entry.path);
  assert.ok(typeof data.title === 'string' && data.title.trim(), `${entry.path}: missing title`);
  for (const [key, value] of Object.entries(entry.metadata)) assert.deepEqual(data[key], value, `${entry.path}: metadata ${key} changed`);
  assert.equal(proseFingerprint(tree), adaptation?.proseSha256 ?? entry.proseSha256, `${entry.path}: original prose changed`);
  const codes = codeFingerprints(tree);
  assert.deepEqual(codes, adaptation?.codes ?? entry.codes, `${entry.path}: code blocks changed`);
  blocks += codes.length;
  const imageUrls: string[] = [];
  const actualContainers: { type: string; title: string }[] = [];
  walk(tree, (node) => {
    assert.ok(node.type !== 'html', `${entry.path}: unconverted HTML`);
    if (node.type === 'text') assert.ok(!/^\s*:{3,}/m.test(node.value ?? ''), `${entry.path}: unconverted container`);
    if (node.type === 'image') imageUrls.push(node.url!);
    if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') return;
    assert.ok(node.name !== 'script' && !node.name?.endsWith('.vue'), `${entry.path}: Vue markup`);
    const attribute = (key: string) => node.attributes?.find((item) => item.name === key)?.value;
    if (node.name === 'img') imageUrls.push(String(attribute('src')));
    if (node.name === 'Callout') actualContainers.push({ type: String(attribute('type')), title: String(attribute('title')) });
    if (node.name === 'Accordion') actualContainers.push({ type: 'details', title: String(attribute('title')) });
    if (node.name === 'Tabs') actualContainers.push({ type: 'code-group', title: '' });
  });
  const expected = entry.containers.map((item) => ({ ...item, type: item.type === 'tip' ? 'idea' : item.type }));
  assert.deepEqual(actualContainers, expected, `${entry.path}: container content or order changed`);
  assert.deepEqual(imageUrls.sort(), [...entry.images].sort(), `${entry.path}: images changed`);
  containers += actualContainers.length;
  images += imageUrls.length;
}

const allFiles = filesIn('content/docs', '.mdx');
const mdxFiles = allFiles.filter(path => !path.endsWith('.en.mdx'));
const englishFiles = allFiles.filter(path => path.endsWith('.en.mdx'));
for (const file of englishFiles) {
  const original = file.replace(/\.en\.mdx$/, '.mdx');
  assert.ok(mdxFiles.includes(original), `${file}: translation has no source document`);
  const english = readMdx(file);
  assertReactContent(english.tree, file);
  assert.ok(english.data.title && !english.data.page, file);
  const structure = (tree: ContentNode) => {
    const items: string[] = [];
    walk(tree, node => {
      if (node.type === 'link') items.push(node.url!);
      if (node.type === 'code') items.push('code:' + node.lang);
      if (node.name === 'img') items.push(String(node.attributes?.find(attr => attr.name === 'src')?.value));
      if (node.name && ['Accordion', 'Tabs', 'Callout'].includes(node.name)) items.push(node.name);
    });
    return items;
  };
  assert.deepEqual(structure(english.tree), structure(readMdx(original).tree), file);
}
console.log(`PASS translations: ${englishFiles.length} English articles retain links, images, code blocks and containers.`);
const retained = mdxFiles.length + Object.keys(standalonePages).length;
assert.equal(retained + removed, baseline.pages.length, 'Unexpected page count');
assert.equal(filesIn('content', '.md').length, 0, 'Site content still contains Markdown');
for (const file of mdxFiles) assert.ok(!readMdx(file).data.page, `${file}: standalone page registered as an article`);
assert.equal(filesIn('src/features/bash/commands', '.ts').length, baseline.commands.length, 'Command count changed');
for (const entry of baseline.commands) assert.equal(sha256(readFileSync(entry.path)), entry.sha256, `${entry.path}: command data changed`);
const expectedAssets = { ...Object.fromEntries(baseline.assets.map(entry => [entry.path, entry.sha256])), ...assets };
for (const [path, hash] of Object.entries(expectedAssets)) {
  assert.equal(sha256(readFileSync(path)), hash, `${path}: asset changed`);
}
console.log(`PASS content: ${retained}/${baseline.pages.length} original pages retained, ${removed} intentionally removed, ${mdxFiles.length} MDX articles/indexes, ${Object.keys(standalonePages).length} standalone React pages, ${blocks} code blocks, ${containers} containers, ${images} image references.`);
console.log(`PASS fidelity: prose, metadata, code, images; ${baseline.commands.length} command definitions unchanged, ${Object.keys(expectedAssets).length} brand assets verified.`);
console.log('Documented adaptations: contribution guide and four examples converted to React/Node/MDX.');
