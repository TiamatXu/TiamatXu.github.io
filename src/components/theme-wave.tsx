'use client';

import { useTheme } from 'next-themes';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { prepareLens, startLens, warmLens } from './theme-lens';

const reduceEffects = '(prefers-reduced-motion: reduce), (prefers-contrast: more), (prefers-reduced-transparency: reduce)';

// RGB, from the trailing edge to the leading edge.
const palettes = {
  Aurora: {
    dark: [[80, 140, 255], [160, 110, 255], [255, 110, 180], [255, 190, 140]],
    light: [[110, 150, 255], [180, 130, 255], [255, 130, 190], [255, 180, 120]],
  },
  Halo: {
    dark: [[255, 150, 60], [255, 190, 70], [255, 225, 120], [255, 245, 210]],
    light: [[255, 140, 50], [255, 175, 60], [245, 200, 80], [255, 225, 150]],
  },
  Frost: {
    dark: [[80, 220, 175], [70, 195, 225], [180, 240, 150], [235, 255, 245]],
    light: [[40, 190, 150], [50, 170, 210], [140, 210, 90], [180, 235, 215]],
  },
  Spark: {
    dark: [[140, 100, 255], [200, 130, 255], [255, 200, 110], [255, 235, 170]],
    light: [[130, 95, 240], [185, 125, 245], [245, 185, 80], [250, 215, 120]],
  },
};
type Palette = keyof typeof palettes;
const paletteNames = Object.keys(palettes) as Palette[];

export function ThemeWave() {
  const { theme, resolvedTheme } = useTheme();
  const previous = useRef(theme);
  const lastPalette = useRef<Palette | null>(null);

  useEffect(() => {
    if (!('activeViewTransition' in document) || matchMedia(reduceEffects).matches) return;
    const controller = new AbortController();
    function warmUp(event: Event) {
      if (!(event.target instanceof Element) || !event.target.closest('[data-theme-toggle]')) return;
      controller.abort();
      warmLens();
    }
    document.addEventListener('pointerover', warmUp, { signal: controller.signal });
    document.addEventListener('focusin', warmUp, { signal: controller.signal });
    return () => controller.abort();
  }, []);

  // Switching to or from system can keep the same resolved color scheme.
  useLayoutEffect(() => {
    const changed = previous.current && previous.current !== theme;
    previous.current = theme;
    const transition = (document as Document & { activeViewTransition?: ViewTransition | null }).activeViewTransition;
    if (!changed || !transition || matchMedia(reduceEffects).matches) return;

    const buttons = document.querySelectorAll('button[data-theme-toggle]');
    const button = Array.from(buttons).find(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const x = Math.round(rect.left + rect.width / 2);
    const y = Math.round(rect.top + rect.height / 2);
    const width = innerWidth;
    const height = innerHeight;
    const radiusY = Math.max(y, height - y);
    const radiusX = Math.max(radiusY, width * 1.4);

    const root = document.documentElement;
    transition.types.add('theme-wave');
    const choices = paletteNames.filter(name => name !== lastPalette.current);
    const palette = choices[Math.floor(Math.random() * choices.length)];
    const dark = resolvedTheme === 'dark';
    const rings = palettes[palette][dark ? 'dark' : 'light'];
    const lens = prepareLens();
    if (!lens) {
      root.style.setProperty('--wave-x', x + 'px');
      root.style.setProperty('--wave-y', y + 'px');
      root.style.setProperty('--wave-scale', `${radiusX / 100}, ${radiusY / 100}`);
      rings.forEach((rgb, i) => root.style.setProperty(`--wave-ring-${i}`, rgb.join(' ')));
      transition.types.add('theme-ring');
    }
    let stop: (() => void) | undefined;
    const skip = () => transition.skipTransition();
    const onResize = () => {
      if (innerWidth !== width || innerHeight !== height) skip();
    };
    transition.ready.then(() => {
      lastPalette.current = palette;
      if (lens) {
        const reveal = document.getAnimations().find(a => a instanceof CSSAnimation && a.animationName === 'theme-reveal');
        if (reveal?.effect) stop = startLens(lens, reveal.effect, button, { x, y, radiusX, radiusY, dark, rings });
      }
      window.addEventListener('scroll', skip);
      window.addEventListener('resize', onResize);
    }, error => {
      if (error.name !== 'AbortError') throw error;
    });
    transition.finished.then(() => {
      window.removeEventListener('scroll', skip);
      window.removeEventListener('resize', onResize);
      stop?.();
      if (lens || root.matches(':active-view-transition-type(theme-wave)')) return;
      root.style.removeProperty('--wave-x');
      root.style.removeProperty('--wave-y');
      root.style.removeProperty('--wave-scale');
      rings.forEach((_, i) => root.style.removeProperty(`--wave-ring-${i}`));
    });
  }, [theme, resolvedTheme]);

  return null;
}
