import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Provider } from '@/components/provider';
import { site } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url), title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description, authors: [{ name: site.name, url: site.github }], icons: { icon: '/favicon.ico' },
  openGraph: { title: site.title, description: site.description, locale: 'zh_CN', type: 'website', images: ['/logo.png'] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" suppressHydrationWarning><body><Provider>{children}</Provider></body></html>;
}
