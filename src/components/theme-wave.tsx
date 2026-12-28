'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Green encodes vertical displacement around the crest. Red stays neutral.
const lens = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300">
  <radialGradient id="lens" cx=".5" cy="1.3" r="1.22">
    <stop offset=".51" stop-color="#808080"/>
    <stop offset=".64" stop-color="#80ff80"/>
    <stop offset=".72" stop-color="#800080"/>
    <stop offset=".86" stop-color="#808080"/>
  </radialGradient>
  <rect width="100%" height="100%" fill="url(#lens)"/>
</svg>`);

export function ThemeWave() {
  const { resolvedTheme } = useTheme();
  const previous = useRef(resolvedTheme);
  const [wave, setWave] = useState<string>();

  useEffect(() => {
    const changed = previous.current && previous.current !== resolvedTheme;
    previous.current = resolvedTheme;
    if (changed && !matchMedia('(prefers-reduced-motion: reduce), (prefers-contrast: more), (prefers-reduced-transparency: reduce)').matches) {
      setWave(resolvedTheme);
    }
  }, [resolvedTheme]);

  if (!wave) return null;
  return createPortal(
    <div className="theme-wave" aria-hidden key={wave} onAnimationEnd={() => setWave(undefined)}>
      <svg width="0" height="0">
        <filter id="wave-lens" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feImage href={lens} preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale="10.8" />
          <feColorMatrix values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale="10" />
          <feColorMatrix values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
          <feDisplacementMap in="SourceGraphic" in2="map" xChannelSelector="R" yChannelSelector="G" scale="9.2" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />
          <feBlend in="red" in2="green" mode="screen" />
          <feBlend in2="blue" mode="screen" />
        </filter>
      </svg>
    </div>,
    document.querySelector('dialog[open]') ?? document.body,
  );
}
