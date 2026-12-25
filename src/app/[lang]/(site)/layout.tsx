import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';

export default async function SiteLayout({ children, params }: LocaleProps & { children: ReactNode }) {
  const lang = routeLocale(await params);
  return <><SiteHeader /><main id="main-content">{children}</main><SiteFooter lang={lang} /></>;
}
