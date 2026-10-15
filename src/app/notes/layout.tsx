import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import type { CSSProperties, ReactNode } from 'react';
import { source } from '@/lib/source';
import { DocsHeader } from '@/components/docs-header';

export default function Layout({ children }: { children: ReactNode }) {
  return <DocsLayout tree={source.pageTree} nav={{ mode: 'top' }} slots={{ header: DocsHeader }} containerProps={{ style: { '--fd-header-height': '56px' } as CSSProperties }}>{children}</DocsLayout>;
}
