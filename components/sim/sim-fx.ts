/**
 * 模擬器的 Knob FX 與 16 LEVELS。
 *
 * 效果名稱與 K1–K3 參數名稱一律取自 content/reference/fx.ts（已逐一對過手冊 v1.4.0）。
 * 聲音是瀏覽器 Web Audio 近似出來的，只做了一部分效果；沒做聲音的效果照實標示。
 * 16 LEVELS 的音階名稱與 PAD 4 = 原音高取自手冊 v1.4.0；各音階的音程用的是常見樂理定義，
 * 手冊沒有列音程，實機若有出入以實機為準。
 */

import { knobFx, type FxEntry } from '@/content/reference/fx';
import { PRACTICE_BPM } from './sim-audio';

export type Knob = 'k1' | 'k2' | 'k3';
export type FxVals = Record<Knob, number>;

export const KNOB_FX_LIST: FxEntry[] = knobFx;

export function paramName(fx: FxEntry, knob: Knob, shift: boolean): string {
  const key = `${shift ? 'SHIFT+' : ''}${knob.toUpperCase()}`;
  return fx.params?.find((p) => p.knob === key)?.name ?? '';
}

const beat = 60 / PRACTICE_BPM;
const DELAY_SYNC: Array<[string, number]> = [
  ['1/32', 1 / 8], ['1/16T', 1 / 6], ['1/32D', 3 / 16], ['1/16', 1 / 4], ['1/8T', 1 / 3], ['1/16D', 3 / 8],
  ['1/8', 1 / 2], ['1/4T', 2 / 3], ['1/8D', 3 / 4], ['1/4', 1], ['2/4T', 4 / 3], ['1/4D', 3 / 2],
  ['2/4', 2], ['5/8', 5 / 2], ['3/4', 3], ['7/8', 7 / 2], ['4/4', 4],
];
const PUMP_SPEED: Array<[string, number]> = [
  ['Bar', 4], ['1/2', 2], ['1/2T', 4 / 3], ['1/4', 1], ['1/4T', 2 / 3], ['1/8', 1 / 2], ['1/8T', 1 / 3],
  ['1/16', 1 / 4], ['1/16T', 1 / 6], ['1/32', 1 / 8], ['1/32T', 1 / 12],
];
const pick = <T>(list: T[], v: number): T => list[Math.min(list.length - 1, Math.floor(v * list.length))]!;
const pct = (v: number) => `${Math.round(v * 100)}%`;
const hz = (f: number) => (f >= 1000 ? `${(f / 1000).toFixed(1)}kHz` : `${Math.round(f)}Hz`);
const expMap = (v: number, lo: number, hi: number) => lo * (hi / lo) ** v;

export interface FxChain {
  input: AudioNode;
  set(vals: FxVals): void;
  dispose(): void;
}

interface FxImpl {
  defaults: FxVals;
  /** 每顆旋鈕在螢幕上顯示的值；回傳空字串代表模擬器沒做這個參數 */
  show: Partial<Record<Knob, (v: number) => string>>;
  build(ctx: AudioContext, out: AudioNode): FxChain;
}

function wetDry(ctx: AudioContext, out: AudioNode) {
  const input = ctx.createGain();
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  input.connect(dry).connect(out);
  wet.connect(out);
  return { input, dry, wet };
}

function setMix(dry: GainNode, wet: GainNode, m: number, ctx: AudioContext) {
  dry.gain.setTargetAtTime(Math.cos((m * Math.PI) / 2), ctx.currentTime, 0.02);
  wet.gain.setTargetAtTime(Math.sin((m * Math.PI) / 2), ctx.currentTime, 0.02);
}

function filterImpl(type: BiquadFilterType, lo: number): FxImpl {
  return {
    defaults: { k1: type === 'highpass' ? 0.25 : 0.55, k2: 0.3, k3: 0 },
    show: { k1: (v) => hz(expMap(v, lo, 19999)), k2: pct },
    build(ctx, out) {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.connect(out);
      return {
        input: f,
        set: (v) => {
          f.frequency.setTargetAtTime(expMap(v.k1, lo, 19999), ctx.currentTime, 0.015);
          f.Q.setTargetAtTime(0.7 + v.k2 * 18, ctx.currentTime, 0.015);
        },
        dispose: () => f.disconnect(),
      };
    },
  };
}

