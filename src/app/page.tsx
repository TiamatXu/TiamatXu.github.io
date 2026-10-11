import { sitePages } from '../../.source/server';
import { getMDXComponents } from '@/mdx-components';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Comments } from '@/components/giscus';

export default function HomePage() {
  const page = sitePages.find(page => page.info.path === 'index.mdx');
  if (!page) throw new Error('首页 MDX 内容缺失。');
  const MDX = page.body;
  return <><SiteHeader /><main id="main-content"><MDX components={getMDXComponents()} /><div className="home-section"><Comments /></div></main><SiteFooter /></>;
}
