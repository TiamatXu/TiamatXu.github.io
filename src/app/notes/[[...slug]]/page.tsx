import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsBody, DocsDescription, DocsPage, DocsTitle, EditOnGitHub, PageLastUpdate } from 'fumadocs-ui/layouts/notebook/page';
import { source } from '@/lib/source';
import { site } from '@/lib/site';
import { getMDXComponents } from '@/mdx-components';
import { OutlineGradient, SectionFooter } from '@/components/docs-layout';
import { Comments } from '@/components/giscus';

type Props = { params: Promise<{ slug?: string[] }> };

export default async function Page({ params }: Props) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  const MDX = page.data.body;
  const showOutline = page.data.outline !== false && page.data.toc.length > 0;
  const modified = page.data.lastUpdated && page.data.lastModified;
  if (page.data.lastUpdated && !modified) throw new Error(`无法读取文章的 Git 更新时间：${page.path}`);
  return <DocsPage
    toc={page.data.toc}
    full={page.data.full}
    slots={{ footer: SectionFooter }}
    footer={{ enabled: page.data.footer !== false, 'aria-label': '栏目翻页' }}
    breadcrumb={{ enabled: false }}
    tableOfContent={{ enabled: showOutline, header: <OutlineGradient />, list: { className: 'article-outline' } }}
    tableOfContentPopover={{ enabled: showOutline, list: { className: 'article-outline' } }}
  >
    <DocsTitle>{page.data.title}</DocsTitle>
    {page.data.description && <DocsDescription>{page.data.description}</DocsDescription>}
    <DocsBody><MDX components={getMDXComponents()} /></DocsBody>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6 empty:hidden">
      {page.data.editLink !== false && <EditOnGitHub href={`${site.repository}/edit/master/content/docs/${page.path}`} />}
      {modified && <PageLastUpdate date={new Date(modified)} />}
    </div>
    <Comments />
  </DocsPage>;
}

export function generateStaticParams() { return source.generateParams(); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description, alternates: { canonical: page.url } };
}