function reverbImpl(size: number): FxImpl {
  return {
    defaults: { k1: 0.05, k2: 0.4, k3: 0.4 },
    show: { k1: (v) => `${Math.round(v * 250)}ms`, k2: (v) => `${(0.4 + v * size * 4).toFixed(1)}s`, k3: pct },
    build(ctx, out) {
      const { input, dry, wet } = wetDry(ctx, out);
      const pre = ctx.createDelay(0.3);
      const conv = ctx.createConvolver();
      input.connect(pre).connect(conv).connect(wet);
      let len = -1;
      const ir = (sec: number) => {
        const n = Math.floor(ctx.sampleRate * sec);
        const b = ctx.createBuffer(2, n, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = b.getChannelData(c);
          for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** (2.2 - size);
        }
        return b;
      };
      return {
        input,
        set: (v) => {
          pre.delayTime.setTargetAtTime(v.k1 * 0.25, ctx.currentTime, 0.02);
          const sec = Math.round((0.4 + v.k2 * size * 4) * 10) / 10;
          if (sec !== len) {
            len = sec;
            conv.buffer = ir(sec);
          }
          setMix(dry, wet, v.k3, ctx);
        },
        dispose: () => {
          input.disconnect();
          wet.disconnect();
          dry.disconnect();
        },
      };
    },
  };
}

function driveImpl(kind: 'tube' | 'clip'): FxImpl {
  return {
    defaults: { k1: 0.4, k2: 0.5, k3: kind === 'clip' ? 0.8 : 0.5 },
    show: kind === 'clip' ? { k1: pct, k3: pct } : { k1: pct, k3: pct },
    build(ctx, out) {
      const { input, dry, wet } = wetDry(ctx, out);
      const ws = ctx.createWaveShaper();
      ws.oversample = '2x';
      const trim = ctx.createGain();
      input.connect(ws).connect(trim).connect(wet);
      let last = -1;
      return {
        input,
        set: (v) => {
          const k = Math.round(v.k1 * 40) / 40;
          if (k !== last) {
            last = k;
            const amt = 1 + k * 40;
            const curve = new Float32Array(1024);
            for (let i = 0; i < curve.length; i++) {
              const x = (i / (curve.length - 1)) * 2 - 1;
              curve[i] = Math.tanh(amt * x) / Math.tanh(amt);
            }
            ws.curve = curve;
            trim.gain.value = 0.7;
          }
          setMix(dry, wet, v.k3, ctx);
        },
        dispose: () => {
          input.disconnect();
          wet.disconnect();
          dry.disconnect();
        },
      };
    },
  };
}

const IMPLS: Record<string, FxImpl> = {
  'kf-delay': {
    defaults: { k1: 0.4, k2: 0.4, k3: 0.4 },
    show: { k1: (v) => pick(DELAY_SYNC, v)[0], k2: pct, k3: pct },
    build(ctx, out) {
      const { input, dry, wet } = wetDry(ctx, out);
      const d = ctx.createDelay(4);
      const fb = ctx.createGain();
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 6000;
      input.connect(d);
      d.connect(damp).connect(fb).connect(d);
      d.connect(wet);
      return {
        input,
        set: (v) => {
          d.delayTime.setTargetAtTime(pick(DELAY_SYNC, v.k1)[1] * beat, ctx.currentTime, 0.03);
          fb.gain.setTargetAtTime(v.k2 * 0.9, ctx.currentTime, 0.02);
          setMix(dry, wet, v.k3, ctx);
        },
        dispose: () => {
          input.disconnect();
          d.disconnect();
          fb.disconnect();
        },
      };
    },
  },
  'kf-lp-filter': filterImpl('lowpass', 22),
  'kf-hp-filter': filterImpl('highpass', 10),
  'kf-bp-filter': filterImpl('bandpass', 55),
  'kf-reverb-small': reverbImpl(0.4),
  'kf-reverb-medium': reverbImpl(0.9),
  'kf-reverb-large': reverbImpl(1.6),
  'kf-tube-drive': driveImpl('tube'),
  'kf-soft-clipper': driveImpl('clip'),
  'kf-pumper': {
    defaults: { k1: 0.32, k2: 0.5, k3: 0.7 },
    show: { k1: (v) => pick(PUMP_SPEED, v)[0], k3: pct },
    build(ctx, out) {
      const g = ctx.createGain();
      g.connect(out);
      const lfo = ctx.createOscillator();
      lfo.type = 'sawtooth';
      const depth = ctx.createGain();
      lfo.connect(depth).connect(g.gain);
      lfo.start();
      return {
        input: g,
        set: (v) => {
          lfo.frequency.setTargetAtTime(1 / (pick(PUMP_SPEED, v.k1)[1] * beat), ctx.currentTime, 0.02);
          // 鋸齒波 −1→1：每拍開頭最小聲，再慢慢回到原音量
          g.gain.setTargetAtTime(1 - v.k3 / 2, ctx.currentTime, 0.02);
          depth.gain.setTargetAtTime(v.k3 / 2, ctx.currentTime, 0.02);
        },
        dispose: () => {
          lfo.stop();
          g.disconnect();
        },
      };
    },
  },
  'kf-auto-pan': {
    defaults: { k1: 0.4, k2: 0, k3: 0.8 },
    show: { k1: (v) => `${Math.round(v * 100)}`, k3: pct },
    build(ctx, out) {
      const p = ctx.createStereoPanner();
      p.connect(out);
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.connect(depth).connect(p.pan);
      lfo.start();
      return {
        input: p,
        set: (v) => {
          lfo.frequency.setTargetAtTime(0.1 + v.k1 * 8, ctx.currentTime, 0.02);
          depth.gain.setTargetAtTime(v.k3, ctx.currentTime, 0.02);
        },
        dispose: () => {
          lfo.stop();
          p.disconnect();
        },
      };
    },
  },
};

