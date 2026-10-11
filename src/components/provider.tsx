'use client';

import { RootProvider } from 'fumadocs-ui/provider/next';
import type { ReactNode } from 'react';

export function Provider({ children }: { children: ReactNode }) {
  return <RootProvider i18n={{ locale: 'zh-CN', translations: {
    search: '搜索文章', searchNoResult: '没有找到结果', toc: '本页目录', tocNoHeadings: '暂无目录',
    lastUpdate: '最后更新', previousPage: '上一篇', nextPage: '下一篇',
  } }}>{children}</RootProvider>;
}
