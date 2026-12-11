// Pixel-reveal of the hero headline and subline: coarse-to-fine ink blocks ("Resolution").
// The text is drawn as 6 px -> 4 px -> 2 px blocks (400 ms each) on an aria-hidden overlay canvas,
// then the overlay is removed and the real text (which kept its layout and stayed selectable) shows.
// The inline head script in index.astro hides the text before first paint by adding .pa-pending
// to <html> (not under prefers-reduced-motion); this module plays only if that class is still
// there, and when it takes over it clears the head script's failsafe timer and keeps the text
// hidden itself (inline colour) through the start delay, then plays.

/** Geometry of one element, measured once. All lengths in device px from (X, Y). */
type Geo = {
  el: HTMLElement; dpr: number;
  X: number; Y: number;      // grid origin in the viewport: the element's top-left, on whole device px
  W: number; H: number;      // grid extent (covers all the text)
  base: number;              // CSS px from the top of a character's Range rect down to the baseline
};

const INK = '#231e16';
const COVER = 0.4;           // a block is ink when the glyphs cover at least this much of it
const SIZES = [6, 4, 2];     // CSS px per step, for the headline
const STEP_MS = 400;         // total = SIZES.length * STEP_MS = 1200 ms
const overlays: HTMLCanvasElement[] = [];

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function measure(el: HTMLElement): Geo {
  // Baseline: an empty zero-size inline-block's bottom edge IS the baseline of its line. Reading
  // it beats deriving it from canvas font metrics, which browsers round differently (up to
  // 0.5 CSS px off). It cannot change layout (no width, no height, sits on the baseline) and is
  // removed before anything is painted.
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  el.prepend(probe);
  const baseline = probe.getBoundingClientRect().bottom;
  probe.remove();
  const dpr = window.devicePixelRatio || 1, box = el.getBoundingClientRect();
  const X = Math.round(box.left * dpr), Y = Math.round(box.top * dpr);
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = [...range.getClientRects()].filter(r => r.width);
  const right = rects.length ? Math.max(...rects.map(r => r.right)) : box.right;
  const pad = 2 * Math.max(1, Math.round(2 * dpr)); // room for ink past the last advance
  return {
    el, dpr, X, Y,
    W: Math.ceil(right * dpr - X) + pad, H: Math.max(1, Math.round(box.bottom * dpr) - Y),
    base: rects.length ? baseline - rects[0].top : 0, // every line uses the same font: one offset
  };
}

/** Horizontal runs [x, y, length], in blocks, of the blocks where on(x, y). */
function runs(cols: number, rows: number, on: (x: number, y: number) => boolean) {
  const out: [number, number, number][] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (!on(x, y)) continue;
    let n = 1;
    while (x + n < cols && on(x + n, y)) n++;
    out.push([x, y, n]);
    x += n; // block x+n is known to be off
  }
  return out;
}

