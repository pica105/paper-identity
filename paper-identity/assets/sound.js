// paper-identity · tactile Web Audio engine
// Two engines: play()   — dry UI clicks (press / pressSoft / pressGhost / toggles)
//              playFx() — scene sounds through a small room reverb (hover / tap / swish / puff / drop …)
// Zero assets. Fire on pointerdown, not click.

const UI = {
  press: [
    { src: { type: 'noise', color: 'white' }, filter: { type: 'bandpass', f: 2100, q: 0.9 }, env: { a: 0, d: 0.006, r: 0.003 }, gain: 0.124 },
    { src: { type: 'triangle', f: { start: 520, end: 430 } }, env: { a: 0.001, d: 0.038, r: 0.014 }, gain: 0.698 },
    { src: { type: 'sine', f: { start: 1220, end: 880 }, fm: { ratio: 0.5, depth: 35 } }, env: { a: 0.001, d: 0.018, r: 0.007 }, gain: 0.203 },
  ],
  pressSoft: [
    { src: { type: 'noise', color: 'pink' }, filter: { type: 'bandpass', f: 1980, q: 0.85 }, env: { a: 0, d: 0.007, r: 0.003 }, gain: 0.111 },
    { src: { type: 'sine', f: { start: 760, end: 580 }, fm: { ratio: 0.5, depth: 24 } }, filter: { type: 'lowpass', f: 2600, q: 0.7 }, env: { a: 0.001, d: 0.034, r: 0.012 }, gain: 0.576 },
    { src: { type: 'sine', f: { start: 1420, end: 1100 } }, env: { a: 0.001, d: 0.016, r: 0.006 }, gain: 0.155 },
  ],
  pressGhost: [
    { src: { type: 'noise', color: 'white' }, filter: { type: 'bandpass', f: 7200, q: 1.1 }, env: { a: 0, d: 0.004, r: 0.002 }, gain: 0.25 },
    { src: { type: 'sine', f: { start: 2200, end: 1800 }, fm: { ratio: 0.5, depth: 42 } }, env: { a: 0, d: 0.014, r: 0.005 }, gain: 0.683 },
    { src: { type: 'triangle', f: { start: 320, end: 240 } }, env: { a: 0, d: 0.021, r: 0.008 }, gain: 0.25 },
  ],
  pop: [{ src: { type: 'sine', f: { start: 300, end: 2000 } }, env: { a: 0.008, d: 0.12, r: 0.04 }, gain: 0.326 }],
  select: [{ src: { type: 'sine', f: { start: 860, end: 1040 } }, env: { a: 0.001, d: 0.05, r: 0.02 }, gain: 0.5 }],
  toggleOn: [
    { src: { type: 'sine', f: 520 }, env: { a: 0.001, d: 0.065, r: 0.02 }, gain: 0.315 },
    { src: { type: 'sine', f: 760 }, env: { a: 0.001, d: 0.07, r: 0.02 }, gain: 0.315, delay: 0.035 },
  ],
  toggleOff: [
    { src: { type: 'sine', f: 620 }, env: { a: 0.001, d: 0.055, r: 0.018 }, gain: 0.352 },
    { src: { type: 'sine', f: 410 }, env: { a: 0.001, d: 0.055, r: 0.018 }, gain: 0.352, delay: 0.03 },
  ],
  realtimeHover: [{ src: { type: 'sine', f: 1300 }, env: { a: 0.005, d: 0.015, r: 0.008 }, gain: 0.641 }],
};

