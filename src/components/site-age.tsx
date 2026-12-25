'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';
import { site } from '@/lib/site';

export function SiteAge({ initialDays, lang }: { initialDays: number; lang: Locale }) {
  const [days, setDays] = useState(initialDays);
  useEffect(() => {
    setDays(Math.floor((Date.now() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000));
  }, []);
  if (lang === 'en') return <span>Since {site.createdAt} · {days} days online</span>;
  return <span>创建于 {site.createdAt} · 已运行 {days} 天</span>;
}
