import type { ReactNode } from 'react';
import { Comments } from './giscus';

export function StandalonePage({ title, children }: { title: string; children: ReactNode }) {
  return <article className="standalone-page" data-page-kind="standalone"><h1>{title}</h1><div className="standalone-content">{children}</div><Comments /></article>;
}
