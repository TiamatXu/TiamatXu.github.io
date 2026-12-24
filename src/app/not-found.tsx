import Link from 'next/link';

export default function NotFound() {
  return <main className="not-found"><h1>没有找到这篇内容</h1><p>可以从目录重新找到要阅读的文章。</p><Link className="primary-button" href="/#sitemap">查看站点目录</Link></main>;
}
