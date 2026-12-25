import defaultComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import Link from 'fumadocs-core/link';
import { localized, type Locale } from '@/lib/i18n';
import type { MDXComponents } from 'mdx/types';

export function getMDXComponents(lang: Locale): MDXComponents {
  return {
    ...defaultComponents, Callout, Accordion, Accordions, Tab, Tabs,
    a: ({ href, ...props }) => <Link href={href && localized(href, lang)} {...props} />,
  };
}
