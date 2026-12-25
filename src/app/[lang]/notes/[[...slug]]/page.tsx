import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsBody, DocsDescription, DocsPage, DocsTitle, EditOnGitHub, PageLastUpdate } from 'fumadocs-ui/layouts/notebook/page';
import { source } from '@/lib/source';
import { routeLocale } from '@/lib/route-locale';
import { alternates } from '@/lib/i18n';
import { site } from '@/lib/site';
import { getMDXComponents } from '@/mdx-components';
import { OutlineGradient, SectionFooter } from '@/components/docs-layout';
import { ArticleSections } from '@/components/article-sections';
import { Comments } from '@/components/giscus';

type Props = { params: Promise<{ lang: string; slug?: string[] }> };

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const lang = routeLocale(await params);
  const page = source.getPage(slug, lang);
  if (!page) notFound();
  const untranslated = lang === 'en' && !page.path.endsWith('.en.mdx');
  const MDX = page.data.body;
  const showOutline = page.data.outline !== false && page.data.toc.length > 0;
  const modified = page.data.lastUpdated && page.data.lastModified;
  if (page.data.lastUpdated && !modified) throw new Error(`无法读取文章的 Git 更新时间：${page.path}`);
  return <DocsPage
    toc={page.data.toc}
    full={page.data.full}
    slots={{ footer: SectionFooter }}
    footer={{ enabled: page.data.footer !== false, 'aria-label': lang === 'en' ? 'Section pagination' : '栏目翻页' }}
    breadcrumb={{ enabled: false }}
    tableOfContent={{ enabled: showOutline, header: <OutlineGradient />, list: { className: 'article-outline' } }}
    tableOfContentPopover={{ enabled: showOutline, list: { className: 'article-outline' } }}
  >
    <ArticleSections standalone />
    {untranslated && <aside className="translation-notice" role="note">
      <strong>This page has no English version yet</strong>
      <p>The original Chinese text is shown below.</p>
    </aside>}
    <DocsTitle lang={untranslated ? 'zh-CN' : undefined}>{page.data.title}</DocsTitle>
    {page.data.description && <DocsDescription>{page.data.description}</DocsDescription>}
    <DocsBody lang={untranslated ? 'zh-CN' : undefined}><MDX components={getMDXComponents(lang)} /></DocsBody>
    <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6 empty:hidden">
      {page.data.editLink !== false && <EditOnGitHub href={`${site.repository}/edit/master/content/docs/${page.path}`} />}
      {modified && <PageLastUpdate date={new Date(modified)} />}
    </div>
    <Comments />
  </DocsPage>;
}

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return source.getPages(routeLocale(params)).map(page => ({ slug: page.slugs }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lang = routeLocale(await params);
  const page = source.getPage(slug, lang);
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description, alternates: alternates(page.url, lang) };
}
