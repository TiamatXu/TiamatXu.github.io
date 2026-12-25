'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { localized, splitPath } from '@/lib/i18n';

export default function NotFound() {
  const { lang } = splitPath(usePathname());
  return <main className="not-found">
    <h1>{lang === 'en' ? 'Page not found' : '没有找到这篇内容'}</h1>
    <p>{lang === 'en' ? 'Browse the directory to find another article.' : '可以从目录重新找到要阅读的文章。'}</p>
    <Link className="primary-button" href={localized('/#sitemap', lang)}>{lang === 'en' ? 'Browse the directory' : '查看站点目录'}</Link>
  </main>;
}
