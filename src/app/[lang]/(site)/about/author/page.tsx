import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/site';
import { StandalonePage } from '@/components/standalone-page';
import { standalonePages } from '@/lib/standalone-pages';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { alternates, localized } from '@/lib/i18n';

const page = standalonePages.author;
const enTitle = 'About the author';

export async function generateMetadata({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return { title: lang === 'en' ? enTitle : page.title, alternates: alternates(page.url, lang) };
}

export default async function AuthorPage({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  const en = lang === 'en';
  return <StandalonePage title={site.name} label={en ? enTitle : page.body}>
    <p>{en ? 'I’m a full-stack developer. I write about Java, Linux, and building AI applications.' : '我是一名全栈开发者，在这里记录 Java、Linux 和 AI 应用开发中的所学与实践。'}</p>
    <div className="project-actions">
      <a className="primary-button" href={site.github}>GitHub <ArrowUpRight size={18} aria-hidden /></a>
      <Link className="secondary-button" href={localized('/about/website', lang)}>{en ? 'About This Site' : '关于本站'}</Link>
    </div>
  </StandalonePage>;
}
