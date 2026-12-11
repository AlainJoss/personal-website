// Pixel-reveal of the hero headline and subline: coarse-to-fine ink blocks ("Resolution").
// The text is drawn on an aria-hidden overlay canvas as 6 px blocks (held 600 ms), then 4 px
// (400 ms), then 2 px (400 ms); at 1400 ms the overlay is removed and the real text (which kept
// its layout and stayed selectable) shows. There is no blank wait: the coarsest frame is drawn
// synchronously as soon as the module runs.
// The inline head script in index.astro hides the text before first paint by adding .pa-pending
// to <html> (not under prefers-reduced-motion); this module plays only if that class is still
// there. When it takes over it clears the head script's failsafe timer, hides the text itself
// (inline colour), draws frame 0 and removes .pa-pending, all in one task, so the first paint
// after it runs already shows the pixelated text.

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

/** Puts the overlay in place and returns frame(t), t in ms since the start: step i covers [steps[i], steps[i + 1]). */
function resolution(g: Geo, steps: number[]) {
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
    let step = 0;
    while (step < frames.length - 1 && t >= steps[step + 1]) step++;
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
let raf = 0;

// temporary: remove once a hold time is chosen. Hold of the coarse first step (ms), chosen with
// ?hold=600|1000|1500|2000|3000 or the preview bar; default 1000. Steps 2 and 3 stay 400 ms each.
const HOLDS = [600, 1000, 1500, 2000, 3000];
const asked = Number(new URLSearchParams(location.search).get('hold') || NaN);
let hold = HOLDS.includes(asked) ? asked : 1000;

/** End the animation (or cancel it, e.g. on resize) and hand off to the real text. */
function finish() {
  cancelAnimationFrame(raf);
  window.removeEventListener('resize', finish); // the geometry was measured once
  overlays.splice(0).forEach(c => c.remove());
  for (const el of els) el.style.removeProperty('color');
  html.classList.remove('pa-pending');
}

/** Coarse step from t = 0 (drawn now), held for the chosen hold -> 4 px (400 ms) -> 2 px (400 ms) -> crisp. */
function play() {
  finish();
  const steps = [0, hold, hold + 400, hold + 800]; // step i covers [steps[i], steps[i + 1])
  const frames = els.map(el => resolution(measure(el), steps)); // the only layout reads; hides the text inline
  const t0 = performance.now();
  frames.forEach(frame => frame(0)); // step 0, synchronously, before .pa-pending goes
  html.classList.remove('pa-pending');
  window.addEventListener('resize', finish);
  const tick = () => {
    const t = performance.now() - t0;
    if (t >= steps[steps.length - 1]) return finish();
    frames.forEach(frame => frame(t));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

if (html.classList.contains('pa-pending') && !reduced) {
  // Take over: disarm the head script's failsafe so it cannot reveal the text mid-animation.
  // If the failsafe already fired, .pa-pending is gone and we never get here, so text that is
  // already visible is never hidden again.
  clearTimeout((window as unknown as { __paFailsafe?: number }).__paFailsafe);
  try { play(); } catch { finish(); } // never leave the text hidden
} else {
  finish();
}

// temporary: remove once a hold time is chosen (preview bar; not shown under reduced motion).
const bar = document.querySelector<HTMLElement>('[data-preview-chrome]');
if (bar && !reduced) {
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>('[data-hold]')];
  const mark = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.hold) === hold)));
  mark();
  bar.hidden = false;
  bar.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    if (b.dataset.hold !== undefined) {
      hold = Number(b.dataset.hold);
      const url = new URL(location.href);
      url.searchParams.set('hold', String(hold));
      history.replaceState(history.state, '', url);
      mark();
    }
    clearTimeout((window as unknown as { __paFailsafe?: number }).__paFailsafe);
    try { play(); } catch { finish(); }
  });
}
