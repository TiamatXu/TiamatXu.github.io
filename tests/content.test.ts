import { test } from 'node:test';
import assert from 'node:assert/strict';
import { structure } from 'fumadocs-core/mdx-plugins';
import { initAdvancedSearch } from 'fumadocs-core/search/server';
import { assertReactContent, codeFingerprints, parseContent, proseFingerprint, readMdx, walk } from '../scripts/content-utils';

test('Fumadocs indexes bold and italic article text without recursion', () => {
  const data = structure('正文 **粗体** 和 *斜体*。');
  assert.equal(data.contents.length, 1);
  assert.match(data.contents[0].content, /粗体/);
  assert.match(data.contents[0].content, /斜体/);
});

test('Fumadocs default search tokenizes mixed Chinese and English text', async () => {
  const search = initAdvancedSearch({ indexes: [{
    id: '/notes/ai/rag', url: '/notes/ai/rag', title: 'RAG 检索增强生成',
    structuredData: structure('检索策略包含关键词与向量检索。'),
  }] });
  for (const query of ['RAG', '检索']) {
    const results = await search.search(query);
    assert.ok(results.some(result => result.url === '/notes/ai/rag'), `${query}: missing article result`);
  }
});

test('MDX fingerprints preserve literal tags and expressions inside code blocks', () => {
  const code = '```tsx\nconst value = { id: "a" };\n<Component value={value} />\n```';
  const wrapped = `<Accordions>\n<Accordion title="示例">\n\n${code}\n\n</Accordion>\n</Accordions>`;
  assert.deepEqual(codeFingerprints(parseContent(wrapped).tree), codeFingerprints(parseContent(code).tree));
});

test('fidelity checker detects removed prose and code examples', () => {
  const original = parseContent('正文\n\n更多内容\n\n```java\nclass Example {}\n```').tree;
  const removed = parseContent('正文').tree;
  assert.notEqual(proseFingerprint(original), proseFingerprint(removed));
  assert.notDeepEqual(codeFingerprints(original), codeFingerprints(removed));
});

test('invalid MDX and leftover Vue setup markup are rejected explicitly', () => {
  assert.throws(() => parseContent('正文 {invalid expression}'));
  assert.throws(() => parseContent('<Callout>\n\n正文'));
  assert.throws(() => assertReactContent(parseContent('<script setup>\nconst value = 1\n</script>').tree));
  assert.throws(() => assertReactContent(parseContent('<div style="width: 20%" />').tree));
});

test('nested React containers parse without hiding the inner content', () => {
  const tree = parseContent('<Callout type="warning" title="警告">\n\n外层内容\n\n<Accordions>\n<Accordion title="详情">\n\n内层内容\n\n</Accordion>\n</Accordions>\n\n</Callout>').tree;
  assert.equal(proseFingerprint(tree), proseFingerprint(parseContent('外层内容\n\n内层内容').tree));
});

test('both Java code groups retain their original tab labels and examples', () => {
  const groups: string[][] = [];
  walk(readMdx('content/docs/memo/java/basic.mdx').tree, node => {
    if (node.name !== 'Tabs') return;
    const items = node.attributes?.find(attr => attr.name === 'items')?.value;
    assert.ok(items && typeof items === 'object' && 'value' in items && typeof items.value === 'string');
    const labels = node.children?.map(tab => {
      assert.equal(tab.name, 'Tab');
      assert.deepEqual(tab.children?.map(child => [child.type, child.lang]), [['code', 'java']]);
      const label = tab.attributes?.find(attr => attr.name === 'value')?.value;
      assert.ok(typeof label === 'string');
      return label;
    });
    assert.deepEqual(JSON.parse(items.value), labels);
    assert.ok(labels);
    groups.push(labels);
  });
  assert.deepEqual(groups, [['LinkedListNode', 'RedBlackTreeNode'], ['JDK Proxy', 'CGLIB']]);
});
