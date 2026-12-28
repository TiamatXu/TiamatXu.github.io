'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import type { Root, Separator } from 'fumadocs-core/page-tree';
import { useTOC } from 'fumadocs-core/toc';
import { useTreeContext } from 'fumadocs-ui/contexts/tree';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  Sidebar, SidebarCollapseTrigger, SidebarProvider, SidebarTrigger, useSidebar,
  type SidebarProps, type SidebarProviderProps,
} from 'fumadocs-ui/layouts/notebook/slots/sidebar';
import { Footer, type FooterProps } from 'fumadocs-ui/layouts/notebook/page/slots/footer';
import { PanelLeft } from 'lucide-react';
import { ArticleSections } from './article-sections';
import { SiteHeader, ThemeButton } from './site-header';

function useHasSection() {
  const { root, full } = useTreeContext();
  return root !== full;
}

function DocsHeader() {
  const hasSection = useHasSection();
  const { collapsed, mode } = useSidebar();
  const { locale } = useI18n();
  const toggleLabel = collapsed
    ? (locale === 'en' ? 'Show sidebar' : '展开侧栏')
    : (locale === 'en' ? 'Collapse sidebar' : '收起侧栏');
  return <SiteHeader variant="docs" sidebarActions={hasSection && <>
    <SidebarTrigger className="docs-sidebar-open"><PanelLeft size={18} /></SidebarTrigger>
    {mode === 'full' && <SidebarCollapseTrigger className="docs-sidebar-collapse" aria-label={toggleLabel}>
      <PanelLeft size={18} />
    </SidebarCollapseTrigger>}
  </>} />;
}

function SectionLabel({ item }: { item: Separator }) {
  if (item.icon === 'unpublished') return <span aria-disabled="true" className="sidebar-placeholder">{item.name}</span>;
  return <h2 className="sidebar-group">{item.name}</h2>;
}

function SectionSidebar(props: SidebarProps) {
  const { mode, open, setOpen } = useSidebar();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (mode === 'drawer' && open) {
      panel.current?.querySelector<HTMLButtonElement>('[aria-controls="nd-sidebar-mobile"]')?.focus();
    }
  }, [mode, open]);
  if (!useHasSection()) return null;
  return <Sidebar {...props} ref={panel} banner={<ArticleSections />} components={{ Separator: SectionLabel }}
    onKeyDown={event => {
      if (mode !== 'drawer' || event.key !== 'Escape' || event.defaultPrevented || !event.currentTarget.contains(event.target as Node)) return;
      setOpen(false);
      document.querySelector<HTMLButtonElement>('.docs-sidebar-open')?.focus();
    }}
  />;
}

function SectionProvider(props: SidebarProviderProps) {
  const hasSection = useHasSection();
  return <SidebarProvider {...props} collapsible={hasSection} />;
}

export function SectionFooter(props: FooterProps) {
  return useHasSection() ? <Footer {...props} /> : null;
}

const sectionSidebar = {
  root: SectionSidebar, provider: SectionProvider, trigger: SidebarTrigger, collapseTrigger: SidebarCollapseTrigger, useSidebar,
};

export function ArticleLayout({ tree, children }: { tree: Root; children: ReactNode }) {
  return <DocsLayout
    tree={tree}
    tabs={false}
    nav={{ mode: 'top' }}
    slots={{ header: DocsHeader, sidebar: sectionSidebar, themeSwitch: ThemeButton }}
    containerProps={{ style: { '--fd-header-height': 'var(--header-height)' } as CSSProperties }}
  >{children}</DocsLayout>;
}

// Fumadocs clips its path to the active headings. Fit the gradient to that range.
export function OutlineGradient() {
  const toc = useTOC();
  const gradient = useRef<SVGLinearGradientElement>(null);
  useEffect(() => {
    const paint = gradient.current!;
    const list = paint.closest('#nd-toc')!.querySelector<HTMLElement>('.article-outline')!;
    let previous = 0;
    function update() {
      const anchors = list.querySelectorAll<HTMLAnchorElement>(':scope > a');
      const active = toc.get().map(item => item.active);
      const first = anchors[active.indexOf(true)];
      const last = anchors[active.lastIndexOf(true)];
      if (!first || !last) return;
      const top = first.offsetTop + parseFloat(getComputedStyle(first).paddingTop);
      const bottom = last.offsetTop + last.clientHeight - parseFloat(getComputedStyle(last).paddingBottom);
      paint.setAttribute('y1', String(top));
      paint.setAttribute('y2', String(bottom));
      const position = top + bottom;
      if (previous !== position) list.dataset.direction = position < previous ? 'up' : 'down';
      previous = position;
    }
    const observer = new ResizeObserver(update);
    observer.observe(list);
    toc.listen(update);
    update();
    return () => { observer.disconnect(); toc.unlisten(update); };
  }, [toc]);
  return <svg width="0" height="0" aria-hidden className="absolute"><defs>
    <linearGradient id="outline-gradient" ref={gradient} gradientUnits="userSpaceOnUse" x1="0" x2="0">
      <stop offset="0" stopColor="var(--prism-start)" />
      <stop offset="0.5" stopColor="var(--prism-mid)" />
      <stop offset="1" stopColor="var(--prism-end)" />
    </linearGradient>
  </defs></svg>;
}