export function hasSound(id: string): boolean {
  return id in IMPLS;
}

export function fxDefaults(id: string): FxVals {
  return { ...(IMPLS[id]?.defaults ?? { k1: 0.5, k2: 0.5, k3: 0.5 }) };
}

export function showValue(id: string, knob: Knob, v: number): string {
  return IMPLS[id]?.show[knob]?.(v) ?? '';
}

/** 建好效果鏈；沒做聲音的效果直接接到輸出（等於原音） */
export function buildFx(ctx: AudioContext, id: string, out: AudioNode): FxChain {
  const impl = IMPLS[id];
  if (impl) return impl.build(ctx, out);
  const g = ctx.createGain();
  g.connect(out);
  return { input: g, set: () => undefined, dispose: () => g.disconnect() };
}

/* ───────────────────────── 16 LEVELS ───────────────────────── */

export type LevelsType = 'velocity' | 'filter' | 'tune';
export const LEVELS_TYPES: LevelsType[] = ['velocity', 'filter', 'tune'];
export const LEVELS_LABEL: Record<LevelsType, string> = { velocity: 'VELOCITY', filter: 'FILTER', tune: 'TUNE' };

/** 手冊 v1.4.0 列出的 19 種音階，順序照手冊 */
export const SCALES: Array<{ name: string; steps: number[] }> = [
  { name: 'Chromatic', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { name: 'Major', steps: [0, 2, 4, 5, 7, 9, 11] },
  { name: 'Natural Minor', steps: [0, 2, 3, 5, 7, 8, 10] },
  { name: 'Harmonic Minor', steps: [0, 2, 3, 5, 7, 8, 11] },
  { name: 'Pentatonic Major', steps: [0, 2, 4, 7, 9] },
  { name: 'Pentatonic Minor', steps: [0, 3, 5, 7, 10] },
  { name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10] },
  { name: 'Phrygian', steps: [0, 1, 3, 5, 7, 8, 10] },
  { name: 'Lydian', steps: [0, 2, 4, 6, 7, 9, 11] },
  { name: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10] },
  { name: 'Aeolian', steps: [0, 2, 3, 5, 7, 8, 10] },
  { name: 'Locrian', steps: [0, 1, 3, 5, 6, 8, 10] },
  { name: 'Blues', steps: [0, 3, 5, 6, 7, 10] },
  { name: 'Flamenco', steps: [0, 1, 4, 5, 7, 8, 10] },
  { name: 'Gypsy', steps: [0, 2, 3, 6, 7, 8, 10] },
  { name: 'Hungarian Gypsy', steps: [0, 2, 3, 6, 7, 8, 11] },
  { name: 'Persian', steps: [0, 1, 4, 5, 6, 8, 11] },
  { name: 'Major Bebop', steps: [0, 2, 4, 5, 7, 8, 9, 11] },
  { name: 'Whole Tone', steps: [0, 2, 4, 6, 8, 10] },
];

/** Tune：PAD 4 是原音高，往下低、往上高 */
export function levelSemis(pad: number, scale: number): number {
  const steps = SCALES[scale]!.steps;
  const n = pad - 4;
  const oct = Math.floor(n / steps.length);
  const deg = ((n % steps.length) + steps.length) % steps.length;
  return oct * 12 + steps[deg]!;
}

/** Filter：PAD 1–8 從最低到目前的 Cutoff，PAD 9–16 從目前到最高（0–1） */
export function levelCutoff(pad: number, cur: number): number {
  return pad <= 8 ? cur * (pad / 8) : cur + (1 - cur) * ((pad - 8) / 8);
}

/** Velocity：越後面的 pad 越大聲 */
export function levelGain(pad: number): number {
  return 0.9 * (pad / 16) ** 1.2;
}
