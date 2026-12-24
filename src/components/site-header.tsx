'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { FullSearchTrigger, SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { Github, Menu, X } from 'lucide-react';
import { isActive, navigation, site, type NavigationItem } from '@/lib/site';

function NavigationItems({ items, pathname }: { items: NavigationItem[]; pathname: string }) {
  return items.map(item => {
    if (item.items) return (
      <div className="nav-group" key={item.text}>
        <span className="nav-group-title">{item.text}</span>
        <NavigationItems items={item.items} pathname={pathname} />
      </div>
    );
    if (item.url) {
      const external = item.url.startsWith('https://');
      return <Link
        key={item.text} href={item.url}
        aria-current={pathname === item.url ? 'page' : isActive(item, pathname) ? 'location' : undefined}
        target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
      >{item.text}</Link>;
    }
    if (item.disabled) return <span className="nav-placeholder" aria-disabled="true" key={item.text}>{item.text}</span>;
    throw new Error(`导航项缺少链接或子菜单：${item.text}`);
  });
}

function Navigation({ pathname }: { pathname: string }) {
  return navigation.map(item => {
    if (!item.items) return <NavigationItems items={[item]} pathname={pathname} key={item.text} />;
    return (
      <details name="site-navigation" className="nav-dropdown" data-active={isActive(item, pathname)} key={item.text}>
        <summary>{item.text}</summary>
        <div><NavigationItems items={item.items} pathname={pathname} /></div>
      </details>
    );
  });
}

function DesktopNavigation({ pathname }: { pathname: string }) {
  const nav = useRef<HTMLElement>(null);

  function dismiss(restoreFocus = false) {
    const current = nav.current?.querySelector('details[open]');
    if (!(current instanceof HTMLDetailsElement)) return;
    current.open = false;
    if (restoreFocus) current.querySelector('summary')?.focus();
  }

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) dismiss();
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <nav ref={nav} className="desktop-navigation" aria-label="主导航"
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) dismiss(); }}
      onKeyDown={event => { if (event.key === 'Escape') dismiss(true); }}
      onClick={event => { if ((event.target as Element).closest('a')) dismiss(); }}
    >
      <Navigation pathname={pathname} />
    </nav>
  );
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button className="mobile-menu-toggle" aria-label="打开导航" aria-haspopup="dialog"
      aria-expanded={open} aria-controls="mobile-navigation"
      onClick={() => { drawer.current?.showModal(); setOpen(true); }}
    ><Menu size={20} /></button>
    <dialog id="mobile-navigation" ref={drawer} aria-label="网站导航"
      onClose={() => setOpen(false)}
      onClick={event => {
        if (event.target === event.currentTarget || (event.target as Element).closest('a')) drawer.current?.close();
      }}
    >
      <div className="drawer-content">
        <div className="drawer-header">
          <ThemeSwitch mode="light-dark-system" aria-label="主题" />
          <button aria-label="关闭导航" onClick={() => drawer.current?.close()}><X size={20} /></button>
        </div>
        {open && <nav className="mobile-navigation" aria-label="移动导航"><Navigation pathname={pathname} /></nav>}
        <a className="drawer-github" href={site.github}><Github size={18} />GitHub 主页</a>
      </div>
    </dialog>
  </>;
}

export function SiteHeader({ variant = 'site', sidebarActions }: { variant?: 'site' | 'docs'; sidebarActions?: ReactNode }) {
  const pathname = usePathname();
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    if (variant !== 'site') return;
    const onScroll = () => setFloating(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [variant]);

  return (
    <header id={variant === 'docs' ? 'nd-subnav' : undefined} className="site-header" data-layout={variant} data-floating={floating}>
      <div className="site-nav">
        <Link href="/" className="site-wordmark"><img src="/logo.svg" width="28" height="28" alt="" />{site.name}</Link>
        {variant === 'docs' && <FullSearchTrigger aria-label="搜索文章" />}
        <DesktopNavigation key={pathname} pathname={pathname} />
        <div className="nav-actions">
          <SearchTrigger />
          <a href={site.github} aria-label="GitHub 主页"><Github size={18} /></a>
          <ThemeSwitch mode="light-dark-system" aria-label="主题" />
          {sidebarActions}
          <MobileNavigation key={pathname} pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
