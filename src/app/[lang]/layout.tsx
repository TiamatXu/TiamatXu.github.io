import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Provider } from '@/components/provider';
import { site } from '@/lib/site';
import localFont from 'next/font/local';
import { routeLocale, type LocaleProps } from '@/lib/route-locale';
import { i18n } from '@/lib/i18n';
import '../globals.css';

const jetbrainsMono = localFont({
  src: [
    { path: '../../fonts/JetBrainsMono-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/JetBrainsMono-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-jetbrains-mono', display: 'swap',
});

export function generateStaticParams() {
  return i18n.languages.map(lang => ({ lang }));
}

export async function generateMetadata({ params }: LocaleProps): Promise<Metadata> {
  const lang = routeLocale(await params);
  const title = lang === 'en' ? site.name : site.title;
  const description = lang === 'en' ? site.descriptionEn : site.description;
  return {
    metadataBase: new URL(site.url), title: { default: title, template: `%s | ${site.name}` },
    description, authors: [{ name: site.name, url: site.github }],
    icons: { icon: { url: '/favicon.ico', type: 'image/x-icon', sizes: '16x16 32x32 48x48 64x64' }, apple: '/logo.png' },
    openGraph: { title, description, locale: lang === 'en' ? 'en_US' : 'zh_CN', type: 'website', images: ['/logo.png'] },
  };
}

export default async function RootLayout({ children, params }: LocaleProps & { children: ReactNode }) {
  const lang = routeLocale(await params);
  return <html lang={lang === 'en' ? 'en' : 'zh-CN'} className={jetbrainsMono.variable} suppressHydrationWarning data-scroll-behavior="smooth">
    <body>
      <Provider lang={lang}>{children}</Provider>
      {process.env.VERCEL_ENV === 'production' && process.env.PAGES_BUILD !== '1' && (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      )}
    </body>
  </html>;
}
