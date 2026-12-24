'use client';

import type { ReactNode } from 'react';

export function HeroPanel({ children }: { children: ReactNode }) {
  return (
    <section className="hero-wrapper" onPointerMove={event => {
      if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      event.currentTarget.style.setProperty('--drift', `translate(${x * 96}px, ${y * 40}px)`);
    }}>
      <div className="hero-spectrum" aria-hidden />
      <span className="hero-monument" aria-hidden />
      {children}
    </section>
  );
}
