import defaultComponents from 'fumadocs-ui/mdx';
import { Callout } from 'fumadocs-ui/components/callout';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import type { MDXComponents } from 'mdx/types';
import { BashBuilder } from '@/components/bash-builder';
import { ContributionGraph } from '@/components/contribution-graph';
import { ContributionProject } from '@/components/contribution-project';
import { Home } from '@/components/home';
import { IconShowcase } from '@/components/icon-showcase';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return { ...defaultComponents, Callout, Accordion, Accordions, Tab, Tabs, BashBuilder, ContributionGraph, ContributionProject, Home, IconShowcase, ...components };
}
