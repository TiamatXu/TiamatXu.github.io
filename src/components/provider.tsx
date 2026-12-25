'use client';

import { useRouter } from 'next/navigation';
import { i18n, localized, type Locale } from '@/lib/i18n';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Translations } from 'fumadocs-ui/i18n';
import type { ReactNode } from 'react';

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

export function Provider({ children, lang = 'zh' }: { children: ReactNode; lang?: Locale }) {
  const router = useRouter();
  return <RootProvider i18n={{
    locale: lang, defaultLanguage: i18n.defaultLanguage, hideLocale: i18n.hideLocale,
    locales: [{ locale: 'zh', name: '中文' }, { locale: 'en', name: 'English' }],
    translations: lang === 'zh' ? translations : undefined,
    onLocaleChange(value) {
      if (value !== 'zh' && value !== 'en') throw new Error(`不支持的语言：${value}`);
      router.push(localized(location.pathname + location.search + location.hash, value));
    },
  }}>{children}</RootProvider>;
}
