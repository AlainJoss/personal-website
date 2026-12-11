// Pixel-reveal of the hero headline and subline: ink blocks emerging from the paper.
// PREVIEW BUILD: four options sharing one tiny engine. Once one is chosen, delete the other
// three entries of OPTS, the switcher at the bottom, and whichever of reveal()'s two techniques
// is not used.
//
// Options 1-3 never draw anything: they reveal the REAL text block by block (clip-path made of
// device-pixel-aligned squares), so removing the clip at the end changes no pixel.
// Option 4 draws coarse ink blocks on an aria-hidden overlay canvas and swaps to the real text.

type Line = { x0: number; x1: number; y0: number; y1: number };
/** Geometry of one element, measured once per play. All lengths in device px from (X, Y). */
type Geo = {
  el: HTMLElement; k: number; dpr: number;
  b: number;                 // block size
  X: number; Y: number;      // grid origin in the viewport: the element's top-left, on whole device px
  ox: number; oy: number;    // the same origin, in CSS px relative to the element's box
  W: number; H: number;      // grid extent (covers all the text)
  lines: Line[];             // one per rendered text line, in reading order
  mask?: HTMLCanvasElement;
};
type Opt = { name: string; dur: number; start(g: Geo): (t: number) => void };

const INK = '#231e16';
const BLOCK = 2;            // CSS px, options 1-3
const COVER = 0.4;          // option 4: a block is ink when the glyph covers at least this much
const params = new URLSearchParams(location.search);
const MASK = params.get('tech') === 'mask'; // ?tech=mask: canvas mask-image instead of clip-path

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number, pow = 3) => 1 - (1 - clamp(v)) ** pow;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
/** Seeded integer hash -> [0, 1). Deterministic, so every frame is reproducible. */
function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// ---- engine -------------------------------------------------------------------------------

function measure(el: HTMLElement, k: number): Geo {
  const dpr = window.devicePixelRatio || 1, box = el.getBoundingClientRect();
  const X = Math.round(box.left * dpr), Y = Math.round(box.top * dpr);
  const range = document.createRange(), lines: Line[] = [];
  range.selectNodeContents(el);
  for (const r of range.getClientRects()) {
    if (!r.width) continue;
    const l = { x0: r.left * dpr - X, x1: r.right * dpr - X, y0: r.top * dpr - Y, y1: r.bottom * dpr - Y };
    const last = lines.at(-1);
    if (last && l.y0 < (last.y0 + last.y1) / 2) { last.x0 = Math.min(last.x0, l.x0); last.x1 = Math.max(last.x1, l.x1); }
    else lines.push(l);
  }
  const b = Math.max(1, Math.round(BLOCK * dpr));
  const right = lines.length ? Math.max(...lines.map(l => l.x1)) : box.width * dpr;
  return {
    el, k, dpr, b, X, Y, lines,
    ox: X / dpr - box.left, oy: Y / dpr - box.top,
    W: Math.ceil(right) + 2 * b, H: Math.max(1, Math.round(box.bottom * dpr) - Y),
  };
}

/** Horizontal runs [x, y, length], in blocks of b device px, of the blocks where on(x, y). */
function runs(g: Geo, b: number, on: (x: number, y: number) => boolean) {
  const out: [number, number, number][] = [], cols = Math.ceil(g.W / b), rows = Math.ceil(g.H / b);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (!on(x, y)) continue;
    let n = 1;
    while (x + n < cols && on(x + n, y)) n++;
    out.push([x, y, n]);
    x += n; // block x+n is known to be off
  }
  return out;
}

/** Options 1-3: show the element's own pixels only inside the blocks where on(x, y). */
function reveal(g: Geo, on: (x: number, y: number) => boolean) {
  const { el, b, dpr } = g;
  if (MASK) {
    const c = (g.mask ??= canvas(g.W, g.H)), ctx = c.getContext('2d')!;
    for (const [x, y, n] of runs(g, b, on)) ctx.fillRect(x * b, y * b, n * b, b); // monotonic: no clear needed
    const v = `url("${c.toDataURL()}") ${g.ox}px ${g.oy}px / ${g.W / dpr}px ${g.H / dpr}px no-repeat`;
    el.style.setProperty('-webkit-mask', v);
    el.style.setProperty('mask', v);
    return;
  }
  const u = b / dpr, n = (v: number) => +v.toFixed(3);
  let d = 'M0 0';
  for (const [x, y, len] of runs(g, b, on)) d += `M${n(g.ox + x * u)} ${n(g.oy + y * u)}h${n(len * u)}v${n(u)}h${n(-len * u)}z`;
  el.style.clipPath = `path("${d}")`;
}

