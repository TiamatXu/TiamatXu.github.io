import Link from 'next/link';
import { Check, ArrowUpRight, BookOpen, Terminal, Workflow } from 'lucide-react';
import { allCommands } from '@/features/bash/data';
import { source } from '@/lib/source';
import { directoryGroups, site } from '@/lib/site';
import { ContributionGraph } from './contribution-graph';
import { HeroPanel } from './hero-panel';
import { SiteAge } from './site-age';

export function Home() {
  const pages = source.getPages();
  const aiCount = pages.filter(page => page.slugs[0] === 'ai').length;
  const days = Math.floor((Date.now() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000);

  return <>
    <HeroPanel>
      <div className="hero-copy"><h1>{site.title}</h1><p>{site.description}</p>
        <ul className="hero-topics">{['备忘录', 'AI 专栏', '项目'].map((text, index) => <li key={text} data-accent={index}><Check size={18} aria-hidden />{text}</li>)}</ul>
        <div className="hero-actions"><Link className="primary-button" href="#sitemap">开始阅读</Link><Link className="secondary-button" href="/project/contribution-graph">看看项目<ArrowUpRight size={16} aria-hidden /></Link></div>
        <p className="hero-proof"><span>{pages.length} 篇内容</span><span>{aiCount} 篇 AI 专栏</span><span>{allCommands.length} 个命令</span></p>
      </div>
      <div className="hero-activity"><span className="hero-beam" aria-hidden /><div className="activity-panel"><div className="activity-heading"><h2>GitHub Contribution Activity</h2><a href={site.github}>TiamatXu <ArrowUpRight size={16} aria-hidden /></a></div><ContributionGraph /></div></div>
      <div className="site-time"><SiteAge initialDays={days} /><span>持续维护中</span></div>
    </HeroPanel>
    <section className="home-strip" aria-label="常用的工具与主题">{['Java', 'TypeScript', 'Linux', 'Docker', 'RAG', 'Agent', '分布式系统'].map(item => <span key={item}>{item}</span>)}</section>
    <section className="home-section"><div className="section-heading"><h2>所学，所想，所做。</h2><p>从知识片段到工程实践，记录每一步。</p></div><div className="feature-grid">
      <Link href="/notes/memo/introduction"><BookOpen size={24} aria-hidden /><h3>全栈八股文</h3><p>Java 基础、并发、框架与分布式系统。</p></Link>
      <Link href="/notes/ai/rag/introduction"><Workflow size={24} aria-hidden /><h3>AI 专栏</h3><p>沿着 RAG 与 Agent 两条主线，记录架构、工具与实践。</p></Link>
      <Link href="/bash-builder"><Terminal size={24} aria-hidden /><h3>BashBuilder</h3><p>搜索、补全和解释命令，查看 Ubuntu、CentOS 与 macOS 支持情况。</p></Link>
    </div></section>
    <section id="sitemap" className="home-section home-directory">
      <div className="section-heading"><h2>站点目录</h2></div>
      <div className="directory-grid">
        {directoryGroups().map(group => <section key={group.text}>
          <h3>{group.text}</h3>
          <ul>{group.items.map(item => <li key={item.text}>
            {item.url === null ? <span aria-disabled="true">{item.text}</span> :
              <Link href={item.url}>{item.text}<ArrowUpRight size={14} aria-hidden /></Link>}
          </li>)}</ul>
        </section>)}
      </div>
    </section>
    <section className="home-section"><div className="closing-panel"><h2>持续学习，也持续实践。</h2><p>{site.description}</p><div className="hero-actions"><Link className="primary-button" href="/notes/ai/rag/introduction">阅读 AI 专栏</Link><a className="secondary-button" href={site.github}>GitHub <ArrowUpRight size={16} aria-hidden /></a></div></div></section>
  </>;
}
