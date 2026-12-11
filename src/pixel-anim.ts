// Pixel-reveal of the hero headline and subline: coarse-to-fine ink blocks ("Resolution").
// The text is drawn as 6 px -> 4 px -> 2 px blocks on an aria-hidden overlay canvas, then the
// overlay is removed and the real text (which kept its layout and stayed selectable) shows.
// PREVIEW BUILD: the same animation at four speeds. Once one is chosen, keep its STEP_MS entry
// and delete the switcher at the bottom.

/** Geometry of one element, measured once per play. All lengths in device px from (X, Y). */
type Geo = {
  el: HTMLElement; dpr: number;
  X: number; Y: number;      // grid origin in the viewport: the element's top-left, on whole device px
  W: number; H: number;      // grid extent (covers all the text)
  base: number;              // CSS px from the top of a character's Range rect down to the baseline
};

const INK = '#231e16';
const COVER = 0.4;           // a block is ink when the glyphs cover at least this much of it
const SIZES = [6, 4, 2];     // CSS px per step, for the headline
const STEP_MS = [160, 240, 320, 400]; // speeds 1-4; total = SIZES.length * step
const params = new URLSearchParams(location.search);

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

/** Returns frame(t), t in ms since the start: step i covers [i, i+1) * stepMs, nothing before 0. */
function resolution(g: Geo, stepMs: number) {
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
  cv.dataset.pa = '';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:absolute;left:${X / dpr + window.scrollX}px;top:${Y / dpr + window.scrollY}px;width:${W / dpr}px;height:${H / dpr}px;pointer-events:none`;
  ctx.fillStyle = INK;
  document.body.append(cv);
  el.style.color = 'transparent'; // real text keeps its layout and stays selectable
  let shown = -1;
  return (t: number) => {
    const step = t <= 0 ? -1 : Math.min(frames.length - 1, Math.floor(t / stepMs));
    if (step === shown) return;
    shown = step;
    ctx.clearRect(0, 0, W, H);
    const f = frames[step];
    if (f) for (const [x, y, n] of f.blocks) ctx.fillRect(x * f.b, y * f.b, n * f.b, f.b);
  };
}

// ---- player + test hooks ------------------------------------------------------------------

const html = document.documentElement;
const els = [...document.querySelectorAll<HTMLElement>('#heading, .hero .subline')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pa = { state: 'idle', mode: 0, duration: 0, stepMs: 0, done: Promise.resolve() };
Object.assign(window, { __pa: pa });
let raf = 0, settle = () => {};

/** Cancel whatever is running and show the plain text. This is also the hand-off. */
function stop(state: string) {
  cancelAnimationFrame(raf);
  document.querySelectorAll('canvas[data-pa]').forEach(c => c.remove());
  for (const el of els) el.style.removeProperty('color');
  html.classList.remove('pa-pending');
  pa.state = state;
  settle();
}

/** mode 0 = off, 1-4 = speed. freeze (0..1): render the single frame at that share of the total and stay there. */
function play(mode: number, freeze?: number) {
  stop('idle');
  const stepMs = STEP_MS[mode - 1] ?? 0, dur = SIZES.length * stepMs;
  Object.assign(pa, { mode, stepMs, duration: dur, done: new Promise<void>(resolve => (settle = resolve)) });
  if (!stepMs || reducedMotion.matches) return stop(stepMs ? 'done' : 'idle');
  const frames = els.map(el => resolution(measure(el), stepMs)); // the only layout reads
  const draw = (t: number) => frames.forEach(frame => frame(t));
  // freeze * steps * stepMs (not freeze * dur): t / stepMs is then the same number at every speed.
  draw(freeze === undefined ? 0 : freeze * SIZES.length * stepMs);
  if (freeze !== undefined) { pa.state = 'frozen'; return settle(); }
  pa.state = 'playing';
  const t0 = performance.now();
  const tick = () => {
    const t = performance.now() - t0;
    if (t >= dur) return stop('done');
    draw(t);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

// The geometry is measured once, so a resize mid-animation just ends it.
window.addEventListener('resize', () => { if (pa.state === 'playing') stop('done'); });

// ?anim=0..4 (0 = off); ?speed=1..4 is an alias, used only when ?anim is absent or invalid.
const valid = (v: string | null, lo: number) => v !== null && v !== '' && Number.isInteger(+v) && +v >= lo && +v <= STEP_MS.length;
const anim = params.get('anim'), speed = params.get('speed');
let mode = valid(anim, 0) ? +anim! : valid(speed, 1) ? +speed! : 1;

// temporary: remove once a speed is chosen (preview switcher bar, with its CSS in global.css)
if (params.get('chrome') !== '0') {
  const bar = document.createElement('div');
  bar.dataset.previewChrome = '';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Animation preview');
  const labels = [...STEP_MS.map((ms, i) => `${i + 1}. ${SIZES.length * ms}ms`), 'Off', 'Replay'];
  const buttons = labels.map((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    const target = i < STEP_MS.length ? i + 1 : i === STEP_MS.length ? 0 : -1; // -1 = replay
    button.addEventListener('click', () => {
      if (target < 0) { if (mode) play(mode); return; } // Replay; does nothing while Off
      mode = target;
      const url = new URL(location.href);
      url.searchParams.set('anim', String(mode));
      url.searchParams.delete('speed');
      url.searchParams.delete('freeze');
      history.replaceState(null, '', url);
      sync();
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
play(mode, freeze === null ? undefined : Math.min(1, Math.max(0, Number(freeze) || 0)));
