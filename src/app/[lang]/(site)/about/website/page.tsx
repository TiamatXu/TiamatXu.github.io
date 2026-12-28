import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/site';
import { StandalonePage } from '@/components/standalone-page';
import { standalonePages } from '@/lib/standalone-pages';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { alternates, localized } from '@/lib/i18n';

const page = standalonePages.website;
const enTitle = 'About this site';

export async function generateMetadata({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return { title: lang === 'en' ? enTitle : page.title, alternates: alternates(page.url, lang) };
}

export default async function WebsitePage({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  const en = lang === 'en';
  return <StandalonePage title={en ? 'Tiamat Xu’s Website' : site.title} label={en ? enTitle : page.body}>
    <p>{en ? 'Built with Next.js, React and Fumadocs. I write the articles in MDX.' : '本站使用 Next.js、React 和 Fumadocs 构建，文章使用 MDX 编写。'}</p>
    <div className="project-actions">
      <Link className="primary-button" href={localized('/#sitemap', lang)}>{en ? 'Browse Directory' : '浏览目录'}</Link>
      <a className="secondary-button" href={site.repository}>{en ? 'View Source' : '查看源码'} <ArrowUpRight size={18} aria-hidden /></a>
    </div>
  </StandalonePage>;
}
