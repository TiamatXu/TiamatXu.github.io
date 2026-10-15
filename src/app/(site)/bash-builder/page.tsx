import type { Metadata } from 'next';
import { StandalonePage } from '@/components/standalone-page';
import { BashBuilder } from '@/components/bash-builder';
import { standalonePages } from '@/lib/standalone-pages';

const page = standalonePages.bashBuilder;
export const metadata: Metadata = { title: page.title, alternates: { canonical: page.url } };

export default function BashBuilderPage() {
  return <StandalonePage title={page.title}><BashBuilder /></StandalonePage>;
}
