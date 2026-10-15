import type { Metadata } from 'next';
import { StandalonePage } from '@/components/standalone-page';
import { standalonePages } from '@/lib/standalone-pages';

const page = standalonePages.author;
export const metadata: Metadata = { title: page.title, alternates: { canonical: page.url } };

export default function AuthorPage() {
  return <StandalonePage title={page.title}><p>{page.body}</p></StandalonePage>;
}
