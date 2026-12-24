import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/page';
import { source } from '@/lib/source';
import { getMDXComponents } from '@/mdx-components';
import { SectionFooter } from '@/components/docs-layout';
import { Comments } from '@/components/giscus';

type Props = { params: Promise<{ slug?: string[] }> };

export default async function Page({ params }: Props) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  const MDX = page.data.body;
  return <DocsPage
    toc={page.data.toc}
    full={page.data.full}
    slots={{ footer: SectionFooter }}
    footer={{ enabled: page.data.footer !== false, 'aria-label': '栏目翻页' }}
    breadcrumb={{ enabled: false }}
    tableOfContent={{ enabled: page.data.outline !== false }}
    tableOfContentPopover={{ enabled: page.data.outline !== false }}
    editOnGithub={page.data.editLink === false ? undefined : {
      owner: 'TiamatXu', repo: 'TiamatXu.github.io', sha: 'master', path: 'content/docs/' + page.path,
    }}
  >
    <DocsTitle>{page.data.title}</DocsTitle>
    {page.data.description && <DocsDescription>{page.data.description}</DocsDescription>}
    <DocsBody><MDX components={getMDXComponents()} /></DocsBody>
    <Comments />
  </DocsPage>;
}

export function generateStaticParams() { return source.generateParams(); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  return { title: page.data.title, description: page.data.description, alternates: { canonical: page.url } };
}