// ---- the four options: t is ms since the start of the whole timeline -----------------------

/** 3. Left-to-right, line after line, with a Bayer-dithered leading edge. */
function sweep(g: Geo) {
  const EDGE = 0.14, total = g.lines.reduce((s, l) => s + l.x1 - l.x0, 0) || 1;
  let from = 0;
  const spans = g.lines.map((l, i) => {
    const share = (l.x1 - l.x0) / total, next = g.lines[i + 1];
    const span = { ...l, from, share, yEnd: next ? (l.y1 + next.y0) / 2 : Infinity };
    from += share;
    return span;
  });
  return (t: number) => {
    const q = easeOut((t - g.k * 120) / 560, 2); // progress along all lines laid end to end
    reveal(g, (x, y) => {
      const l = spans.find(s => (y + 0.5) * g.b < s.yEnd);
      if (!l) return q >= 1;
      const p = clamp((q - l.from) / l.share), pos = clamp(((x + 0.5) * g.b - l.x0) / (l.x1 - l.x0));
      return p * (1 + EDGE) - pos > EDGE * bayer(x, y);
    });
  };
}

/** 4. Coarse-to-fine: 6 px -> 4 px -> 2 px blocks (160 ms each) on an overlay canvas, then the real text. */
function resolution(g: Geo) {
  const { el, dpr, W, H } = g, cs = getComputedStyle(el);
  // Rasterise the text offscreen, each character exactly where the browser laid it out.
  const src = canvas(W, H).getContext('2d', { willReadFrequently: true })!;
  const size = parseFloat(cs.fontSize) * dpr;
  src.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  src.textBaseline = 'alphabetic';
  const m = src.measureText('Hg'), asc = m.fontBoundingBoxAscent ?? size * 0.9, desc = m.fontBoundingBoxDescent ?? size * 0.25;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let node; (node = walker.nextNode() as Text | null);) for (let i = 0; i < node.data.length; i++) {
    range.setStart(node, i); range.setEnd(node, i + 1);
    const r = range.getClientRects()[0];
    if (!r?.width || !node.data[i].trim()) continue;
    src.fillText(node.data[i], r.left * dpr - g.X, r.top * dpr - g.Y + (r.height * dpr - asc - desc) / 2 + asc);
  }
  const alpha = src.getImageData(0, 0, W, H).data;
  // Glyph coverage per block, for each block size; the grid starts at the element's top-left.
  // 6/4/2 px for the headline; halved (3/2/1 px) for the small subline, where 6 px blocks would
  // leave two rows of noise instead of letter shapes.
  const scale = Math.min(1, Math.round(size / dpr / 18) / 2);
  const grids = [6, 4, 2].map(px => {
    const b = Math.max(1, Math.round(px * scale * dpr)), cols = Math.ceil(W / b), sum = new Uint32Array(cols * Math.ceil(H / b));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) sum[((y / b) | 0) * cols + ((x / b) | 0)] += alpha[(y * W + x) * 4 + 3];
    return { b, cols, sum, min: COVER * 255 * b * b };
  });
  const cv = canvas(W, H), ctx = cv.getContext('2d')!;
  cv.dataset.pa = '';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:absolute;left:${g.X / dpr + window.scrollX}px;top:${g.Y / dpr + window.scrollY}px;width:${W / dpr}px;height:${H / dpr}px;pointer-events:none`;
  ctx.fillStyle = INK;
  document.body.append(cv);
  el.style.color = 'transparent'; // real text keeps its layout and stays selectable
  let shown = -1;
  return (t: number) => {
    const step = t <= 0 ? -1 : Math.min(grids.length - 1, Math.floor(t / 160));
    if (step === shown) return;
    shown = step;
    ctx.clearRect(0, 0, W, H);
    const grid = grids[step];
    if (!grid) return;
    for (const [x, y, n] of runs(g, grid.b, (x, y) => grid.sum[y * grid.cols + x] >= grid.min)) ctx.fillRect(x * grid.b, y * grid.b, n * grid.b, grid.b);
  };
}

const OPTS: Opt[] = [
  // 1. Ordered 4x4 Bayer dither; the subline follows 40 ms behind.
  { name: 'Bayer', dur: 600, start: g => t => { const p = easeOut((t - g.k * 40) / 560, 1.6); reveal(g, (x, y) => bayer(x, y) < p); } },
  // 2. Ink grain: every block has a fixed hashed threshold.
  { name: 'Grain', dur: 600, start: g => t => { const p = easeOut(t / 600, 2); reveal(g, (x, y) => hash(x, y, g.k) < p); } },
  { name: 'Sweep', dur: 680, start: sweep },
  { name: 'Resolution', dur: 480, start: resolution },
];

// ---- player + test hooks ------------------------------------------------------------------

const html = document.documentElement;
const els = [...document.querySelectorAll<HTMLElement>('#heading, .hero .subline')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pa = { state: 'idle', mode: 0, duration: 0, done: Promise.resolve() };
Object.assign(window, { __pa: pa });
let raf = 0, settle = () => {};

/** Cancel whatever is running and show the plain text. This is also the hand-off. */
function stop(state: string) {
  cancelAnimationFrame(raf);
  document.querySelectorAll('canvas[data-pa]').forEach(c => c.remove());
  for (const el of els) for (const p of ['clip-path', 'mask', '-webkit-mask', 'color']) el.style.removeProperty(p);
  html.classList.remove('pa-pending');
  pa.state = state;
  settle();
}

/** freeze (0..1): render the single frame at that share of the timeline and stay there. */
function play(mode: number, freeze?: number) {
  stop('idle');
  const opt = OPTS[mode - 1];
  pa.mode = mode;
  pa.duration = opt?.dur ?? 0;
  pa.done = new Promise<void>(resolve => (settle = resolve));
  if (!opt || reducedMotion.matches) return stop(opt ? 'done' : 'idle');
  const frames = els.map((el, k) => opt.start(measure(el, k))); // the only layout reads
  const draw = (t: number) => frames.forEach(frame => frame(t));
  draw(freeze === undefined ? 0 : freeze * opt.dur);
  if (freeze !== undefined) { pa.state = 'frozen'; return settle(); }
  pa.state = 'playing';
  const t0 = performance.now();
  const tick = () => {
    const t = performance.now() - t0;
    if (t >= opt.dur) return stop('done');
    draw(t);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// The geometry is measured once, so a resize mid-animation just ends it.
window.addEventListener('resize', () => { if (pa.state === 'playing') stop('done'); });

const asked = Number(params.get('anim') ?? 1);
let mode = Number.isInteger(asked) && asked >= 0 && asked <= OPTS.length ? asked : 1;

// temporary: remove once an option is chosen (preview switcher bar, with its CSS in global.css)
if (params.get('chrome') !== '0') {
  const bar = document.createElement('div');
  bar.dataset.previewChrome = '';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Animation preview');
  const buttons = [...OPTS.map((o, i) => `${i + 1}. ${o.name}`), 'Off', 'Replay'].map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    const target = i < OPTS.length ? i + 1 : i === OPTS.length ? 0 : -1; // -1 = replay
    button.addEventListener('click', () => {
      if (target >= 0) {
        mode = target;
        const url = new URL(location.href);
        url.searchParams.set('anim', String(mode));
        url.searchParams.delete('freeze');
        history.replaceState(null, '', url);
        sync();
      }
      play(mode);
    });
    bar.append(button);
    return { button, target };
  });
  const sync = () => buttons.forEach(({ button, target }) => { if (target >= 0) button.setAttribute('aria-pressed', String(target === mode)); });
  sync();
  html.classList.add('pa-chrome');
  document.body.append(bar);
}

const freeze = params.get('freeze');
play(mode, freeze === null ? undefined : clamp(Number(freeze) || 0));
