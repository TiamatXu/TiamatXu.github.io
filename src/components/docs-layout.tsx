'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePathname } from 'fumadocs-core/framework';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { flattenTree, getPageTreeRoots, type Item, type Root, type Separator } from 'fumadocs-core/page-tree';
import { useTOC } from 'fumadocs-core/toc';
import { TreeContextProvider, useTreeContext } from 'fumadocs-ui/contexts/tree';
import { SidebarItem } from 'fumadocs-ui/components/sidebar/base';
import { useI18n } from 'fumadocs-ui/contexts/i18n';
import {
  Sidebar, SidebarCollapseTrigger, SidebarProvider, SidebarTrigger, useSidebar,
  type SidebarProps, type SidebarProviderProps,
} from 'fumadocs-ui/layouts/notebook/slots/sidebar';
import { Footer, type FooterProps } from 'fumadocs-ui/layouts/notebook/page/slots/footer';
import { ChevronLeft, PanelLeft } from 'lucide-react';
import { SiteHeader } from './site-header';

function useHasSection() {
  const { root, full } = useTreeContext();
  return root !== full;
}

function DocsHeader() {
  const hasSection = useHasSection();
  return <SiteHeader variant="docs" sidebarActions={hasSection && <>
    <SidebarTrigger className="docs-sidebar-open"><PanelLeft size={18} /></SidebarTrigger>
    <SidebarCollapseTrigger className="docs-sidebar-collapse"><PanelLeft size={18} /></SidebarCollapseTrigger>
  </>} />;
}

function SectionLabel({ item }: { item: Separator }) {
  if (item.icon === 'unpublished') return <span aria-disabled="true" className="sidebar-placeholder">{item.name}</span>;
  return <h2 className="sidebar-group">{item.name}</h2>;
}

function SectionSidebar(props: SidebarProps) {
  const { root, full } = useTreeContext();
  const pathname = usePathname();
  const { locale } = useI18n();
  const [overview, setOverview] = useState<string>();
  if (root === full) return null;
  const en = locale === 'en';
  const showAll = overview === pathname;
  const allDocs = en ? 'All docs' : '全部文档';
  const sections: Root = {
    $id: full.$id + '-sections', name: allDocs,
    children: getPageTreeRoots(full).filter(section => section !== full).map(section => {
      const first = flattenTree(section.children)[0];
      if (!first) throw new Error(`栏目缺少入口：${section.name}`);
      return { type: 'page', name: section.name, url: first.url };
    }),
  };
  const current = flattenTree(root.children)[0].url;
  function SectionLink({ item }: { item: Item }) {
    return <SidebarItem href={item.url} onClick={event => {
      if (item.url === current) event.preventDefault();
      setOverview(undefined);
    }}>{item.name}</SidebarItem>;
  }
  return <TreeContextProvider tree={showAll ? sections : full}>
    <Sidebar {...props}
      banner={<div className="section-heading">
        {!showAll && <button type="button" onClick={() => setOverview(pathname)}
          aria-label={en ? 'Back to all sections' : '返回全部分区'}><ChevronLeft size={16} />{allDocs}</button>}
        <strong>{showAll ? allDocs : root.name}</strong>
      </div>}
      components={showAll ? { Item: SectionLink } : { Separator: SectionLabel }}
    />
  </TreeContextProvider>;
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