const FX = {
  hover: { wet: 0.5, jitter: 0.04, gap: 0.06, layers: [
    { src: { type: 'sine', f: 1680 }, env: { a: 0.008, d: 0.06 }, gain: 0.14 },
    { src: { type: 'noise' }, filter: { type: 'bandpass', f: 5200, q: 0.8 }, env: { a: 0.006, d: 0.03 }, gain: 0.025 },
  ] },
  tap: { wet: 0.32, jitter: 0.04, layers: [
    { src: { type: 'sine', f: { start: 1500, end: 1150, time: 0.03 } }, env: { a: 0.002, d: 0.045 }, gain: 0.26 },
    { src: { type: 'noise' }, filter: { type: 'bandpass', f: 4200, q: 0.7 }, env: { a: 0, d: 0.01 }, gain: 0.05 },
  ] },
  swish: { wet: 0.3, jitter: 0.06, gap: 0.4, layers: [
    { src: { type: 'noise' }, filter: { type: 'bandpass', f: { start: 1800, end: 3600, time: 0.12 }, q: 1.1 }, env: { a: 0.035, d: 0.11 }, gain: 0.09 },
  ] },
  puff: { wet: 0.38, jitter: 0.03, layers: [
    { src: { type: 'sine', f: { start: 1100, end: 1450, time: 0.03 } }, env: { a: 0.003, d: 0.06 }, gain: 0.22 },
    { src: { type: 'noise' }, filter: { type: 'bandpass', f: 2600, q: 0.8 }, env: { a: 0.002, d: 0.05 }, gain: 0.09 },
  ] },
  drop: { wet: 0.6, jitter: 0.06, gap: 0.09, layers: [
    { src: { type: 'sine', f: { start: 1000, end: 1700, time: 0.035 } }, env: { a: 0.004, d: 0.07 }, gain: 0.24 },
  ] },
  reelTick: { wet: 0.06, jitter: 0.1, gap: 0.04, layers: [
    { src: { type: 'sine', f: 3150 }, env: { a: 0.0015, d: 0.007 }, gain: 0.22 },
    { src: { type: 'noise', color: 'white' }, filter: { type: 'bandpass', f: 3150, q: 3 }, env: { a: 0.001, d: 0.004 }, gain: 0.12 },
  ] },
  key: { wet: 0.08, jitter: 0.25, layers: [
    { src: { type: 'noise', color: 'white' }, filter: { type: 'bandpass', f: 1800, q: 0.6 }, env: { a: 0, d: 0.0045 }, gain: 2.2 },
  ] },
  // RJX portfolio: paper slides out of a 3D folder
  folderOpen: { wet: 0.25, jitter: 0.05, gap: 0.075, layers: [
    { src: { type: 'sine', f: { start: 320, end: 580, time: 0.04 } }, filter: { type: 'bandpass', f: 800, q: 1.2 }, env: { a: 0.004, d: 0.05 }, gain: 0.22 },
    { src: { type: 'triangle', f: { start: 1250, end: 850, time: 0.025 } }, env: { a: 0.002, d: 0.03 }, gain: 0.12 },
  ] },
};

const UI_VOLUME = 1.6;
const MASTER = 0.55;
const FLOOR = 1e-4;
const STORAGE_KEY = 'sound';

let ctx = null;
let dry = null;
let wetBus = null;
const noiseCache = {};
const lastPlayed = {};
const listeners = new Set();

let enabled = (() => {
  try { return localStorage.getItem(STORAGE_KEY) !== 'off'; } catch { return true; }
})();

export const isSoundOn = () => enabled;
export function setSound(on) {
  enabled = on;
  try { localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off'); } catch {}
  listeners.forEach((fn) => fn(on));
}
export const toggleSound = () => setSound(!enabled);
export function onSoundChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function impulse(c, seconds) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-3.4 * i) / len) ** 1.6;
  }
  return buf;
}

function noise(c, color) {
  if (noiseCache[color]) return noiseCache[color];
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * 2.5), c.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (color === 'white') { d[i] = w; continue; }
    // Paul Kellet pink noise
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;    b5 = -0.7616 * b5 - w * 0.016898;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return (noiseCache[color] = buf);
}

function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = MASTER;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 9000;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    master.connect(lp).connect(comp).connect(ctx.destination);
    dry = ctx.createGain();
    dry.connect(master);
    const verb = ctx.createConvolver();
    verb.buffer = impulse(ctx, 1.6);
    wetBus = ctx.createGain();
    wetBus.connect(verb).connect(master);
  }
  if (ctx.state !== 'running') ctx.resume();
}

if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'keydown', 'touchend']) {
    addEventListener(ev, unlock, { capture: true, passive: true });
  }
}

function setFreq(param, f, mul, t, span) {
  if (typeof f === 'number') return param.setValueAtTime(f * mul, t);
  param.setValueAtTime(f.start * mul, t);
  param.exponentialRampToValueAtTime(Math.max(f.end * mul, 1), t + Math.max(f.time ?? span, 0.003));
}

