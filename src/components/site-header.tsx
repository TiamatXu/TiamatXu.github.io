'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Github, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { navigation, site, type NavigationItem } from '@/lib/site';

function NavigationItems({ items, pathname }: { items: NavigationItem[]; pathname: string }) {
  return items.map(item => {
    if (item.items) return <div className="nav-group" key={item.text}><span className="nav-group-title">{item.text}</span><NavigationItems items={item.items} pathname={pathname} /></div>;
    if (item.url) return <Link href={item.url} key={item.text} aria-current={pathname === item.url ? 'page' : undefined} target={item.url.startsWith('https://') ? '_blank' : undefined} rel={item.url.startsWith('https://') ? 'noopener noreferrer' : undefined}>{item.text}</Link>;
    if (item.disabled) return <span className="nav-placeholder" aria-disabled="true" key={item.text}>{item.text}</span>;
    throw new Error(`导航项缺少链接或子菜单：${item.text}`);
  });
}

function Navigation({ pathname }: { pathname: string }) {
  return navigation.map(item => {
    if (!item.items) return <NavigationItems items={[item]} pathname={pathname} key={item.text} />;
    const active = item.activePaths?.some(path => pathname === path || pathname.startsWith(path + '/'));
    return <details name="site-navigation" className="nav-dropdown" data-active={active} key={item.text}><summary>{item.text}</summary><div><NavigationItems items={item.items} pathname={pathname} /></div></details>;
  });
}

export function SiteHeader({ variant = 'site', sidebarActions }: { variant?: 'site' | 'docs'; sidebarActions?: ReactNode }) {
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

  return <header id={variant === 'docs' ? 'nd-subnav' : undefined} className="site-header" data-layout={variant} data-floating={variant === 'site' && floating}>
    <div className="site-nav">
      <Link href="/" className="site-wordmark"><img src="/logo.svg" width="28" height="28" alt="" />{site.name}</Link>
      <nav className="desktop-navigation" aria-label="主导航" key={pathname}><Navigation pathname={pathname} /></nav>
      <div className="nav-actions">
        <button aria-label="搜索文章" onClick={() => setOpenSearch(true)}><Search size={18} /></button>
        <button aria-label="切换深浅主题" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} disabled={!mounted}>{mounted && resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <a href={site.github} aria-label="GitHub 主页"><Github size={18} /></a>
        {sidebarActions}
        <button className="mobile-menu-toggle" aria-label={open ? '关闭导航' : '打开导航'} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
    </div>
    {open && <nav id="mobile-navigation" className="mobile-navigation" aria-label="移动导航" onClick={event => { if ((event.target as Element).closest('a')) setOpen(false); }}><Navigation pathname={pathname} /></nav>}
  </header>;
}
