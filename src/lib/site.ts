import { localized, type Locale } from './i18n';

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
if (process.env.VERCEL === '1' && !productionDomain) {
  throw new Error('Vercel 构建缺少 VERCEL_PROJECT_PRODUCTION_URL，请启用系统环境变量。');
}

export const site = {
  name: 'Tiamat Xu', title: 'Tiamat Xu 个人网站',
  descriptionEn: 'A full-stack developer’s notes on what I learn and build.',
  description: '一个全栈开发者的个人网站，记录我所学与实践。',
  url: process.env.PAGES_BUILD === '1' || !productionDomain ? 'https://tiamatxu.github.io' : `https://${productionDomain}`,
  github: 'https://github.com/TiamatXu',
  repository: 'https://github.com/TiamatXu/TiamatXu.github.io', createdAt: '2025-12-25',
};

export interface NavigationItem {
  text: string;
  en?: string;
  url?: string;
  items?: NavigationItem[];
  disabled?: true;
  prefetch?: false;
  activePaths?: string[];
}

export const navigation: NavigationItem[] = [
  // The single-segment tool URL can be prefetched as a [lang] homepage after a locale switch.
  { text: 'BashBuilder', url: '/bash-builder', prefetch: false },
  { text: '备忘录', en: 'Notes', activePaths: ['/notes/memo', '/notes/linux', '/notes/windows-os-bug'], items: [
    { text: '全栈八股文', en: 'Full-stack interviews', url: '/notes/memo/introduction', activePaths: ['/notes/memo'] },
    { text: 'Linux', url: '/notes/linux/zookeeper-docker-arrangement', activePaths: ['/notes/linux'] },
    { text: 'Windows OS Bug', url: '/notes/windows-os-bug/bug' },
  ] },
  { text: 'AI 专栏', en: 'AI', activePaths: ['/notes/ai'], items: [
    { text: 'RAG (检索增强生成)', en: 'RAG (Retrieval-Augmented Generation)', url: '/notes/ai/rag/introduction', activePaths: ['/notes/ai/rag'] },
    { text: 'Agent 前沿', en: 'AI Agents', url: '/notes/ai/agent/introduction', activePaths: ['/notes/ai/agent'] },
    { text: 'AI 应用核心知识', en: 'AI fundamentals', url: '/notes/ai/core-knowledge' },
    { text: 'AI Coding Guide', url: '/notes/ai/coding/claude-code-guide' },
  ] },
  { text: '项目', en: 'Projects', activePaths: ['/project', '/notes/project'], items: [
    { text: 'Github', items: [
      { text: 'Personal HomePage', url: site.github },
      { text: 'This Site Repo', url: site.repository },
    ] },
    { text: '开发项目', en: 'Projects in development', items: [{ text: '空列表', en: 'No entries', disabled: true }] },
    { text: '其他', en: 'Other', items: [{ text: 'Github 热力图组件', en: 'GitHub contribution graph', url: '/project/contribution-graph', activePaths: ['/notes/project/contribution-graph'] }] },
  ] },
  { text: '关于', en: 'About', activePaths: ['/about'], items: [
    { text: '关于本站', en: 'About this site', url: '/about/website' },
    { text: '关于作者', en: 'About the author', url: '/about/author' },
  ] },
];

export function isActive(item: NavigationItem, pathname: string) {
  return item.url === pathname || item.activePaths?.some(path => pathname === path || pathname.startsWith(path + '/'));
}

export function menuFor(lang: Locale) {
  function translate(item: NavigationItem): NavigationItem {
    return {
      ...item, text: item.en ?? item.text,
      url: item.url && localized(item.url, lang),
      activePaths: item.activePaths?.map(path => localized(path, lang)),
      items: item.items?.map(translate),
    };
  }
  return lang === 'zh' ? navigation : navigation.map(translate);
}

export function activeSection(pathname: string, lang: Locale) {
  const item = menuFor(lang).find(group => isActive(group, pathname));
  if (!item) return;
  const first = navigationLinks([item]).find(entry => entry.url.startsWith('/'));
  if (!first) throw new Error(`栏目缺少站内入口：${item.text}`);
  return { text: item.text, url: first.url };
}

export function directoryGroups(lang: Locale = 'zh') {
  const groups: NavigationItem[] = [];
  const subgroups: NavigationItem[] = [];
  for (const item of menuFor(lang)) {
    if (!item.items) continue;
    if (item.items.every(child => child.items)) subgroups.push(...item.items);
    else groups.push(item);
  }
  return [...groups, ...subgroups].map(group => {
    if (!group.items) throw new Error(`目录缺少分组：${group.text}`);
    const items = group.items.map(({ text, url, disabled }) => {
      if (url) return { text, url };
      if (disabled) return { text, url: null };
      throw new Error(`目录缺少链接：${text}`);
    });
    return { text: group.text, items };
  });
}

export function navigationLinks(items = navigation): { text: string; url: string }[] {
  return items.flatMap(item => {
    if (item.items) return navigationLinks(item.items);
    if (item.url) return [{ text: item.text, url: item.url }];
    if (item.disabled) return [];
    throw new Error(`导航项缺少链接或子菜单：${item.text}`);
  });
}
