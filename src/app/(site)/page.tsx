import type { Metadata } from 'next';
import { Home } from '@/components/home';
import { Comments } from '@/components/giscus';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return <><Home /><div className="home-section"><Comments /></div></>;
}
