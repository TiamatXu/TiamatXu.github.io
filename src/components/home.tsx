import Link from 'next/link';
import { Check, ArrowUpRight, BookOpen, Terminal, Workflow } from 'lucide-react';
import { allCommands } from '@/features/bash/data';
import { source } from '@/lib/source';
import { site } from '@/lib/site';
import { ContributionGraph } from './contribution-graph';
import { HeroPanel } from './hero-panel';
import { SiteAge } from './site-age';

const sections = [
  { key: 'ai', title: 'AI 专栏', description: 'RAG、Agent 架构与 AI 工程实践。' },
  { key: 'memo', title: '全栈备忘录', description: 'Java 基础、并发、框架与分布式系统。' },
  { key: 'linux', title: 'Linux 与环境', description: '系统配置和容器编排中的实践记录。' },
  { key: 'project', title: '项目', description: '把实践中的工具与组件记录下来。' },
  { key: 'todo', title: '项目计划', description: '从概念、技术整合到实现步骤。' },
  { key: 'other', title: '更多记录', description: '工具、站点构建与关于本站。' },
];

export function Home() {
  const pages = source.getPages().filter(page => page.slugs.length > 0);
  const aiCount = pages.filter(page => page.slugs[0] === 'ai').length;
  const groups = sections.map(section => ({ ...section, pages: pages.filter(page => section.key === 'other' ? !sections.slice(0, -1).some(item => item.key === page.slugs[0]) : page.slugs[0] === section.key) }));
  const days = Math.floor((Date.now() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000);

  return <>
    <HeroPanel>
      <div className="hero-copy"><h1>{site.title}</h1><p>{site.description}</p>
        <ul className="hero-topics">{['工程笔记', 'AI 专栏', '实践项目'].map((text, index) => <li key={text} data-accent={index}><Check size={18} aria-hidden />{text}</li>)}</ul>
        <div className="hero-actions"><Link className="primary-button" href="/notes">开始阅读</Link><Link className="secondary-button" href="/notes/project/contribution-graph">看看项目<ArrowUpRight size={16} aria-hidden /></Link></div>
        <p className="hero-proof"><span>{pages.length} 篇内容</span><span>{aiCount} 篇 AI 专栏</span><span>{allCommands.length} 个命令</span></p>
      </div>
      <div className="hero-activity"><span className="hero-beam" aria-hidden /><div className="activity-panel"><div className="activity-heading"><h2>GitHub Contribution Activity</h2><a href={site.github}>TiamatXu <ArrowUpRight size={16} aria-hidden /></a></div><ContributionGraph /></div></div>
      <div className="site-time"><SiteAge initialDays={days} /><span>持续维护中</span></div>
    </HeroPanel>
    <section className="home-strip" aria-label="常用的工具与主题">{['Java', 'TypeScript', 'Linux', 'Docker', 'RAG', 'Agent', '分布式系统'].map(item => <span key={item}>{item}</span>)}</section>
    <section className="home-section"><div className="section-heading"><h2>所学，所想，所做。</h2><p>从知识片段到工程实践，记录每一步。</p></div><div className="feature-grid">
      <Link href="/notes/memo/introduction"><BookOpen size={24} aria-hidden /><h3>技术笔记</h3><p>把常用的知识与遇到的问题，整理成以后还能找到的备忘录。</p></Link>
      <Link href="/notes/ai/agent/introduction"><Workflow size={24} aria-hidden /><h3>AI 专栏</h3><p>沿着 RAG 与 Agent 两条主线，记录架构、工具与实践。</p></Link>
      <Link href="/notes/bash-builder"><Terminal size={24} aria-hidden /><h3>BashBuilder</h3><p>搜索、补全和解释命令，查看 Ubuntu、CentOS 与 macOS 支持情况。</p></Link>
    </div></section>
    <section className="home-section home-directory"><div className="section-heading"><h2>笔记与实践</h2><Link href="/notes">全部内容 <ArrowUpRight size={16} aria-hidden /></Link></div><div className="directory-grid">{groups.map(group => <section key={group.key}><h3>{group.title}</h3><p>{group.description}</p><details open={group.pages.length <= 8}><summary>{group.pages.length} 篇内容</summary><ul>{group.pages.map(page => <li key={page.url}><Link href={page.url}>{page.data.title}<ArrowUpRight size={14} aria-hidden /></Link></li>)}</ul></details></section>)}</div></section>
    <section className="home-section"><div className="closing-panel"><h2>持续学习，也持续实践。</h2><p>{site.description}</p><div className="hero-actions"><Link className="primary-button" href="/notes/ai/rag/introduction">阅读 AI 专栏</Link><a className="secondary-button" href={site.github}>GitHub <ArrowUpRight size={16} aria-hidden /></a></div></div></section>
  </>;
}
