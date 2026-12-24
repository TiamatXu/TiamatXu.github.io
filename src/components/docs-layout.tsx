'use client';

import type { CSSProperties, ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import type { Root, Separator } from 'fumadocs-core/page-tree';
import { useTreeContext } from 'fumadocs-ui/contexts/tree';
import {
  Sidebar, SidebarCollapseTrigger, SidebarProvider, SidebarTrigger, useSidebar,
  type SidebarProps, type SidebarProviderProps,
} from 'fumadocs-ui/layouts/notebook/slots/sidebar';
import { Footer, type FooterProps } from 'fumadocs-ui/layouts/notebook/page/slots/footer';
import { PanelLeft } from 'lucide-react';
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
  return useHasSection() ? <Sidebar {...props} components={{ Separator: SectionLabel }} /> : null;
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
    containerProps={{ style: { '--fd-header-height': '56px' } as CSSProperties }}
  >{children}</DocsLayout>;
}
