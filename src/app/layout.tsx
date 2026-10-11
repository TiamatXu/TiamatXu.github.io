import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Provider } from '@/components/provider';
import { site } from '@/lib/site';
import localFont from 'next/font/local';
import './globals.css';

const jetbrainsMono = localFont({
  src: [
    { path: '../fonts/JetBrainsMono-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/JetBrainsMono-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-jetbrains-mono', display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url), title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description, authors: [{ name: site.name, url: site.github }], icons: { icon: '/favicon.ico' },
  openGraph: { title: site.title, description: site.description, locale: 'zh_CN', type: 'website', images: ['/logo.png'] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="zh-CN" className={jetbrainsMono.variable} suppressHydrationWarning data-scroll-behavior="smooth"><body><Provider>{children}</Provider></body></html>;
}
