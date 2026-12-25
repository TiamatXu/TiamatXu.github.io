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
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { PanelLeft } from 'lucide-react';
import { ArticleSections } from './article-sections';
import { SiteHeader } from './site-header';

function useHasSection() {
  const { root, full } = useTreeContext();
  return root !== full;
}

function DocsHeader() {
  const hasSection = useHasSection();
  const { collapsed, mode } = useSidebar();
  const { locale } = useI18n();
  return <SiteHeader variant="docs" sidebarActions={hasSection && <>
    <SidebarTrigger className="docs-sidebar-open"><PanelLeft size={18} /></SidebarTrigger>
    {mode === 'full' && !collapsed && <SidebarCollapseTrigger className="docs-sidebar-collapse"
      aria-label={locale === 'en' ? 'Collapse sidebar' : '收起侧栏'}><PanelLeft size={18} /></SidebarCollapseTrigger>}
  </>} />;
}

function SectionLabel({ item }: { item: Separator }) {
  if (item.icon === 'unpublished') return <span aria-disabled="true" className="sidebar-placeholder">{item.name}</span>;
  return <h2 className="sidebar-group">{item.name}</h2>;
}

function SectionSidebar(props: SidebarProps) {
  const { collapsed, mode } = useSidebar();
  const { locale } = useI18n();
  if (!useHasSection()) return null;

  return <>
    <Sidebar {...props} banner={<ArticleSections />} components={{ Separator: SectionLabel }} />
    {mode === 'full' && collapsed && <div className="docs-sidebar-panel">
      <SidebarCollapseTrigger aria-label={locale === 'en' ? 'Show sidebar' : '展开侧栏'}><PanelLeft size={18} /></SidebarCollapseTrigger>
      <SearchTrigger />
    </div>}
  </>;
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
    slots={{ header: DocsHeader, sidebar: sectionSidebar }}
    containerProps={{ style: { '--fd-header-height': '75px' } as CSSProperties }}
  >{children}</DocsLayout>;
}

// Fumadocs owns the path and scroll tracking. Fit the stroke to its active range.
export function OutlineGradient() {
  const toc = useTOC();
  const gradient = useRef<SVGLinearGradientElement>(null);
  useEffect(() => {
    const paint = gradient.current!;
    const list = paint.closest('#nd-toc')!.querySelector<HTMLElement>('.article-outline')!;
    let previous = 0;
    function update() {
      const anchors = list.querySelectorAll<HTMLAnchorElement>('a');
      const active = toc.get().map(item => item.active);
      const first = anchors[active.indexOf(true)];
      const last = anchors[active.lastIndexOf(true)];
      if (!first || !last) return;
      const top = first.offsetTop + parseFloat(getComputedStyle(first).paddingTop);
      const bottom = last.offsetTop + last.offsetHeight - parseFloat(getComputedStyle(last).paddingBottom);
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
      <stop offset="0.5" stopColor="var(--blue-500)" />
      <stop offset="1" stopColor="var(--copper)" />
    </linearGradient>
  </defs></svg>;
}
