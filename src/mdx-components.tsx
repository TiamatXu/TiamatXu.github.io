import defaultComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { ContributionGraph } from '@/components/contribution-graph';
import { IconShowcase } from '@/components/icon-showcase';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return { ...defaultComponents, Callout, Accordion, Accordions, Tab, Tabs, ContributionGraph, IconShowcase, ...components };
}
