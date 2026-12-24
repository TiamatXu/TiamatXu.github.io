export const site = {
  name: 'Tiamat Xu', title: 'Tiamat Xu 个人网站',
  description: '一个全栈开发者的个人网站，记录我所学与实践。',
  url: 'https://tiamatxu.github.io', github: 'https://github.com/TiamatXu',
  repository: 'https://github.com/TiamatXu/TiamatXu.github.io', createdAt: '2025-12-25',
};

export interface NavigationItem {
  text: string;
  url?: string;
  items?: NavigationItem[];
  disabled?: true;
  activePaths?: string[];
}

export const navigation: NavigationItem[] = [
  { text: 'BashBuilder', url: '/bash-builder' },
  { text: '备忘录', activePaths: ['/notes/memo', '/notes/linux', '/notes/windows-os-bug', '/notes/doc-site', '/notes/todo', '/notes/showcase'], items: [
    { text: '全栈八股文', url: '/notes/memo/introduction', activePaths: ['/notes/memo'] },
    { text: 'Linux', url: '/notes/linux/zookeeper-docker-arrangement', activePaths: ['/notes/linux'] },
    { text: 'Windows OS Bug', url: '/notes/windows-os-bug/bug' },
  ] },
  { text: 'AI 专栏', activePaths: ['/notes/ai'], items: [
    { text: 'RAG (检索增强生成)', url: '/notes/ai/rag/introduction', activePaths: ['/notes/ai/rag'] },
    { text: 'Agent 前沿', url: '/notes/ai/agent/introduction', activePaths: ['/notes/ai/agent'] },
    { text: 'AI 应用核心知识', url: '/notes/ai/core-knowledge' },
    { text: 'AI Coding Guide', url: '/notes/ai/coding/claude-code-guide' },
  ] },
  { text: '项目', activePaths: ['/project', '/notes/project'], items: [
    { text: 'Github', items: [
      { text: 'Personal HomePage', url: site.github },
      { text: 'This Site Repo', url: site.repository },
    ] },
    { text: '开发项目', items: [{ text: '空列表', disabled: true }] },
    { text: '其他', items: [{ text: 'Github 热力图组件', url: '/project/contribution-graph', activePaths: ['/notes/project/contribution-graph'] }] },
  ] },
  { text: '关于', activePaths: ['/about'], items: [
    { text: '关于本站', url: '/about/website' },
    { text: '关于作者', url: '/about/author' },
  ] },
];

export function isActive(item: NavigationItem, pathname: string) {
  return item.url === pathname || item.activePaths?.some(path => pathname === path || pathname.startsWith(path + '/'));
}

export function directoryGroups() {
  const groups: NavigationItem[] = [];
  const subgroups: NavigationItem[] = [];
  for (const item of navigation) {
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