/** Puts the overlay in place and returns frame(t), t in ms since the start: step i covers [i, i+1) * STEP_MS. */
function resolution(g: Geo) {
  const { el, dpr, X, Y, W, H } = g, cs = getComputedStyle(el);
  // Rasterise the text offscreen, each character exactly where the browser laid it out. The font
  // is set at its CSS size and the context scaled, as the browser does (same font selection).
  // Positions come from per-character Range rects, which already include the h1's letter-spacing,
  // so ctx.letterSpacing stays at its default 0.
  const src = canvas(W, H).getContext('2d', { willReadFrequently: true })!;
  const size = parseFloat(cs.fontSize);
  src.setTransform(dpr, 0, 0, dpr, -X, -Y); // CSS viewport px in, grid device px out
  src.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  src.textBaseline = 'alphabetic';
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let node; (node = walker.nextNode() as Text | null);) for (let i = 0; i < node.data.length; i++) {
    if (!node.data[i].trim()) continue;
    range.setStart(node, i); range.setEnd(node, i + 1);
    const r = range.getClientRects()[0];
    if (r?.width) src.fillText(node.data[i], r.left, r.top + g.base);
  }
  const alpha = src.getImageData(0, 0, W, H).data;
  // Glyph coverage per block, for each block size; the grid starts at the element's top-left.
  // 6/4/2 px for the headline; halved (3/2/1 px) for the small subline, where 6 px blocks would
  // leave two rows of noise instead of letter shapes.
  const scale = Math.min(1, Math.round(size / 18) / 2);
  const frames = SIZES.map(px => {
    const b = Math.max(1, Math.round(px * scale * dpr)), cols = Math.ceil(W / b), rows = Math.ceil(H / b);
    const sum = new Uint32Array(cols * rows), min = COVER * 255 * b * b;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) sum[((y / b) | 0) * cols + ((x / b) | 0)] += alpha[(y * W + x) * 4 + 3];
    return { b, blocks: runs(cols, rows, (x, y) => sum[y * cols + x] >= min) };
  });
  const cv = canvas(W, H), ctx = cv.getContext('2d')!;
  overlays.push(cv);
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:absolute;left:${X / dpr + window.scrollX}px;top:${Y / dpr + window.scrollY}px;width:${W / dpr}px;height:${H / dpr}px;pointer-events:none`;
  ctx.fillStyle = INK;
  document.body.append(cv);
  el.style.color = 'transparent'; // real text keeps its layout and stays selectable
  let shown = -1;
  return (t: number) => {
    const step = t <= 0 ? -1 : Math.min(frames.length - 1, Math.floor(t / STEP_MS));
    if (step === shown) return;
    shown = step;
    ctx.clearRect(0, 0, W, H);
    const f = frames[step];
    if (f) for (const [x, y, n] of f.blocks) ctx.fillRect(x * f.b, y * f.b, n * f.b, f.b);
  };
}

const html = document.documentElement;
const els = [...document.querySelectorAll<HTMLElement>('#heading, .hero .subline')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let raf = 0, wait = 0;

// temporary: remove once a delay is chosen. Start delay (ms of blank paper before the sequence),
// chosen with ?delay=0|250|500|1000 or the preview bar; default 500.
const DELAYS = [0, 250, 500, 1000];
const param = Number(new URLSearchParams(location.search).get('delay') || NaN);
let delay = DELAYS.includes(param) ? param : 500;

/** End the animation (or cancel it, e.g. on resize) and hand off to the real text. */
function finish() {
  cancelAnimationFrame(raf);
  clearTimeout(wait);
  window.removeEventListener('resize', finish); // the geometry was measured once
  overlays.splice(0).forEach(c => c.remove());
  for (const el of els) el.style.removeProperty('color');
  html.classList.remove('pa-pending');
}

/** Blank paper for `delay` ms, then 6 -> 4 -> 2 px -> crisp. */
function play() {
  finish();
  for (const el of els) el.style.color = 'transparent'; // layout kept; replaces .pa-pending
  html.classList.remove('pa-pending');
  window.addEventListener('resize', finish);
  wait = window.setTimeout(() => {
    const frames = els.map(el => resolution(measure(el))); // the only layout reads
    const t0 = performance.now();
    const tick = () => {
      const t = performance.now() - t0;
      if (t >= SIZES.length * STEP_MS) return finish();
      frames.forEach(frame => frame(t));
      raf = requestAnimationFrame(tick);
    };
    tick();
  }, delay);
}

if (html.classList.contains('pa-pending') && !reduced) {
  // Take over: disarm the head script's failsafe so it cannot reveal the text mid-delay.
  // If the failsafe already fired, .pa-pending is gone and we never get here: the visible text
  // is not hidden again (only an explicit click in the preview bar replays it).
  clearTimeout((window as unknown as { __paFailsafe?: number }).__paFailsafe);
  play();
} else {
  finish();
}

// temporary: remove once a delay is chosen (preview bar; not shown under reduced motion).
const bar = document.querySelector<HTMLElement>('[data-preview-chrome]');
if (bar && !reduced) {
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>('[data-delay]')];
  const mark = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.delay) === delay)));
  mark();
  bar.hidden = false;
  bar.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.delay !== undefined) {
      delay = Number(b.dataset.delay);
      const url = new URL(location.href);
      url.searchParams.set('delay', String(delay));
      history.replaceState(history.state, '', url);
      mark();
    }
    play();
  });
}
