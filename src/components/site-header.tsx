'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Github, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { navigation, site } from '@/lib/site';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const { setOpenSearch } = useSearchContext();
  useEffect(() => {
    setMounted(true);
    const onScroll = () => setFloating(window.scrollY > 24);
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);

  return <header className="site-header" data-floating={floating}>
    <div className="site-nav">
      <Link href="/" className="site-wordmark"><img src="/logo.svg" width="28" height="28" alt="" />{site.name}</Link>
      <nav className="desktop-navigation" aria-label="主导航">
        <details className="nav-dropdown"><summary>笔记 / AI 专栏</summary><div><Link href="/notes">全部笔记</Link><Link href="/notes/ai/agent/introduction">Agent 前沿</Link><Link href="/notes/ai/rag/introduction">RAG 检索增强生成</Link><Link href="/notes/memo/introduction">全栈备忘录</Link></div></details>
        {navigation.slice(2).map(item => <Link href={item.url} key={item.url}>{item.text}</Link>)}
      </nav>
      <div className="nav-actions">
        <button aria-label="搜索文章" onClick={() => setOpenSearch(true)}><Search size={18} /></button>
        <button aria-label="切换深浅主题" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} disabled={!mounted}>{mounted && resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <a href={site.github} aria-label="GitHub 主页"><Github size={18} /></a>
        <button className="mobile-menu-toggle" aria-label={open ? '关闭导航' : '打开导航'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
    {open && <nav id="mobile-navigation" className="mobile-navigation" aria-label="移动导航">{navigation.map(item => <Link href={item.url} key={item.url}>{item.text}</Link>)}</nav>}
  </header>;
}
