import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { AppRouterContext } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { PathnameContext } from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import { Provider } from '../src/components/provider';
import { SiteHeader } from '../src/components/site-header';
import { directoryGroups, isActive, navigation } from '../src/lib/site';

function renderNavigation(pathname: string) {
  const navigate = () => { throw new Error('Static menu rendering must not navigate.'); };
  const router = { back: navigate, forward: navigate, refresh: navigate, push: navigate, replace: navigate, prefetch: navigate, bfcacheId: 'static-render' };
  const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, { value: router },
    createElement(PathnameContext.Provider, { value: pathname }, createElement(Provider, null, createElement(SiteHeader)))));
  const nav = html.match(/<nav[^>]*aria-label="主导航"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav, 'Missing primary navigation.');
  return nav;
}

test('the rendered top navigation preserves the original menu names and hierarchy', () => {
  const nav = renderNavigation('/');
  const text = nav.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, '|').split('|').map(value => value.trim()).filter(Boolean);
  assert.deepEqual(text, [
    'BashBuilder',
    '备忘录', '全栈八股文', 'Linux', 'Windows OS Bug',
    'AI 专栏', 'RAG (检索增强生成)', 'Agent 前沿', 'AI 应用核心知识', 'AI Coding Guide',
    '项目', 'Github', 'Personal HomePage', 'This Site Repo', '开发项目', '空列表', '其他', 'Github 热力图组件',
    '关于', '关于本站', '关于作者',
  ]);
  assert.match(nav, /<summary[^>]*>备忘录<\/summary>/);
  assert.match(nav, /<summary[^>]*>AI 专栏<\/summary>/);
  assert.match(nav, /<summary[^>]*>项目<\/summary>/);
  assert.match(nav, /<summary[^>]*>关于<\/summary>/);
  assert.match(nav, /<[^>]*aria-disabled="true"[^>]*>空列表<\//);
  assert.doesNotMatch(nav, /href="\/null"/);
});

test('home directory follows the published navigation groups and order', () => {
  assert.deepEqual(directoryGroups().map(group => [group.text, ...group.items.map(item => item.text)]), [
    ['备忘录', '全栈八股文', 'Linux', 'Windows OS Bug'],
    ['AI 专栏', 'RAG (检索增强生成)', 'Agent 前沿', 'AI 应用核心知识', 'AI Coding Guide'],
    ['关于', '关于本站', '关于作者'],
    ['Github', 'Personal HomePage', 'This Site Repo'],
    ['开发项目', '空列表'],
    ['其他', 'Github 热力图组件'],
  ]);
});

test('article routes activate only their own top menu and child entry', () => {
  for (const [path, group, entry] of [
    ['/notes/ai/rag/generation', 'AI 专栏', 'RAG (检索增强生成)'],
    ['/notes/ai/agent/tool-use', 'AI 专栏', 'Agent 前沿'],
    ['/notes/ai/core-knowledge', 'AI 专栏', 'AI 应用核心知识'],
    ['/notes/ai/coding/claude-code-guide', 'AI 专栏', 'AI Coding Guide'],
    ['/notes/linux/global-zsh-configuration', '备忘录', 'Linux'],
    ['/notes/memo/java/jvm', '备忘录', '全栈八股文'],
    ['/notes/windows-os-bug/bug', '备忘录', 'Windows OS Bug'],
    ['/notes/project/contribution-graph/guide', '项目', 'Github 热力图组件'],
  ]) {
    assert.deepEqual(navigation.filter(item => isActive(item, path)).map(item => item.text), [group]);
    const activeLinks = [...renderNavigation(path).matchAll(/<a [^>]*aria-current="(?:page|location)"[^>]*>([^<]+)<\/a>/g)];
    assert.deepEqual(activeLinks.map(link => link[1]), [entry], path);
  }
});
