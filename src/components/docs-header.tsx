'use client';

import { useNotebookLayout } from 'fumadocs-ui/layouts/notebook';
import { PanelLeft } from 'lucide-react';
import { SiteHeader } from './site-header';

export function DocsHeader() {
  const { slots } = useNotebookLayout();
  const sidebar = slots.sidebar;
  return <SiteHeader variant="docs" sidebarActions={sidebar && <>
    <sidebar.trigger className="docs-sidebar-open"><PanelLeft size={18} /></sidebar.trigger>
    <sidebar.collapseTrigger className="docs-sidebar-collapse"><PanelLeft size={18} /></sidebar.collapseTrigger>
  </>} />;
}
