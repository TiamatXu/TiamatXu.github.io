'use client';

import { useEffect, useState } from 'react';
import { site } from '@/lib/site';

export function SiteAge({ initialDays }: { initialDays: number }) {
  const [days, setDays] = useState(initialDays);
  useEffect(() => {
    setDays(Math.floor((Date.now() - new Date(site.createdAt + 'T00:00:00+08:00').getTime()) / 86400000));
  }, []);
  return <span>创建于 {site.createdAt} · 已运行 {days} 天</span>;
}
