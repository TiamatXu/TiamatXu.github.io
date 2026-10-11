import Link from 'next/link';
import { ContributionGraph } from './contribution-graph';

export function ContributionProject() {
  return <div className="contribution-project"><p>一个完全独立的 GitHub 风格贡献图组件。</p><div className="project-actions not-prose"><Link className="primary-button" href="/notes/project/contribution-graph/guide">集成教程</Link><a className="secondary-button" href="https://github.com/TiamatXu/github-contributions-graph" target="_blank" rel="noopener noreferrer">GitHub Repo</a></div><div className="feature-grid not-prose"><section><h2>暗黑模式支持</h2><p>适配系统深色/浅色偏好，支持通过类名手动切换主题颜色。</p></section><section><h2>无 API 限制</h2><p>自带数据抓取脚本，通过爬取 HTML 获取公开贡献数据，无需 GitHub API Token。</p></section><section><h2>交互友好</h2><p>内置 Tooltip 提示，支持点击跳转到对应日期的 GitHub 详情页。</p></section></div><h2 id="demo">Demo</h2><ContributionGraph showGuide={false} /></div>;
}
