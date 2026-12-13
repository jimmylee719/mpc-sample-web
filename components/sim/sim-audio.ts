/**
 * 模擬器的聲音與分析。全部在瀏覽器裡算，不上傳、不下載。
 *
 * - 練習素材是當場合成的兩小節鼓循環（90 BPM），沒有任何版權問題。
 * - 使用者自己載入的音檔只在這個分頁的記憶體裡，關掉就沒了。
 */
import { PADS, type Voice } from '@/components/site/PlayablePads';

export const PRACTICE_BPM = 90;
/** 一小節 16 格，練習素材兩小節 */
export const STEPS_PER_BAR = 16;

const KICK = PADS[0]!.voice;
const SNARE = PADS[1]!.voice;
const HAT_C = PADS[2]!.voice;
const HAT_O = PADS[3]!.voice;
const BASS = (i: number) => PADS[8 + i]!.voice;

/** 合成兩小節的 boom bap 練習循環。鼓點跟和聲都故意做得很清楚，好切 */
export async function renderPracticeLoop(sampleRate = 44100): Promise<AudioBuffer> {
  const sixteenth = 60 / PRACTICE_BPM / 4;
  const steps = STEPS_PER_BAR * 2;
  const len = Math.ceil(sixteenth * steps * sampleRate);
  const ctx = new OfflineAudioContext(1, len, sampleRate);
  const out = ctx.createGain();
  out.gain.value = 0.8;
  out.connect(ctx.destination);
  const c = ctx as unknown as AudioContext;
  const at = (step: number) => step * sixteenth;

  const play = (v: Voice, step: number, vel: number) => v(c, at(step), vel, out);
  for (const s of [0, 7, 10, 16, 23, 26]) play(KICK, s, 1);
  for (const s of [4, 12, 20, 28]) play(SNARE, s, 0.95);
  for (let s = 0; s < steps; s += 2) if (s !== 30) play(HAT_C, s, s % 4 === 0 ? 0.7 : 0.45);
  play(HAT_O, 30, 0.6);
  // 低音：C、E♭、F、G，切片時一聽就知道切到哪一塊
  [
    [0, 0],
    [10, 1],
    [16, 2],
    [26, 3],
  ].forEach(([s, n]) => play(BASS(n!), s!, 0.8));

  return ctx.startRendering();
}

/** 把一段音檔解碼。失敗會丟錯，呼叫端顯示訊息 */
export async function decodeFile(ctx: BaseAudioContext, file: File): Promise<AudioBuffer> {
  const data = await file.arrayBuffer();
  return ctx.decodeAudioData(data);
}

/** 螢幕畫波形用：把整段壓成 n 欄的峰值（0–1） */
export function peaks(buf: AudioBuffer, n: number): number[] {
  const ch = buf.getChannelData(0);
  const size = Math.max(1, Math.floor(ch.length / n));
  const out: number[] = [];
  let max = 0;
  for (let i = 0; i < n; i++) {
    let p = 0;
    const from = i * size;
    const to = Math.min(ch.length, from + size);
    for (let j = from; j < to; j += 4) {
      const v = Math.abs(ch[j]!);
      if (v > p) p = v;
    }
    out.push(p);
    if (p > max) max = p;
  }
  return out.map((p) => (max > 0 ? p / max : 0));
}

/**
 * Threshold 切法的簡化版：找音量突然變大的地方。
 * threshold 0–100，越高需要越大的跳動才算，切片越少（與手冊描述的方向一致）。
 * 回傳切點（秒），第一個一定是 0，最多 16 個。
 */
export function thresholdSlices(buf: AudioBuffer, threshold: number, from = 0, to = buf.duration): number[] {
  const ch = buf.getChannelData(0);
  const sr = buf.sampleRate;
  const hop = Math.floor(sr * 0.01);
  const a = Math.floor(from * sr);
  const b = Math.floor(to * sr);
  const energy: number[] = [];
  for (let i = a; i + hop <= b; i += hop) {
    let e = 0;
    for (let j = i; j < i + hop; j += 2) e += ch[j]! * ch[j]!;
    energy.push(Math.sqrt(e / (hop / 2)));
  }
  const peak = Math.max(1e-6, ...energy);
  const ratio = 1.6 + (threshold / 100) * 6;
  const floor = 0.06 + (threshold / 100) * 0.3;
  const cuts: number[] = [from];
  let last = -Infinity;
  for (let k = 3; k < energy.length; k++) {
    const prev = (energy[k - 1]! + energy[k - 2]! + energy[k - 3]!) / 3 + 1e-4;
    const now = energy[k]!;
    const t = from + (k * hop) / sr;
    if (now / peak > floor && now / prev > ratio && t - last > 0.09 && t - from > 0.05) {
      cuts.push(t);
      last = t;
      if (cuts.length >= 16) break;
    }
  }
  return cuts;
}

export function regionSlices(from: number, to: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => from + ((to - from) * i) / n);
}

/** 把整段推到最大音量但不破音（Normalize） */
export function normalize(ctx: BaseAudioContext, buf: AudioBuffer): AudioBuffer {
  let max = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < d.length; i++) {
      const v = Math.abs(d[i]!);
      if (v > max) max = v;
    }
  }
  if (max === 0) return buf;
  const out = ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate);
  const g = 0.98 / max;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const src = buf.getChannelData(c);
    const dst = out.getChannelData(c);
    for (let i = 0; i < src.length; i++) dst[i] = src[i]! * g;
  }
  return out;
}
