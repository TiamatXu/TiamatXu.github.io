import Link from 'next/link';
import { localized, type Locale } from '@/lib/i18n';
import { ContributionGraph } from './contribution-graph';

export function ContributionProject({ lang }: { lang: Locale }) {
  const en = lang === 'en';
  return <div className="contribution-project">
    <p>{en ? 'A standalone GitHub-style contribution graph.' : '一个完全独立的 GitHub 风格贡献图组件。'}</p>
    <div className="project-actions not-prose">
      <Link className="primary-button" href={localized('/notes/project/contribution-graph/guide', lang)}>{en ? 'Integration guide' : '集成教程'}</Link>
      <a className="secondary-button" href="https://github.com/TiamatXu/github-contributions-graph" target="_blank" rel="noopener noreferrer">GitHub Repo</a>
    </div>
    <div className="feature-grid not-prose">
      <section><h2>{en ? 'Dark mode' : '暗黑模式支持'}</h2><p>{en ? 'Match the system theme or switch manually with a CSS class.' : '适配系统深色/浅色偏好，支持通过类名手动切换主题颜色。'}</p></section>
      <section><h2>{en ? 'No API token' : '无 API 限制'}</h2><p>{en ? 'The included script reads public GitHub contributions from HTML without an API token.' : '自带数据抓取脚本，通过爬取 HTML 获取公开贡献数据，无需 GitHub API Token。'}</p></section>
      <section><h2>{en ? 'Interactive calendar' : '交互友好'}</h2><p>{en ? 'Hover or focus to see a count. Select a date to view its activity on GitHub.' : '内置 Tooltip 提示，支持点击跳转到对应日期的 GitHub 详情页。'}</p></section>
    </div>
    <h2 id="demo">Demo</h2>
    <ContributionGraph showGuide={false} />
  </div>;
}
