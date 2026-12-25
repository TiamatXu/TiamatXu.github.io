'use client';

import { useEffect } from 'react';

// Some browsers use only the first frame of an SVG favicon. Replay the
// original SVG's keyframes on the active tab, without polling in the background.
async function loadFrames() {
  const response = await fetch('/tiamat.svg');
  if (!response.ok) throw new Error(`无法读取潮汐图标：HTTP ${response.status}`);
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
  const motion = svg.querySelector('path.motion');
  const animation = motion?.querySelector('animate');
  if (!motion || !animation) throw new Error('潮汐图标缺少路径动画');
  const duration = parseFloat(animation.getAttribute('dur')!) * 1000;
  const times = animation.getAttribute('keyTimes')!.split(';').map(t => Number(t) * duration);
  const values = animation.getAttribute('values')!.split(';');
  if (values.length !== times.length || !duration) throw new Error('潮汐图标的关键帧不完整');

  animation.remove();
  svg.querySelector('.still')?.remove();
  motion.removeAttribute('class');
  return values.slice(0, -1).map((path, i) => {
    motion.setAttribute('d', path.trim());
    const href = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    return { href, delay: times[i + 1] - times[i] };
  });
}

export function TideFavicon() {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.type = 'image/svg+xml';
    let frames: Awaited<ReturnType<typeof loadFrames>> | undefined;
    let timer: number;

    function tick(i = 0) {
      if (!frames) return;
      icon.href = frames[i].href;
      if (!icon.isConnected) document.head.append(icon);
      const next = (i + 1) % frames.length;
      timer = window.setTimeout(() => tick(next), frames[i].delay);
    }
    function update() {
      window.clearTimeout(timer);
      if (reduced.matches || document.hidden) {
        icon.href = '/tiamat-static.svg';
        if (!icon.isConnected) document.head.append(icon);
      } else tick();
    }
    let mounted = true;
    loadFrames().then(data => {
      if (!mounted) return;
      frames = data;
      update();
    });
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      mounted = false;
      window.clearTimeout(timer);
      icon.remove();
      reduced.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return null;
}
