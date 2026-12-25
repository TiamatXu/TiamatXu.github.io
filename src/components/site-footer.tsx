import Link from 'next/link';
import { localized, type Locale } from '@/lib/i18n';
import { menuFor, navigationLinks, site } from '@/lib/site';

export function SiteFooter({ lang }: { lang: Locale }) {
  const links = menuFor(lang).map(item => {
    const entry = navigationLinks([item]).find(link => link.url.startsWith('/'));
    if (!entry) throw new Error(`栏目缺少站内入口：${item.text}`);
    return { text: item.text, url: entry.url, prefetch: item.prefetch };
  });
  return <footer className="site-footer">
    <div className="footer-content">
      <div>
        <Link href={localized('/', lang)} className="site-wordmark">{site.name}</Link>
        <p>{lang === 'en' ? site.descriptionEn : site.description}</p>
        <a href={site.github}>GitHub</a>
      </div>
      <nav aria-label={lang === 'en' ? 'Footer navigation' : '页脚导航'}>
        {links.map(item => <Link key={item.url} href={item.url} prefetch={item.prefetch}>{item.text}</Link>)}
      </nav>
    </div>
    <p className="footer-license">© 2025.12–{new Date().getFullYear()} TiamatXu · <a href={`${site.repository}/blob/master/LICENSE`}>MIT License</a></p>
    <div className="footer-watermark" aria-hidden>Tiamat Xu</div>
  </footer>;
}
