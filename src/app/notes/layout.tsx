import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { navigation, site } from '@/lib/site';

export default function Layout({ children }: { children: ReactNode }) {
  return <DocsLayout tree={source.pageTree} nav={{ title: <span className="site-wordmark"><img src="/logo.svg" width="24" height="24" alt="" />{site.name}</span>, mode: 'top' }} links={navigation} githubUrl={site.github}>{children}</DocsLayout>;
}
