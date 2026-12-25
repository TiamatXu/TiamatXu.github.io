'use client';

import { useEffect, useState } from 'react';
import Giscus from '@giscus/react';
import { usePathname } from 'fumadocs-core/framework';
import { splitPath } from '@/lib/i18n';
import { useTheme } from 'next-themes';

export function Comments() {
  const pathname = usePathname();
  const en = splitPath(pathname).lang === 'en';
  const { resolvedTheme } = useTheme();
  const [origin, setOrigin] = useState<string>();
  useEffect(() => setOrigin(window.location.origin), []);
  return <section className="comments" aria-label={en ? 'Comments' : '文章评论'}><h2>{en ? 'Comments' : '评论'}</h2>
    {origin && resolvedTheme && <Giscus
      key={pathname} repo="TiamatXu/TiamatXu.github.io" repoId="R_kgDOQupP8Q"
      category="Announcements" categoryId="DIC_kwDOQupP8c4C1GUE" mapping="pathname" strict="0"
      reactionsEnabled="1" emitMetadata="0" inputPosition="top" theme={`${origin}/giscus.css?theme=${resolvedTheme}`}
      lang={en ? 'en' : 'zh-CN'} loading="lazy"
    />}
  </section>;
}
