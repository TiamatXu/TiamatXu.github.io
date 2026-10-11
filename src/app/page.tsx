import Link from 'next/link';
import { site } from '@/lib/site';

export default function HomePage() {
  return <main className="mx-auto max-w-4xl p-12"><h1 className="text-4xl">{site.title}</h1><p className="my-6">{site.description}</p><Link href="/notes">阅读笔记</Link></main>;
}
