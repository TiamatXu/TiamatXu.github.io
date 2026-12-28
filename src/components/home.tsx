import Link from 'next/link';
import { ArrowUpRight, BookOpen, Brain, ChevronRight, FileStack, FileText, ListChecks, ScanSearch, Sparkles, Terminal, Wrench } from 'lucide-react';
import { localized, type Locale } from '@/lib/i18n';
import { source } from '@/lib/source';
import { directoryGroups, site } from '@/lib/site';
import { ContributionGraph } from './contribution-graph';
import { HeroPanel } from './hero-panel';
import { SiteAge } from './site-age';

type Props = { lang: Locale };

const series = [
  { name: 'RAG', slug: 'rag', question: '怎样让回答有据可查？', questionEn: 'How do you ground answers in evidence?', steps: [
    { title: '索引构建', titleEn: 'Indexing', path: 'indexing', icon: FileStack },
    { title: '检索', titleEn: 'Retrieval', path: 'retrieval', icon: ScanSearch },
    { title: '生成', titleEn: 'Generation', path: 'generation', icon: FileText },
  ] },
  { name: 'Agent', slug: 'agent', question: '怎样让模型完成一项任务？', questionEn: 'How can a model carry out a task?', steps: [
    { title: '规划', titleEn: 'Planning', path: 'react-planning', icon: Brain },
    { title: '工具调用', titleEn: 'Tool use', path: 'tool-use', icon: Wrench },
    { title: '评估', titleEn: 'Evaluation', path: 'evaluation-observability', icon: ListChecks },
  ] },
];

function Directory({ lang }: Props) {
  return <section id="sitemap" className="home-section home-directory" aria-label={lang === 'en' ? 'Directory' : '站点目录'}>
    <h2>{lang === 'en' ? 'Site directory' : '站点目录'}</h2>
    <div className="directory-grid">
      {directoryGroups(lang).map(group => <section key={group.text}>
        <h3>{group.text}</h3>
        <ul>{group.items.map(item => <li key={item.text}>
          {item.url === null ? <span aria-disabled="true">{item.text}</span>
            : item.url.startsWith('https://')
              ? <a href={item.url} target="_blank" rel="noopener noreferrer">{item.text}<ArrowUpRight size={14} aria-hidden /></a>
              : <Link href={item.url}>{item.text}</Link>}
        </li>)}</ul>
      </section>)}
    </div>
  </section>;
}

function Explore({ lang }: Props) {
  const en = lang === 'en';
  return <section id="explore" className="home-section">
    <div className="section-heading">
      <h2>{en ? 'Explore' : '探索内容'}</h2>
      <a href="#sitemap">{en ? 'Site directory' : '站点目录'}<ChevronRight aria-hidden /></a>
    </div>
    <div className="feature-grid">
      <Link href={localized('/notes/memo/introduction', lang)}>
        <span className="feature-icon notes"><BookOpen aria-hidden /></span>
        <h3>{en ? 'Developer notes' : '开发备忘录'}</h3>
        <p>{en ? 'Java, concurrency, frameworks and distributed systems.' : '从 Java 并发到分布式系统，整理全栈开发面试要点。'}</p>
        <ChevronRight aria-hidden />
      </Link>
      <a href="#ai">
        <span className="feature-icon ai"><Sparkles aria-hidden /></span>
        <h3>{en ? 'AI' : 'AI 专栏'}</h3>
        <p>{en ? 'Explore retrieval, agents and the tools behind AI applications.' : '学习 RAG 检索增强生成与 Agent 智能体开发。'}</p>
        <ChevronRight aria-hidden />
      </a>
      <Link href={localized('/bash-builder', lang)} prefetch={false}>
        <span className="feature-icon bash"><Terminal aria-hidden /></span>
        <h3>BashBuilder</h3>
        <p>{en ? 'Build shell commands, understand options and check OS support.' : '查找和补全 Bash 命令，了解参数含义和系统支持情况。'}</p>
        <ChevronRight aria-hidden />
      </Link>
    </div>
  </section>;
}

function ReadingPaths({ lang }: Props) {
  const en = lang === 'en';
  const page = source.getPage(['ai', 'trends', 'hot-ai-projects'], lang);
  if (!page) throw new Error('首页目录缺少文章：ai/trends/hot-ai-projects');
  return <section id="ai" className="home-section">
    <div className="section-heading">
      <h2>{en ? 'AI reading paths' : 'AI 学习路线'}</h2>
      <Link href={page.url}>{en ? 'AI trends' : '热点观察'}<ChevronRight aria-hidden /></Link>
    </div>
    <div className="series-grid">
      {series.map(({ name, slug, question, questionEn, steps }) => (
        <section key={slug}>
          <h3>
            <Link href={localized(`/notes/ai/${slug}/introduction`, lang)}>{name}<ChevronRight size={20} aria-hidden /></Link>
          </h3>
          <p>{en ? questionEn : question}</p>
          <ol>
            {steps.map(({ title, titleEn, path, icon: Icon }) => (
              <li key={path}>
                <Link href={localized(`/notes/ai/${slug}/${path}`, lang)}>
                  <Icon size={19} aria-hidden />{en ? titleEn : title}<ChevronRight size={16} aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  </section>;
}

export function Home({ lang }: Props) {
  const en = lang === 'en';
  const builtAt = new Date();
  const days = Math.floor((builtAt.getTime() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000);
  const buildTime = builtAt.toLocaleString(en ? 'en-US' : 'zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });

  return <>
    <HeroPanel lang={lang} />
    <Explore lang={lang} />
    <ReadingPaths lang={lang} />
    <section className="home-section">
      <div className="section-heading">
        <h2>{en ? 'GitHub activity' : 'GitHub 贡献'}</h2>
        <a href={site.github}>TiamatXu<ArrowUpRight aria-hidden /></a>
      </div>
      <ContributionGraph />
      <div className="site-time">
        <SiteAge lang={lang} initialDays={days} />
        <span>{en ? 'Built on ' : '构建于 '}<time dateTime={builtAt.toISOString()}>{buildTime} UTC+8</time></span>
      </div>
    </section>
    <Directory lang={lang} />
  </>;
}
