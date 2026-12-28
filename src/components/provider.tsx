'use client';

import { useParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { FrameworkProvider, type Framework } from 'fumadocs-core/framework';
import { i18n, localized, splitPath, type Locale } from '@/lib/i18n';
import { RootProvider } from 'fumadocs-ui/provider/base';
import type { Translations } from 'fumadocs-ui/i18n';
import type { ReactNode } from 'react';
import { ThemeWave } from './theme-wave';

const translations = {
  'Choose a language(language switcher)': '选择语言',
  'Choose a language(language switcher)(aria-label)': '选择语言',
  'Search(search dialog)': '搜索文章',
  'Search(search trigger)': '搜索文章',
  'Close Search(search dialog)(aria-label)': '关闭搜索',
  'Open Search(search trigger)(aria-label)': '搜索文章',
  'No results found(search dialog)': '没有找到结果',
  'On this page(table of contents)': '本页目录',
  'No Headings(table of contents)': '暂无目录',
  'Table of Contents(inline table of contents)': '本页目录',
  'Previous Page(pagination)': '上一篇',
  'Next Page(pagination)': '下一篇',
  'Last updated on(page footer)': '最后更新于',
  'Edit on GitHub(edit page)': '在 GitHub 编辑',
  'Copy Text(code block)(aria-label)': '复制代码',
  'Copied Text(code block)(aria-label)': '代码已复制',
  'Copy Anchor Link(heading anchor)(aria-label)': '复制章节链接',
  'Copied Anchor Link(heading anchor)(aria-label)': '章节链接已复制',
  'Copy Link(accordion)(aria-label)': '复制折叠区链接',
  'Copied Link(accordion)(aria-label)': '折叠区链接已复制',
  'Open Sidebar(aria-label)': '打开侧栏',
  'Open Sidebar(sidebar)(aria-label)': '打开侧栏',
  'Close Sidebar(aria-label)': '关闭侧栏',
  'Close Sidebar(sidebar)(aria-label)': '关闭侧栏',
  'Collapse Sidebar(sidebar)(aria-label)': '收起侧栏',
  'Hide Sidebar(sidebar)': '隐藏侧栏',
  'Show Sidebar(sidebar)': '显示侧栏',
  'Light(theme switcher)(aria-label)': '浅色',
  'Dark(theme switcher)(aria-label)': '深色',
  'System(theme switcher)(aria-label)': '跟随系统',
  'Toggle Theme(theme switcher)(aria-label)': '切换深浅主题',
  'Theme(site menu)': '主题',
  'Options(aria-label)': '选项',
} satisfies Partial<Translations>;

// Next prerenders /zh/… while readers and Fumadocs see the unprefixed URL.
function usePublicPathname() {
  const pathname = usePathname();
  const { lang, path } = splitPath(pathname);
  return lang === 'zh' ? path : pathname;
}

const PageLink: Framework['Link'] = ({ href, ...props }) => {
  if (href === undefined) throw new Error('站内链接缺少 href');
  return <Link {...props} href={href} />;
};

const PageImage: Framework['Image'] = ({ src, alt, width, height, ...props }) => {
  if (!src || alt === undefined) throw new Error('图片缺少 src 或 alt');
  return <Image {...props} src={src} alt={alt} width={width === undefined ? undefined : Number(width)}
    height={height === undefined ? undefined : Number(height)} />;
};

export function Provider({ children, lang = 'zh' }: { children: ReactNode; lang?: Locale }) {
  const router = useRouter();
  return <FrameworkProvider usePathname={usePublicPathname} useParams={useParams} useRouter={useRouter} Link={PageLink} Image={PageImage}>
    <RootProvider search={{ options: { type: 'static', api: '/api/search.json' } }} i18n={{
      locale: lang, defaultLanguage: i18n.defaultLanguage, hideLocale: i18n.hideLocale,
      locales: [{ locale: 'zh', name: '中文' }, { locale: 'en', name: 'English' }],
      translations: lang === 'zh' ? translations : undefined,
      onLocaleChange(value) {
        if (value !== 'zh' && value !== 'en') throw new Error(`不支持的语言：${value}`);
        router.push(localized(location.pathname + location.search + location.hash, value));
      },
    }}>{children}<ThemeWave /></RootProvider>
  </FrameworkProvider>;
}
