import { Home } from '@/components/home';
import { Comments } from '@/components/giscus';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { alternates } from '@/lib/i18n';

export async function generateMetadata({ params }: LocaleProps) {
  return { alternates: alternates('/', routeLocale(await params)) };
}

export default async function HomePage({ params }: LocaleProps) {
  return <><Home lang={routeLocale(await params)} /><div className="home-section"><Comments /></div></>;
}
