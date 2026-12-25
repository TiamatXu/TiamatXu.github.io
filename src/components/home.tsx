import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, Brain, Check, FileStack, FileText, ListChecks, ScanSearch, Server, Terminal, Wrench } from 'lucide-react';
import { allCommands } from '@/features/bash/data';
import { localized, type Locale } from '@/lib/i18n';
import { source } from '@/lib/source';
import { directoryGroups, site } from '@/lib/site';
import { ContributionGraph } from './contribution-graph';
import { HeroPanel } from './hero-panel';
import { SiteAge } from './site-age';

type Props = { lang: Locale };

const topics = ['Java', 'TypeScript', 'Linux', 'Docker', 'RAG', 'Agent', '分布式系统'];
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

function TopicStrip({ lang }: Props) {
  return <section className="home-strip" aria-label={lang === 'en' ? 'Tools and topics' : '常用的工具与主题'}>
    <div className="topic-track">
      {[0, 1, 2, 3].map(copy => <div key={copy} aria-hidden={copy !== 0}>
        {topics.map(topic => <span key={topic}>{lang === 'en' && topic === '分布式系统' ? 'Distributed systems' : topic}</span>)}
      </div>)}
    </div>
  </section>;
}

function ReadingPaths({ lang }: Props) {
  const en = lang === 'en';
  return <section className="home-section reading-paths">
    <h2>{en ? 'AI' : 'AI 专栏'}</h2>
    <div className="series-grid">
      {series.map(({ name, slug, question, questionEn, steps }) => (
        <section key={slug}>
          <h3><Link href={localized(`/notes/ai/${slug}/introduction`, lang)}>{name}</Link></h3>
          <p>{en ? questionEn : question}</p>
          <ol>
            {steps.map(({ title, titleEn, path, icon: Icon }, index) => (
              <li key={path}>
                {index > 0 && <ArrowRight size={16} aria-hidden />}
                <Link href={localized(`/notes/ai/${slug}/${path}`, lang)}><Icon size={22} aria-hidden />{en ? titleEn : title}</Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  </section>;
}

function MoreNotes({ lang }: Props) {
  const en = lang === 'en';
  const moreNotes = [
    ['todo/1-distributed-task-scheduling', 'Project exercises'], ['ai/trends/hot-ai-projects', 'AI trends'],
    ['doc-site/vitepress-deployment-guide', 'Documentation sites'], ['showcase/icons', 'Icon gallery'],
  ].map(([path, title]) => {
    const page = source.getPage(path.split('/'), lang);
    if (!page) throw new Error(`首页目录缺少文章：${path}`);
    return { url: page.url, title: en ? title : page.data.title };
  });

  return <nav className="more-notes" aria-label={en ? 'More notes' : '更多笔记'}>
    <h3>{en ? 'More notes' : '更多笔记'}</h3>
    {moreNotes.map(page => <Link key={page.url} href={page.url}>{page.title}</Link>)}
  </nav>;
}

function Directory({ lang }: Props) {
  return <section id="sitemap" className="home-directory" aria-label={lang === 'en' ? 'Directory' : '站点目录'}>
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

export function Home({ lang }: Props) {
  const en = lang === 'en';
  const pages = source.getPages(lang);
  const aiCount = pages.filter(page => page.slugs[0] === 'ai').length;
  const builtAt = new Date();
  const days = Math.floor((builtAt.getTime() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000);
  const buildTime = builtAt.toLocaleString(en ? 'en-US' : 'zh-CN', { timeZone: 'Asia/Shanghai', hour12: false });

  return <>
    <HeroPanel>
      <div className="hero-copy">
        <h1>{site.name} <span>{en ? 'Personal Site' : '个人网站'}</span></h1>
        <p>{en ? site.descriptionEn : site.description}</p>
        <ul className="hero-topics">{(en ? ['Notes', 'AI', 'Projects'] : ['备忘录', 'AI 专栏', '项目']).map(text =>
          <li key={text}><Check size={16} strokeWidth={3} aria-hidden />{text}</li>
        )}</ul>
        <div className="hero-actions">
          <Link className="primary-button" href="#sitemap">{en ? 'Start reading' : '开始阅读'}</Link>
          <Link className="secondary-button" href={localized('/project/contribution-graph', lang)}>{en ? 'View projects' : '看看项目'}</Link>
        </div>
        <p className="hero-proof">
          <span><strong>{pages.length}</strong>{en ? ' articles' : ' 篇文章'}</span>
          <span><strong>{aiCount}</strong>{en ? ' AI articles' : ' 篇 AI 专栏'}</span>
          <span><strong>{allCommands.length}</strong>{en ? ' commands' : ' 个命令'}</span>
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
        <SiteAge lang={lang} initialDays={days} />
        <span>{en ? 'Built on ' : '构建于 '}<time dateTime={builtAt.toISOString()}>{buildTime} UTC+8</time> · {en ? 'Maintained' : '持续维护中'}</span>
      </div>
    </HeroPanel>
    <TopicStrip lang={lang} />
    <ReadingPaths lang={lang} />
    <section className="home-section resources">
      <h2>{en ? 'Developer notes and tools' : '开发备忘录与工具'}</h2>
      <div className="feature-grid">
        <Link href={localized('/notes/memo/introduction', lang)}><BookOpen aria-hidden /><h3>{en ? 'Full-stack interviews' : '全栈八股文'}</h3><p>{en ? 'Java basics, concurrency, frameworks and distributed systems.' : 'Java 基础、并发、框架与分布式系统。'}</p></Link>
        <Link href={localized('/notes/linux/zookeeper-docker-arrangement', lang)}><Server aria-hidden /><h3>Linux</h3><p>{en ? 'Run ZooKeeper clusters with Docker and configure Zsh and Oh My Zsh.' : '用 Docker 编排 ZooKeeper 集群，配置 Zsh 和 Oh My Zsh。'}</p></Link>
        <Link href={localized('/bash-builder', lang)} prefetch={false}><Terminal aria-hidden /><h3>BashBuilder</h3><p>{en ? 'Build commands and check support on Ubuntu, CentOS and macOS.' : '补全和解释命令，查看 Ubuntu、CentOS 与 macOS 支持情况。'}</p></Link>
      </div>
      <MoreNotes lang={lang} />
    </section>
    <Directory lang={lang} />
    <section className="closing-panel">
      <h2>{en ? 'Keep learning and building.' : '持续学习，也持续实践。'}</h2>
      <p>{en ? site.descriptionEn : site.description}</p>
      <div className="hero-actions">
        <Link className="primary-button" href={localized('/notes/ai/rag/introduction', lang)}>{en ? 'Read about AI' : '阅读 AI 专栏'}</Link>
        <a className="secondary-button" href={site.github}>GitHub <ArrowUpRight size={16} aria-hidden /></a>
      </div>
    </section>
  </>;
}
