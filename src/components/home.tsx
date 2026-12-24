import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, Brain, Check, FileStack, FileText, ListChecks, ScanSearch, Server, Terminal, Wrench } from 'lucide-react';
import { allCommands } from '@/features/bash/data';
import { source } from '@/lib/source';
import { directoryGroups, site } from '@/lib/site';
import { ContributionGraph } from './contribution-graph';
import { HeroPanel } from './hero-panel';
import { SiteAge } from './site-age';

const topics = ['Java', 'TypeScript', 'Linux', 'Docker', 'RAG', 'Agent', '分布式系统'];
const series = [
  { name: 'RAG', slug: 'rag', question: '怎样让回答有据可查？', steps: [
    { title: '索引构建', path: 'indexing', icon: FileStack },
    { title: '检索', path: 'retrieval', icon: ScanSearch },
    { title: '生成', path: 'generation', icon: FileText },
  ] },
  { name: 'Agent', slug: 'agent', question: '怎样让模型完成一项任务？', steps: [
    { title: '规划', path: 'react-planning', icon: Brain },
    { title: '工具调用', path: 'tool-use', icon: Wrench },
    { title: '评估', path: 'evaluation-observability', icon: ListChecks },
  ] },
];

function TopicStrip() {
  return <section className="home-strip" aria-label="常用的工具与主题">
    <div className="topic-track">
      {[0, 1, 2, 3].map(copy => <div key={copy} aria-hidden={copy !== 0}>
        {topics.map(topic => <span key={topic}>{topic}</span>)}
      </div>)}
    </div>
  </section>;
}

function ReadingPaths() {
  return <section className="home-section reading-paths">
    <h2>AI 专栏</h2>
    <div className="series-grid">
      {series.map(({ name, slug, question, steps }) => (
        <section key={slug}>
          <h3><Link href={`/notes/ai/${slug}/introduction`}>{name} <ArrowUpRight size={20} aria-hidden /></Link></h3>
          <p>{question}</p>
          <ol>
            {steps.map(({ title, path, icon: Icon }, index) => (
              <li key={path}>
                {index > 0 && <ArrowRight size={16} aria-hidden />}
                <Link href={`/notes/ai/${slug}/${path}`}><Icon size={22} aria-hidden />{title}</Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  </section>;
}

function Directory() {
  const moreNotes = [
    'todo/1-distributed-task-scheduling', 'ai/trends/hot-ai-projects',
    'doc-site/vitepress-deployment-guide', 'showcase/icons',
  ].map(path => {
    const page = source.getPage(path.split('/'));
    if (!page) throw new Error(`首页目录缺少文章：${path}`);
    return page;
  });

  return <section id="sitemap" className="home-directory">
    <div className="home-section">
      <h2>站点目录</h2>
      <div className="directory-grid">
        {directoryGroups().map(group => <section key={group.text}>
          <h3>{group.text}</h3>
          <ul>{group.items.map(item => <li key={item.text}>
            {item.url === null ? <span aria-disabled="true">{item.text}</span> :
              <Link href={item.url}>{item.text}<ArrowUpRight size={14} aria-hidden /></Link>}
          </li>)}</ul>
        </section>)}
      </div>
      <section className="more-notes">
        <h3>更多笔记</h3>
        <ul>{moreNotes.map(page => <li key={page.url}>
          <Link href={page.url}>{page.data.title}<ArrowUpRight size={14} aria-hidden /></Link>
        </li>)}</ul>
      </section>
    </div>
  </section>;
}

export function Home() {
  const pages = source.getPages();
  const aiCount = pages.filter(page => page.slugs[0] === 'ai').length;
  const builtAt = new Date();
  const days = Math.floor((builtAt.getTime() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000);
  const buildTime = builtAt.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });

  return <>
    <HeroPanel>
      <div className="hero-copy">
        <h1>{site.name} <span>个人网站</span></h1>
        <p>{site.description}</p>
        <ul className="hero-topics">{['备忘录', 'AI 专栏', '项目'].map(text =>
          <li key={text}><Check size={16} strokeWidth={3} aria-hidden />{text}</li>
        )}</ul>
        <div className="hero-actions">
          <Link className="primary-button" href="#sitemap">开始阅读</Link>
          <Link className="secondary-button" href="/project/contribution-graph">看看项目 <ArrowUpRight size={16} aria-hidden /></Link>
        </div>
        <p className="hero-proof">
          <span><strong>{pages.length}</strong> 篇文章</span>
          <span><strong>{aiCount}</strong> 篇 AI 专栏</span>
          <span><strong>{allCommands.length}</strong> 个命令</span>
        </p>
      </div>
      <div className="hero-activity">
        <span className="hero-beam" aria-hidden />
        <div className="activity-panel">
          <div className="activity-heading">
            <h2>GitHub Contribution Activity</h2>
            <a href={site.github}>TiamatXu <ArrowUpRight size={16} aria-hidden /></a>
          </div>
          <ContributionGraph />
        </div>
      </div>
      <div className="site-time">
        <SiteAge initialDays={days} />
        <span>构建于 <time dateTime={builtAt.toISOString()}>{buildTime} UTC+8</time> · 持续维护中</span>
      </div>
    </HeroPanel>
    <TopicStrip />
    <ReadingPaths />
    <section className="home-section resources">
      <h2>开发备忘录与工具</h2>
      <div className="feature-grid">
        <Link href="/notes/memo/introduction"><BookOpen aria-hidden /><h3>全栈八股文</h3><p>Java 基础、并发、框架与分布式系统。</p></Link>
        <Link href="/notes/linux/zookeeper-docker-arrangement"><Server aria-hidden /><h3>Linux</h3><p>用 Docker 编排 ZooKeeper 集群，配置 Zsh 和 Oh My Zsh。</p></Link>
        <Link href="/bash-builder"><Terminal aria-hidden /><h3>BashBuilder</h3><p>补全和解释命令，查看 Ubuntu、CentOS 与 macOS 支持情况。</p></Link>
      </div>
    </section>
    <Directory />
    <section className="closing-panel">
      <h2>持续学习，也持续实践。</h2>
      <p>{site.description}</p>
      <div className="hero-actions">
        <Link className="primary-button" href="/notes/ai/rag/introduction">阅读 AI 专栏</Link>
        <a className="secondary-button" href={site.github}>GitHub <ArrowUpRight size={16} aria-hidden /></a>
      </div>
    </section>
  </>;
}
