import Link from 'next/link';
import { ArrowRight, FileText, Folder, Layers, Terminal } from 'lucide-react';
import { allCommands } from '@/features/bash/data';
import { localized, type Locale } from '@/lib/i18n';
import { site } from '@/lib/site';
import { source } from '@/lib/source';

export function HeroPanel({ lang }: { lang: Locale }) {
  const en = lang === 'en';
  const pages = source.getPages(lang);
  const aiCount = pages.filter(page => page.slugs[0] === 'ai').length;

  return <section className="hero-wrapper">
    <div className="hero-inner">
      <div className="hero-copy">
        <h1>{site.name}<span aria-hidden>.</span></h1>
        <p>{en ? site.descriptionEn : '全栈开发者，记录所学与实践。'}</p>
        <div className="hero-actions">
          <a className="primary-button" href="#explore">
            {en ? 'Start Reading' : '开始阅读'} <ArrowRight size={18} aria-hidden />
          </a>
          <Link className="secondary-button" href={localized('/project/contribution-graph', lang)}>
            <Folder size={18} aria-hidden />{en ? 'View Projects' : '查看项目'}
          </Link>
        </div>
        <ul className="hero-stats">
          <li><FileText aria-hidden /><span><strong>{pages.length}</strong>{en ? ' articles' : ' 篇文章'}</span></li>
          <li><Layers aria-hidden /><span><strong>{aiCount}</strong>{en ? ' on AI' : ' 篇 AI 笔记'}</span></li>
          <li><Terminal aria-hidden /><span><strong>{allCommands.length}</strong>{en ? ' commands' : ' 个命令'}</span></li>
        </ul>
      </div>
      <div className="hero-art" aria-hidden>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet="/logo.webp" />
          <img src="/logo.svg" width="1254" height="1254" alt="" fetchPriority="high" />
        </picture>
      </div>
    </div>
  </section>;
}