function voice(layer, t0, outs, { volume = 1, pitch = 1, release = true }) {
  const { src, filter, env } = layer;
  const t = t0 + (layer.delay ?? 0);
  const a = Math.max(env.a, 5e-4);
  const r = env.r ?? 0;
  const span = a + env.d + r;
  const peak = Math.max(layer.gain * volume, FLOOR);

  const amp = ctx.createGain();
  amp.gain.setValueAtTime(FLOOR, t);
  amp.gain.linearRampToValueAtTime(peak, t + a);
  amp.gain.setTargetAtTime(FLOOR, t + a, (release ? env.d / 3 : env.d / 4));
  outs.forEach((o) => amp.connect(o));

  let node;
  if (src.type === 'noise') {
    node = ctx.createBufferSource();
    node.buffer = noise(ctx, src.color ?? 'pink');
    node.start(t, Math.random() * 0.2);
  } else {
    node = ctx.createOscillator();
    node.type = src.type;
    setFreq(node.frequency, src.f ?? 440, pitch, t, span);
    if (src.fm) {
      const mod = ctx.createOscillator();
      const depth = ctx.createGain();
      mod.frequency.value = (typeof src.f === 'number' ? src.f : src.f.start) * src.fm.ratio;
      depth.gain.value = src.fm.depth;
      mod.connect(depth).connect(node.frequency);
      mod.start(t);
      mod.stop(t + span + 0.1);
    }
    node.start(t);
  }
  node.stop(t + span * 1.6 + 0.1);

  let head = node;
  if (filter) {
    const bq = ctx.createBiquadFilter();
    bq.type = filter.type;
    setFreq(bq.frequency, filter.f, pitch, t, span);
    if (filter.q !== undefined) bq.Q.value = filter.q;
    head.connect(bq);
    head = bq;
  }
  head.connect(amp);
}

const ready = () => enabled && ctx && ctx.state === 'running';

/** Dry UI click. name: press | pressSoft | pressGhost | pop | select | toggleOn | toggleOff | realtimeHover */
export function play(name, { volume = 1 } = {}) {
  if (!ready() || !UI[name]) return;
  const t = ctx.currentTime;
  for (const layer of UI[name]) voice(layer, t, [ctx.destination], { volume: volume * UI_VOLUME });
}

/** Scene sound with reverb, jitter and anti-spam gap. name: hover | tap | swish | puff | drop | reelTick | key | folderOpen */
export function playFx(name, { volume = 1 } = {}) {
  if (!ready() || !FX[name]) return;
  const p = FX[name];
  if (p.gap && ctx.currentTime - (lastPlayed[name] ?? -Infinity) < p.gap) return;
  lastPlayed[name] = ctx.currentTime;
  const pitch = 1 + (Math.random() - 0.5) * (p.jitter ?? 0);
  const send = ctx.createGain();
  send.gain.value = p.wet ?? 0;
  send.connect(wetBus);
  const t = ctx.currentTime + 0.004;
  for (const layer of p.layers) voice(layer, t, [dry, send], { volume, pitch, release: false });
}

/** Slot-machine ticks that slow down: n ticks over ~duration ms */
export function playReel(n = 12, start = 0) {
  let at = start;
  const ids = [];
  for (let i = 0; i < n; i++) {
    at += 50 + 85 * (i / n) ** 2.2;
    ids.push(setTimeout(() => playFx('reelTick'), at));
  }
  return () => ids.forEach(clearTimeout);
}

/** Wire a page-wide "drop" on empty clicks */
export function enableEmptyClickDrop(root = window) {
  const h = (e) => { if (!e.target.closest('a, button, input, textarea, [role="button"]')) playFx('drop'); };
  root.addEventListener('pointerdown', h);
  return () => root.removeEventListener('pointerdown', h);
}

/** Declarative wiring for plain HTML: <button data-sound="pressSoft"> / <a data-fx-hover="hover" data-fx="tap"> */
export function autoWire(root = document) {
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-sound],[data-fx]');
    if (!el) return;
    if (el.dataset.sound) play(el.dataset.sound);
    else playFx(el.dataset.fx);
  }, { passive: true });
  root.addEventListener('pointerover', (e) => {
    const el = e.target.closest('[data-fx-hover]');
    if (el && !el.contains(e.relatedTarget)) playFx(el.dataset.fxHover);
  }, { passive: true });
}

/* React: const on = useSound(); …
export function useSound() {
  const [on, set] = useState(isSoundOn());
  useEffect(() => onSoundChange(set), []);
  return { on, toggle: toggleSound };
}
*/
