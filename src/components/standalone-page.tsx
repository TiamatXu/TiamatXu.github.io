import type { ReactNode } from 'react';
import { Comments } from './giscus';

export function StandalonePage({ title, label, children }: { title: string; label?: string; children: ReactNode }) {
  return <article className="standalone-page" data-page-kind="standalone">
    {label && <p>{label}</p>}
    <h1>{title}</h1>
    <div className="standalone-content">{children}</div>
    <Comments />
  </article>;
}
