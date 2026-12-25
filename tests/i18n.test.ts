import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activeSection, menuFor, navigationLinks } from '../src/lib/site';
import { localized, splitPath } from '../src/lib/i18n';

test('locale switching preserves page, query and anchor without changing external references', () => {
  for (const url of ['/', '/notes/ai/agent/introduction', '/bash-builder', '/about/website', '/#sitemap', '/notes/memo/java/basic?q=a#Java']) {
    const en = localized(url, 'en');
    assert.equal(localized(en, 'zh'), url);
    assert.equal(localized(en, 'en'), en);
  }
  for (const url of ['https://github.com/TiamatXu', '//github.com/TiamatXu', '#section']) assert.equal(localized(url, 'en'), url);
  assert.equal(localized('/zh/notes/ai/agent/introduction', 'zh'), '/notes/ai/agent/introduction');
  assert.equal(localized('/zh', 'zh'), '/');
  assert.deepEqual(splitPath('/en/notes/memo'), { lang: 'en', path: '/notes/memo' });
  assert.deepEqual(splitPath('/engineering'), { lang: 'zh', path: '/engineering' });
});

test('wordmark links to the current top-level section in each language', () => {
  assert.equal(activeSection('/', 'zh'), undefined);
  assert.equal(activeSection('/en', 'en'), undefined);
  for (const [path, zh, en] of [
    ['/notes/ai/agent/memory', 'AI 专栏', 'AI'],
    ['/notes/ai/trends/hot-ai-projects', 'AI 专栏', 'AI'],
    ['/notes/ai/rag/introduction', 'AI 专栏', 'AI'],
    ['/notes/memo/java/basic', '备忘录', 'Notes'],
    ['/notes/windows-os-bug/bug', '备忘录', 'Notes'],
    ['/notes/project/contribution-graph/guide', '项目', 'Projects'],
    ['/project/contribution-graph', '项目', 'Projects'],
    ['/about/author', '关于', 'About'],
    ['/bash-builder', 'BashBuilder', 'BashBuilder'],
  ]) {
    const chinese = activeSection(path, 'zh');
    const english = activeSection('/en' + path, 'en');
    assert.equal(chinese?.text, zh);
    assert.equal(english?.text, en);
    assert.equal(english?.url, '/en' + chinese?.url);
  }
  const links = navigationLinks(menuFor('en'));
  assert.ok(links.every(item => /^https:|^\/en\//.test(item.url)));
  assert.ok(links.every(item => !/\p{Script=Han}/u.test(item.text)));
});
