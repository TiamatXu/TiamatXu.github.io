// HTML-in-Canvas is newer than the DOM declarations in TypeScript 5.9.
interface LensContext extends WebGL2RenderingContext {
  texElementSubImage2D(target: number, level: number, x: number, y: number, element: Element): void;
}

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
  uv = vec2(p.x, 1. - p.y);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D page;
uniform vec2 size, origin, radius;
uniform vec3 rings[4];
uniform vec4 bounds, comments;
uniform float progress, dark;

float bell(float x) { return exp(-x * x); }

void main() {
  vec2 pos = uv * size;
  vec2 delta = (pos - origin) / radius;
  float distance = length(delta);
  // The front slows at the far edge while its brightness fades in real time.
  float travel = max(0., progress - .05) / .95;
  float front = 1. - exp(-6.2 * travel);
  float t = (distance - front) / .32;
  if (abs(t) > 1.6) discard;
  if (all(greaterThanEqual(pos, comments.xy)) && all(lessThan(pos, comments.zw))) discard;
  float energy = smoothstep(.015, .135, progress) * (1. - smoothstep(.13, .96, progress));

  // One continuous displacement across the crest, with a stronger pull at the bevel.
  float lens = 3.6 * t * bell(t * 2.);
  vec2 margin = min(pos - bounds.xy, bounds.zw - pos);
  float edge = min(margin.x, margin.y);
  if (edge < 0.) discard;
  float rim = clamp(radius.y * .07, 28., 80.);
  vec2 bevel = (1. - smoothstep(vec2(0.), vec2(rim), margin)) * sign(pos - .5 * (bounds.xy + bounds.zw));
  vec2 radial = delta / max(distance, .14);
  vec2 offset = radial * lens * clamp(radius.y * .014, 7., 16.);
  offset += bevel * rim * .18 * bell(t * 1.35);
  offset *= smoothstep(.06, .13, progress) * energy * smoothstep(vec2(0.), vec2(rim * .48), margin) / size;

  vec4 center = texture(page, uv - offset);
  vec3 rgb = vec3(texture(page, uv - offset * 1.08).r, center.g, texture(page, uv - offset * .92).b);
  vec4 d = (t - vec4(-.64, -.21, .21, .64)) * 2.35;
  vec4 w = exp(-d * d);
  vec3 hue = (rings[0]*w.x + rings[1]*w.y + rings[2]*w.z + rings[3]*w.w) / dot(w, vec4(1.));
  float band = bell(t * 1.24);
  vec3 tint = mix(rgb * hue, rgb + (1. - rgb) * hue, dark);
  rgb = mix(rgb, tint, energy * band * mix(.20, .32, dark));

  // Reflect light on faint rules without whitening high-contrast glyphs.
  float contrast = length(fwidth(center.rgb));
  float rule = smoothstep(.015, .09, contrast) * (1. - smoothstep(.22, .50, contrast));
  float glint = rule * mix(.12, .045, dark) + .21 * bell(edge / (rim * .16));
  rgb += (1. - rgb) * glint * band * energy;
  float alpha = center.a * (1. - smoothstep(1.25, 1.6, abs(t))) * smoothstep(0., .1, energy);
  color = vec4(rgb * alpha, alpha);
}`;

function createLens() {
  const canvas = document.createElement('canvas') as HTMLCanvasElement & { content?: string };
  canvas.setAttribute('content', 'drawable');
  if (canvas.content !== 'drawable') return;
  canvas.inert = true;
  canvas.className = 'theme-lens';
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false }) as LensContext | null;
  if (!gl || !gl.texElementSubImage2D) return;

  const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('无法创建主题透镜着色器');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  const texture = gl.createTexture();
  if (!texture) throw new Error('无法创建主题透镜纹理');
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.flush();
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  return { canvas, gl, program, uniform, limit, ready: false };
}

let lens: ReturnType<typeof createLens>;

export function warmLens() {
  if (!lens || lens.gl.isContextLost()) lens = createLens();
}

export function prepareLens() {
  warmLens();
  if (!lens) return;
  const { clientWidth, clientHeight } = document.documentElement;
  if (Math.max(clientWidth, clientHeight) * devicePixelRatio > lens.limit) return;
  // Querying link status during hover would block input until compilation finishes.
  if (!lens.ready) {
    const { gl, program } = lens;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? '主题透镜编译失败');
    gl.useProgram(program);
    lens.ready = true;
  }
  return lens;
}

interface Wave {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  dark: boolean;
  rings: number[][];
}

export function startLens(renderer: NonNullable<typeof lens>, timing: AnimationEffect, button: Element, wave: Wave) {
  const { canvas, gl, uniform } = renderer;
  const { x, y, radiusX, radiusY, dark, rings } = wave;
  const { clientWidth: width, clientHeight: height } = document.documentElement;
  canvas.width = Math.round(width * devicePixelRatio);
  canvas.height = Math.round(height * devicePixelRatio);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.uniform2f(uniform('size'), width, height);
  gl.uniform2f(uniform('origin'), x, y);
  gl.uniform2f(uniform('radius'), radiusX, radiusY);
  gl.uniform1f(uniform('dark'), Number(dark));
  gl.uniform3fv(uniform('rings[0]'), rings.flat().map(value => value / 255));
  const progress = uniform('progress');
  const panel = button.closest<HTMLElement>('dialog[open], #nd-sidebar-mobile');
  // Import into an inert document so the copy never starts a second Giscus widget.
  const inert = document.createElement('template').content.ownerDocument;
  const snapshot = inert.createElement('div');
  snapshot.setAttribute('drawable', '');
  const content = panel ? [panel] : document.querySelectorAll('body > .site-header, body > main, body > .site-footer, body > #nd-notebook-layout');
  for (const element of content) snapshot.append(inert.importNode(element, true));
  snapshot.querySelectorAll('giscus-widget, iframe, script, video, audio').forEach(el => el.remove());
  const comments = snapshot.querySelector<HTMLElement>('.comments');
  if (comments) {
    // Reserve the full height before setting scrollTop, and leave the live iframe visible.
    const original = document.querySelector('.comments')!;
    const rect = original.getBoundingClientRect();
    comments.style.height = rect.height + 'px';
    const top = original.querySelector('h2')!.getBoundingClientRect().bottom;
    gl.uniform4f(uniform('comments'), rect.left, top, rect.right, rect.bottom);
  } else {
    gl.uniform4f(uniform('comments'), 0, 0, 0, 0);
  }
  const logos = Array.from(snapshot.querySelectorAll<HTMLImageElement>('.site-wordmark img, .hero-art img'));
  if (panel) {
    // A cloned dialog loses its modal sizing. Pin it to the original content box.
    const rect = panel.getBoundingClientRect();
    gl.uniform4f(uniform('bounds'), rect.left, rect.top, rect.right, rect.bottom);
    const copy = snapshot.firstElementChild as HTMLElement;
    Object.assign(copy.style, { position: 'absolute', left: rect.x + 'px', top: rect.y + 'px',
      width: rect.width + 'px', height: rect.height + 'px', margin: '0' });
    if (panel.matches('dialog')) snapshot.className = 'site-header';
  } else {
    gl.uniform4f(uniform('bounds'), 0, 0, width, height);
  }
  const scrollers = '.fd-scroll-container, .contribution-scroll, [data-id$="-viewport"]';
  const originals = Array.from(content).flatMap(el => Array.from(el.querySelectorAll(scrollers)));
  canvas.replaceChildren(snapshot);
  (panel ?? document.body).append(canvas);
  if (panel) snapshot.firstElementChild!.scrollTop = panel.scrollTop;
  else snapshot.scrollTop = window.scrollY;
  snapshot.querySelectorAll(scrollers).forEach((copy, index) => {
    copy.scrollLeft = originals[index].scrollLeft;
    copy.scrollTop = originals[index].scrollTop;
  });

  let frame = 0;
  function draw() {
    const time = timing.getComputedTiming().progress;
    if (time == null) return;
    gl.uniform1f(progress, time);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(draw);
  }
  // Changing canvas size or detaching the drawable during paint invalidates the capture.
  function paint() {
    // Cloned pictures may resolve their source one paint later.
    if (logos.some(image => !image.complete)) return;
    canvas.removeEventListener('paint', paint);
    gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, snapshot);
    frame = requestAnimationFrame(() => {
      snapshot.remove();
      draw();
    });
  }
  canvas.addEventListener('paint', paint);
  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener('paint', paint);
    canvas.remove();
    canvas.replaceChildren();
    canvas.width = canvas.height = 1;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  };
}
