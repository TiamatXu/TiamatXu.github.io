import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { navigation, site } from '@/lib/site';

export default function Layout({ children }: { children: ReactNode }) {
  return <DocsLayout tree={source.pageTree} nav={{ title: site.name }} links={navigation} githubUrl={site.github}>{children}</DocsLayout>;
}
