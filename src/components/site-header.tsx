'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from 'next-themes';
import { usePathname } from 'fumadocs-core/framework';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { LanguageSelect } from 'fumadocs-ui/layouts/shared/slots/language-select';
import { localized, splitPath } from '@/lib/i18n';
import { Github, Languages, Menu, Monitor, Moon, Sun, X } from 'lucide-react';
import { activeSection, isActive, menuFor, site, type NavigationItem } from '@/lib/site';

const themes = [
  { value: 'light', icon: Sun, zh: '明亮', en: 'Light' },
  { value: 'dark', icon: Moon, zh: '黑暗', en: 'Dark' },
  { value: 'system', icon: Monitor, zh: '跟随系统', en: 'System' },
];

export function ThemeButton() {
  const { theme, setTheme } = useTheme();
  const en = useI18n().locale === 'en';
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <button type="button" data-theme-toggle="" disabled aria-label={en ? 'Theme' : '主题'} />;

  const index = themes.findIndex(item => item.value === theme);
  const current = themes[index];
  if (!current) throw new Error(`未知主题：${theme}`);
  const next = themes[(index + 1) % themes.length];
  const label = en ? `Current theme is ${current.en}. Switch to ${next.en}` : `当前主题为${current.zh}，切换到${next.zh}`;

  function cycleTheme() {
    if (document.startViewTransition) document.startViewTransition(() => flushSync(() => setTheme(next.value)));
    else setTheme(next.value);
  }

  return <button type="button" data-theme-toggle="" aria-label={label} title={label} onClick={cycleTheme}>
    <current.icon size={19} aria-hidden />
  </button>;
}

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
        key={item.text} href={item.url} prefetch={item.prefetch}
        aria-current={pathname === item.url ? 'page' : isActive(item, pathname) ? 'location' : undefined}
        target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
      >{item.text}</Link>;
    }
    if (item.disabled) return <span className="nav-placeholder" aria-disabled="true" key={item.text}>{item.text}</span>;
    throw new Error(`导航项缺少链接或子菜单：${item.text}`);
  });
}

function Navigation({ pathname }: { pathname: string }) {
  return menuFor(splitPath(pathname).lang).map(item => {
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
    <nav ref={nav} className="desktop-navigation" aria-label={splitPath(pathname).lang === 'en' ? 'Main navigation' : '主导航'}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) dismiss(); }}
      onKeyDown={event => { if (event.key === 'Escape') dismiss(true); }}
      onClick={event => { if ((event.target as Element).closest('a')) dismiss(); }}
    >
      <Navigation pathname={pathname} />
    </nav>
  );
}

function MobileNavigation({ pathname }: { pathname: string }) {
  const en = splitPath(pathname).lang === 'en';
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button className="mobile-menu-toggle" aria-label={en ? 'Open menu' : '打开导航'} aria-haspopup="dialog"
      aria-expanded={open} aria-controls="mobile-navigation"
      onClick={() => { drawer.current?.showModal(); setOpen(true); }}
    ><Menu size={20} /></button>
    <dialog id="mobile-navigation" ref={drawer} aria-label={en ? 'Site navigation' : '网站导航'}
      onClose={() => setOpen(false)}
      onClick={event => {
        if (event.target === event.currentTarget || (event.target as Element).closest('a')) drawer.current?.close();
      }}
    >
      <div className="drawer-content">
        <div className="drawer-header">
          <ThemeButton />
          <button aria-label={en ? 'Close menu' : '关闭导航'} onClick={() => drawer.current?.close()}><X size={20} /></button>
        </div>
        {open && <nav className="mobile-navigation" aria-label={en ? 'Mobile navigation' : '移动导航'}><Navigation pathname={pathname} /></nav>}
        <a className="drawer-github" href={site.github}><Github size={18} />{en ? 'GitHub profile' : 'GitHub 主页'}</a>
      </div>
    </dialog>
  </>;
}

export function SiteHeader({ variant = 'site', sidebarActions }: { variant?: 'site' | 'docs'; sidebarActions?: ReactNode }) {
  const pathname = usePathname();
  const { lang } = splitPath(pathname);
  const en = lang === 'en';
  const section = activeSection(pathname, lang);
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    const onScroll = () => setFloating(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header id={variant === 'docs' ? 'nd-subnav' : undefined} className="site-header" data-layout={variant} data-floating={floating}>
      <div className="site-nav">
        <div className="site-brand">
          <Link href={localized('/', lang)} className="site-wordmark" aria-label="Tiamat">
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet="/logo.png" />
              <img src="/logo.svg" width="36" height="36" alt="" />
            </picture>
            <span>Tiamat</span>
          </Link>
          {section && <><span aria-hidden>/</span><Link href={section.url} prefetch={section.url === pathname ? false : undefined} className="site-section">{section.text}</Link></>}
          {sidebarActions}
        </div>
        <DesktopNavigation key={pathname} pathname={pathname} />
        <div className="nav-actions">
          {variant === 'site' && <SearchTrigger />}
          <LanguageSelect className="language-select"><Languages size={18} /></LanguageSelect>
          <ThemeButton />
          <a href={site.github} aria-label={en ? 'GitHub profile' : 'GitHub 主页'}><Github size={19} /></a>
          <MobileNavigation key={pathname} pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
