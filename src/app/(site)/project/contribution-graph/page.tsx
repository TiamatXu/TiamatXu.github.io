import type { Metadata } from 'next';
import { StandalonePage } from '@/components/standalone-page';
import { ContributionProject } from '@/components/contribution-project';
import { standalonePages } from '@/lib/standalone-pages';

const page = standalonePages.contributionGraph;
export const metadata: Metadata = { title: page.title, alternates: { canonical: page.url } };

export default function ContributionGraphPage() {
  return <StandalonePage title={page.title}><ContributionProject /></StandalonePage>;
}
