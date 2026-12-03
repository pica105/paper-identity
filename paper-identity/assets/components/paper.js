// paper-identity · vanilla behaviours. Framework-free; React ports are 1:1 (useLayoutEffect + refs).

/* ───────── Spring (semi-implicit Euler) ───────── */
export const MAGNET = { k: 120, c: 15 };
export const PRESS = { k: 520, c: 17 };
export const spring = () => ({ x: 0, v: 0 });
/** advances s toward target, returns true while still moving */
export function step(s, target, { k, c }, dt) {
  s.v += ((target - s.x) * k - s.v * c) * dt;
  s.x += s.v * dt;
  return Math.abs(s.v) > 0.001 || Math.abs(target - s.x) > 0.001;
}
const smooth = (t) => t * t * (3 - 2 * t);

/* ───────── Masonry: shortest-column placement, animated reflow ─────────
   <div class="masonry"> <div class="cell" style="--i:0"><article class="paper">…</article></div> … </div>
   Call relayout() after filtering (hide cells with [hidden]). */
export function masonry(root, { gap = 12, colMin = 220, maxCols = 5 } = {}) {
  const heights = new Map();
  let width = 0;
  const cells = () => [...root.children].filter((c) => !c.hidden);

  function relayout() {
    width = root.clientWidth;
    const cols = Math.max(1, Math.min(maxCols, Math.floor((width + gap) / (colMin + gap))));
    const colW = (width - gap * (cols - 1)) / cols;
    const known = [...heights.values()];
    const avg = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 260;
    const y = Array(cols).fill(0);
    let measured = true;
    cells().forEach((cell, i) => {
      const col = y.indexOf(Math.min(...y));
      const h = heights.get(cell) ?? avg;
      cell.style.width = `${colW}px`;
      cell.style.transform = `translate(${col * (colW + gap)}px, ${y[col]}px)`;
      cell.style.setProperty('--i', i);
      measured &&= heights.has(cell);
      if (measured) cell.dataset.shown = '';
      y[col] += h + gap;
    });
    root.style.height = `${Math.max(0, Math.max(...y) - gap)}px`;
  }

  const ro = new ResizeObserver((entries) => {
    let changed = false;
    for (const e of entries) {
      if (e.target === root) { changed ||= root.clientWidth !== width; continue; }
      const h = Math.round(e.target.offsetHeight);
      if (h && heights.get(e.target) !== h) { heights.set(e.target, h); changed = true; }
    }
    if (changed) relayout();
  });
  ro.observe(root);
  [...root.children].forEach((c) => ro.observe(c));
  (document.fonts?.ready ?? Promise.resolve()).then(relayout);
  relayout();
  return { relayout, destroy: () => ro.disconnect() };
}

/* ───────── Sliding thumb under the active chip ─────────
   <div class="filters" role="tablist"><span class="chip-thumb"></span><button class="chip" role="tab" aria-selected="true">Все</button>…</div> */
export function filterPills(root, onChange) {
  const thumb = root.querySelector('.chip-thumb');
  const chips = [...root.querySelectorAll('.chip')];
  const place = (chip) => {
    thumb.style.width = `${chip.offsetWidth}px`;
    thumb.style.transform = `translateX(${chip.offsetLeft}px)`;
  };
  chips.forEach((chip) => chip.addEventListener('click', () => {
    if (chip.getAttribute('aria-selected') === 'true') return;
    chips.forEach((c) => c.setAttribute('aria-selected', String(c === chip)));
    place(chip);
    onChange?.(chip.dataset.value ?? chip.textContent.trim());
  }));
  const active = chips.find((c) => c.getAttribute('aria-selected') === 'true') ?? chips[0];
  thumb.style.transition = 'none';
  place(active);
  requestAnimationFrame(() => (thumb.style.transition = ''));
  (document.fonts?.ready ?? Promise.resolve()).then(() => place(chips.find((c) => c.getAttribute('aria-selected') === 'true')));
}

/* ───────── "/" focuses search, Esc clears ───────── */
export function slashToSearch(input) {
  addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest('input, textarea, [contenteditable]')) return;
    e.preventDefault();
    input.focus();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { input.value = ''; input.dispatchEvent(new Event('input')); input.blur(); }
  });
}

/* ───────── Active-link dot that travels along an arc ─────────
   nav contains .nav-link[aria-current=page] > span(label) and one .nav-dot */
