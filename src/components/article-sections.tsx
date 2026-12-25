'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'fumadocs-core/framework';
import { flattenTree } from 'fumadocs-core/page-tree';
import { useTreeContext } from 'fumadocs-ui/contexts/tree';
import { getSidebarTabs } from 'fumadocs-ui/components/sidebar/tabs';
import { SidebarTabsDropdown } from 'fumadocs-ui/layouts/notebook/slots/sidebar';
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { BookOpen, Bot, CodeXml, Database, FileText, LayoutGrid, Lightbulb, ListChecks, Monitor, Terminal, TrendingUp, type LucideIcon } from 'lucide-react';
import { splitPath } from '@/lib/i18n';
import { isActive, menuFor } from '@/lib/site';

const topics: Record<string, [LucideIcon, string, string]> = {
  'ai/rag': [Database, '从索引到检索与生成', 'Indexing, retrieval and generation'],
  'ai/agent': [Bot, '智能体、工具与编排', 'Agents, tools and orchestration'],
  'ai/trends': [TrendingUp, '近期项目与新概念', 'Recent projects and concepts'],
  'ai/core-knowledge': [Lightbulb, '大模型应用基础', 'Building with language models'],
  'ai/coding': [CodeXml, 'Claude Code 使用指南', 'Working with Claude Code'],
  memo: [BookOpen, 'Java、框架与分布式系统', 'Java, frameworks and distributed systems'],
  linux: [Terminal, '环境搭建与终端配置', 'Setup and shell configuration'],
  'windows-os-bug': [Monitor, '系统问题排查', 'Troubleshooting Windows'],
  'doc-site': [FileText, '文档编写与部署', 'Writing and publishing docs'],
  todo: [ListChecks, '项目练习与任务清单', 'Projects and tasks'],
  showcase: [LayoutGrid, '站点图标一览', 'Site icons'],
};

export function ArticleSections({ standalone = false, children }: { standalone?: boolean; children?: ReactNode }) {
  const { full, root } = useTreeContext();
  const pathname = usePathname();
  if (standalone !== (root === full)) return null;
  const { lang } = splitPath(pathname);
  const en = lang === 'en';
  const section = menuFor(lang).find(item => isActive(item, pathname));
  if (!section) throw new Error(`文章没有所属栏目：${pathname}`);

  const tabs = getSidebarTabs(full).filter(tab => isActive(section, tab.url));
  for (const page of flattenTree(full.children)) {
    if (!isActive(section, page.url) || tabs.some(tab => tab.urls?.has(page.url))) continue;
    const entry = section.items?.find(item => item.url === page.url);
    const title = splitPath(page.url).path === '/notes/showcase/icons' ? (en ? 'Icon gallery' : '图标展示') : entry?.text ?? page.name;
    tabs.push({ url: page.url, title });
  }
  const order = section.items?.map(item => item.url) ?? [];
  const position = (url: string) => order.includes(url) ? order.indexOf(url) : order.length;
  tabs.sort((a, b) => position(a.url) - position(b.url));
  const options = tabs.length > 1 ? tabs.map(tab => {
    const parts = splitPath(tab.url).path.split('/');
    const topic = parts[2] === 'ai' ? 'ai/' + parts[3] : parts[2];
    if (!topics[topic]) throw new Error(`缺少目录图标和简介：${topic}`);
    const [Icon, zhDescription, enDescription] = topics[topic];
    const title = topic === 'ai/rag' && en ? 'RAG' : tab.title;
    return { ...tab, title, icon: <Icon size={18} aria-hidden className="section-icon" />,
      description: en ? enDescription : zhDescription };
  }) : [];

  return <div className={standalone ? 'article-tools' : 'section-tools'}>
    {options.length > 0 && <SidebarTabsDropdown options={options} className="section-select"
      aria-label={en ? 'Switch section' : '切换目录'} />}
    {children}
    <FullSearchTrigger aria-label={en ? 'Search' : '搜索文章'} />
  </div>;
}
