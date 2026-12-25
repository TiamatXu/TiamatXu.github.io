import { StandalonePage } from '@/components/standalone-page';
import { standalonePages } from '@/lib/standalone-pages';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { alternates } from '@/lib/i18n';

const page = standalonePages.website;
const enTitle = 'About this site';

export async function generateMetadata({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return { title: lang === 'en' ? enTitle : page.title, alternates: alternates(page.url, lang) };
}

export default async function WebsitePage({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return <StandalonePage title={lang === 'en' ? enTitle : page.title}>
    <p>{lang === 'en' ? enTitle : page.body}</p>
  </StandalonePage>;
}
