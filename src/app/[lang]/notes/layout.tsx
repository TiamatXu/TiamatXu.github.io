import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { ArticleLayout } from '@/components/docs-layout';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';

export default async function Layout({ children, params }: LocaleProps & { children: ReactNode }) {
  const lang = routeLocale(await params);
  return <ArticleLayout key={lang} tree={source.getPageTree(lang)}>{children}</ArticleLayout>;
}
