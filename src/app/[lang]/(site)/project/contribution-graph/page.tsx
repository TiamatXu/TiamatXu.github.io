import { StandalonePage } from '@/components/standalone-page';
import { ContributionProject } from '@/components/contribution-project';
import { standalonePages } from '@/lib/standalone-pages';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { alternates } from '@/lib/i18n';

const page = standalonePages.contributionGraph;
const enTitle = 'GitHub contribution graph';

export async function generateMetadata({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return { title: lang === 'en' ? enTitle : page.title, alternates: alternates(page.url, lang) };
}

export default async function ContributionGraphPage({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return <StandalonePage title={lang === 'en' ? enTitle : page.title}>
    <ContributionProject lang={lang} />
  </StandalonePage>;
}
