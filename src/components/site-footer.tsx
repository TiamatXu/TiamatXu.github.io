import Link from 'next/link';
import { site } from '@/lib/site';

const links = [
  { text: 'BashBuilder', url: '/bash-builder' },
  { text: '备忘录', url: '/notes/memo/introduction' },
  { text: 'AI 专栏', url: '/notes/ai/agent/introduction' },
  { text: '项目', url: '/project/contribution-graph' },
  { text: '关于', url: '/about/author' },
];

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-content"><div><Link href="/" className="site-wordmark">{site.name}</Link><p>{site.description}</p><a href={site.github}>GitHub</a></div><nav aria-label="页脚导航">{links.map(item => <Link key={item.url} href={item.url}>{item.text}</Link>)}</nav></div><p className="footer-license">© 2025.12–{new Date().getFullYear()} TiamatXu · <a href={`${site.repository}/blob/master/LICENSE`}>MIT License</a></p><div className="footer-watermark" aria-hidden>Tiamat Xu</div></footer>;
}
