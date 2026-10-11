'use client';

import Giscus from '@giscus/react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';

export function Comments() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  return <section className="comments" aria-label="文章评论"><h2>评论</h2><Giscus
    key={pathname} repo="TiamatXu/TiamatXu.github.io" repoId="R_kgDOQupP8Q"
    category="Announcements" categoryId="DIC_kwDOQupP8c4C1GUE" mapping="pathname" strict="0"
    reactionsEnabled="1" emitMetadata="0" inputPosition="top" theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
    lang="zh-CN" loading="lazy"
  /></section>;
}