export function navDot(nav, { size = 8, offset = 8, duration = 400 } = {}) {
  const dot = nav.querySelector('.nav-dot');
  let pos = null;
  let raf = 0;
  const target = () => {
    const link = nav.querySelector('[aria-current="page"]');
    const label = link?.lastElementChild;
    if (!link || !label) return null;
    return { x: link.offsetLeft + label.offsetLeft + label.offsetWidth + offset, y: link.offsetTop + (link.offsetHeight - size) / 2 };
  };
  const set = (x, y) => { pos = { x, y }; dot.style.transform = `translate(${x}px, ${y}px)`; };
  const ease = smooth; // close to cubic-bezier(.5,0,.2,1)
  function update(animate) {
    cancelAnimationFrame(raf);
    const t = target();
    if (!t) { dot.style.opacity = '0'; return; }
    dot.style.opacity = '1';
    if (!pos || !animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return set(t.x, t.y);
    const from = { ...pos };
    const dx = t.x - from.x, dy = t.y - from.y;
    const bulge = Math.min(36, Math.hypot(dx, dy) * 0.23);
    const start = performance.now();
    const tick = (now) => {
      const p = ease(Math.min(1, (now - start) / duration));
      set(from.x + dx * p + bulge * Math.sin(Math.PI * p), from.y + dy * p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  update(false);
  document.fonts?.ready.then(() => update(false));
  addEventListener('resize', () => update(false));
  return { update: () => update(true) };
}

/* ───────── Theme toggle with View Transition ───────── */
export function setTheme(theme) {
  const apply = () => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch {}
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches;
  if (!document.startViewTransition || reduce) return apply();
  const html = document.documentElement;
  html.dataset.themeSwitch = '';
  document.startViewTransition(apply).finished.finally(() => delete html.dataset.themeSwitch);
}
export function initTheme() {
  let t = null;
  try { t = localStorage.getItem('theme'); } catch {}
  t ??= matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  return t;
}

/* ───────── Magnetic app-icon tiles (landing) ─────────
   tiles: elements with transform built from CSS vars:
   transform: translate(var(--gx),var(--gy)) perspective(220px) rotateX(var(--rx)) rotateY(var(--ry)) scale(var(--s)); */
export function magneticTiles(stage, tiles, { radius = 120, pull = 0.28, maxShift = 7, tilt = 9, lift = 2.5 } = {}) {
  const st = tiles.map(() => ({ gx: spring(), gy: spring(), rx: spring(), ry: spring(), lift: spring(), press: spring(), pressed: false }));
  let pointer = null, raf = 0, last = 0;
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    let moving = false;
    tiles.forEach((el, i) => {
      const s = st[i];
      const r = el.parentElement.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let tx = 0, ty = 0, near = 0, ax = 0, ay = 0;
      if (pointer) {
        const dx = pointer.x - cx, dy = pointer.y - cy, d = Math.hypot(dx, dy);
        near = smooth(Math.max(0, 1 - d / radius));
        if (d > 0.001) { const m = Math.min(d * pull, maxShift) * near; tx = (dx / d) * m; ty = (dy / d) * m; }
        ax = Math.max(-1, Math.min(1, dx / 40)) * near; ay = Math.max(-1, Math.min(1, dy / 40)) * near;
      }
      moving = step(s.gx, tx, MAGNET, dt) || moving;
      moving = step(s.gy, ty, MAGNET, dt) || moving;
      moving = step(s.ry, ax * tilt, MAGNET, dt) || moving;
      moving = step(s.rx, -ay * tilt, MAGNET, dt) || moving;
      moving = step(s.lift, near, MAGNET, dt) || moving;
      moving = step(s.press, s.pressed ? 1 : 0, PRESS, dt) || moving;
      const css = el.style;
      css.setProperty('--gx', `${s.gx.x.toFixed(2)}px`);
      css.setProperty('--gy', `${(s.gy.x - s.lift.x * lift).toFixed(2)}px`);
      css.setProperty('--rx', `${s.rx.x.toFixed(2)}deg`);
      css.setProperty('--ry', `${s.ry.x.toFixed(2)}deg`);
      css.setProperty('--lift', Math.max(0, Math.min(1, s.lift.x)).toFixed(3));
      css.setProperty('--s', (1 - 0.08 * s.press.x).toFixed(4));
    });
    raf = moving || pointer ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  stage.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { pointer = { x: e.clientX, y: e.clientY }; kick(); } });
  stage.addEventListener('pointerleave', () => { pointer = null; kick(); });
  tiles.forEach((el, i) => {
    el.addEventListener('pointerdown', () => { st[i].pressed = true; kick(); });
    addEventListener('pointerup', () => { st[i].pressed = false; kick(); });
  });
}

/* ───────── Russian plural ───────── */
export const plural = (n, one, few, many) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};
