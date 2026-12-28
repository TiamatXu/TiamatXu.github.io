import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { localized, type Locale } from '@/lib/i18n';
import { ContributionGraph } from './contribution-graph';

export function ContributionProject({ lang }: { lang: Locale }) {
  const en = lang === 'en';
  return <div className="contribution-project">
    <p>{en ? 'Display your public GitHub contributions on your own site.' : '在个人网站上展示你在 GitHub 的公开贡献。'}</p>
    <div className="project-actions not-prose">
      <Link className="primary-button" href={localized('/notes/project/contribution-graph/guide', lang)}>{en ? 'Integration Guide' : '集成教程'}</Link>
      <a className="secondary-button" href="https://github.com/TiamatXu/github-contributions-graph" target="_blank" rel="noopener noreferrer">
        GitHub <ArrowUpRight size={18} aria-hidden />
      </a>
    </div>
    <div id="demo"><ContributionGraph showGuide={false} /></div>
    <div className="feature-grid not-prose">
      <section>
        <h2>{en ? 'Interactive calendar' : '按日期查看'}</h2>
        <p>{en ? 'Hover or use the arrow keys to check counts. Open a date for details on GitHub.' : '悬停或用方向键查看每日贡献次数。选择日期可在 GitHub 查看详情。'}</p>
      </section>
      <section>
        <h2>{en ? 'Dark mode' : '深色模式'}</h2>
        <p>{en ? 'Match the system theme or switch manually with a CSS class.' : '支持跟随系统切换深浅色，也可以通过 CSS 类手动切换。'}</p>
      </section>
      <section>
        <h2>{en ? 'No API token' : '无需 API 令牌'}</h2>
        <p>{en ? 'The included script reads public GitHub contributions from HTML without an API token.' : '配套脚本直接从 GitHub 的公开页面读取贡献数据。'}</p>
      </section>
    </div>
  </div>;
}
