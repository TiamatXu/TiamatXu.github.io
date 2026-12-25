import { StandalonePage } from '@/components/standalone-page';
import { BashBuilder } from '@/components/bash-builder';
import { standalonePages } from '@/lib/standalone-pages';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { alternates } from '@/lib/i18n';

const page = standalonePages.bashBuilder;
const enTitle = 'Linux Bash Builder';

export async function generateMetadata({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return { title: lang === 'en' ? enTitle : page.title, alternates: alternates(page.url, lang) };
}

export default async function BashBuilderPage({ params }: LocaleProps) {
  const lang = routeLocale(await params);
  return <StandalonePage title={lang === 'en' ? enTitle : page.title}>
    <BashBuilder lang={lang} />
  </StandalonePage>;
}
