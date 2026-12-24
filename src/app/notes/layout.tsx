import type { ReactNode } from 'react';
import { source } from '@/lib/source';
import { ArticleLayout } from '@/components/docs-layout';

export default function Layout({ children }: { children: ReactNode }) {
  return <ArticleLayout tree={source.pageTree}>{children}</ArticleLayout>;
}
