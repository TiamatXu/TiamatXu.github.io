'use client';

import type { ReactNode } from 'react';

export function HeroPanel({ children }: { children: ReactNode }) {
  return <section className="hero-wrapper" onPointerMove={event => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--pointer-x', `${(event.clientX - rect.left) / rect.width * 100}%`);
    event.currentTarget.style.setProperty('--pointer-y', `${(event.clientY - rect.top) / rect.height * 100}%`);
  }}><div className="hero-spectrum" aria-hidden /><img className="hero-monument" src="/logo.svg" alt="" aria-hidden />{children}</section>;
}
