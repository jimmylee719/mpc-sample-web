'use client';

import Link from 'next/link';
import type React from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ControlId } from '@/types/lesson';
import { MpcPanel } from '@/components/mpc/MpcPanel';
import { SCREEN } from '@/components/mpc/panel-layout';
import { PressRecipe } from '@/components/lesson/PressRecipe';
import { PADS } from '@/components/site/PlayablePads';
import {
  PRACTICE_BPM,
  STEPS_PER_BAR,
  decodeFile,
  normalize,
  peaks,
  regionSlices,
  renderPracticeLoop,
  thresholdSlices,
} from './sim-audio';
import {
  KNOB_FX_LIST,
  LEVELS_LABEL,
  LEVELS_TYPES,
  SCALES,
  buildFx,
  fxDefaults,
  hasSound,
  levelCutoff,
  levelGain,
  levelSemis,
  paramName,
  showValue,
  type FxChain,
  type FxVals,
  type LevelsType,
} from './sim-fx';

/**
 * 網頁版練習模擬器。
 *
 * 這不是原廠介面的完整複製，而是把課程裡最常用的幾條路線做成可以真的按、真的聽：
 * 敲 pad、進 SAMPLE 修頭尾、Tune／Filter、CHOP 三種切法、SEQ RECORD 錄一段、
 * KNOB FX（選效果、選 pad、B2 全部、B3 Bypass）、16 LEVELS（三種類型與 1.4 的音階）。
 * 按鍵位置、螢幕標籤與操作順序依官方手冊 v1.4.0 與本站課程；
 * 實機上更細的畫面與數值，模擬器一律簡化，頁面上照實寫出來。
 */

const SAMPLE_PAD = 9;
type Tab = 0 | 1 | 2;
type Page = 'main' | 'edit' | 'seq' | 'fxsel';
type KnobOrEnc = 'k1' | 'k2' | 'k3' | 'enc';
const DEFAULT_FX = Math.max(0, KNOB_FX_LIST.findIndex((f) => f.id === 'kf-lp-filter'));
type ChopType = 'thresh' | 'reg4' | 'reg8' | 'reg16' | 'manual';
const CHOP_TYPES: ChopType[] = ['thresh', 'reg4', 'reg8', 'reg16', 'manual'];
const CHOP_LABEL: Record<ChopType, string> = {
  thresh: 'Thresh',
  reg4: 'Reg4',
  reg8: 'Reg8',
  reg16: 'Reg16',
  manual: 'Manual',
};
const CHOP_TITLE: Record<ChopType, string> = {
  thresh: 'THRESHOLD',
  reg4: 'REG 4',
  reg8: 'REG 8',
  reg16: 'REG 16',
  manual: 'MANUAL',
};

interface SampleState {
  buf: AudioBuffer;
  name: string;
  start: number;
  end: number;
  semis: number;
  /** 0–1，對應 200 Hz–20 kHz */
  cutoff: number;
}

interface Mission {
  id: string;
  title: string;
  targets: ControlId[];
  shift?: boolean;
  hint: string;
  lesson?: { href: string; label: string };
}

const MISSIONS: Mission[] = [
  { id: 'drum', title: '敲鼓組', targets: ['p1', 'p2', 'p3', 'p4'], hint: 'PAD 1–8 是鼓，先隨便敲，找手感。電腦鍵盤 Z X C V 也可以。', lesson: { href: '/learn/s1/play-the-factory-project', label: '1-1' } },
  { id: 'sample-pad', title: '聽要剪的樣本', targets: ['p9'], hint: 'PAD 9 放了一段兩小節的練習循環（網站合成，沒有版權問題）。', lesson: { href: '/learn/s2/find-the-drum-break', label: '2-3' } },
  { id: 'trim', title: '進修剪頁', targets: ['sample'], hint: '按 SAMPLE。螢幕上排 Trim／Tune／Filter 對應 B1–B3，下排 Start／End／Loop 對應 K1–K3。' },
  { id: 'trim-start', title: '修開頭', targets: ['k1'], hint: '按住 K1 順時針轉（繞圈拖、滑鼠滾輪，或點了之後用下方 − ＋）。綠線往右，開頭被剪掉。' },
  { id: 'trim-end', title: '修結尾，只留第一小節', targets: ['k2', 'p9'], hint: '逆時針轉 K2 把結尾拉到波形中間附近，再敲 PAD 9 聽是不是剛好一小節。' },
  { id: 'tune', title: '變調', targets: ['b2', 'k1'], hint: '按 B2 進 Tune，轉 K1 改半音。按 B1 回到 Trim。', lesson: { href: '/learn/s2/lowpass-filter-drums-and-bass', label: '2-4' } },
  { id: 'chop', title: '進切片模式', targets: ['chop'], hint: '按 CHOP。下排第三個字從 Loop 變成切法。', lesson: { href: '/learn/s2/three-ways-to-chop', label: '2-6' } },
  { id: 'reg8', title: '平均切八塊', targets: ['k3', 'p1'], hint: '轉 K3 換到 Reg8，再敲 PAD 1–8，每顆是一塊。' },
  { id: 'thresh', title: '依音量自動切', targets: ['k3'], shift: true, hint: 'K3 換回 Thresh。一指按住 SHIFT，另一指轉 K3 調門檻（電腦：按住鍵盤 Shift 再轉）。值越高切片越少。' },
  { id: 'manual', title: '手動切', targets: ['k3', 'p1'], hint: 'K3 換到 Manual。敲 PAD 1 開始播放，聽到重音就敲下一顆 pad 下刀。' },
  { id: 'knobfx', title: '開 Knob FX', targets: ['knobfx', 'k1'], hint: '按 KNOB FX，燈亮代表開了。現在 K1–K3 改成控制效果（模擬器預設 LP Filter）。邊敲 PAD 9 邊轉 K1，聲音一下悶一下亮。', lesson: { href: '/learn/s4/knob-fx-tour', label: '4-4' } },
  { id: 'fxsel', title: '換效果、選哪些 pad 套', targets: ['knobfx', 'enc'], shift: true, hint: '一指按住 SHIFT，另一指按 KNOB FX 進選單。轉 ENCODER 或按 − ＋ 找 Delay，按一下 ENCODER 載入。按 pad 切換套不套（亮＝套），B2 全部套、B3 Bypass。再按 KNOB FX 回去。' },
  { id: 'lev16', title: '16 LEVELS：一顆音變十六顆', targets: ['lev16', 'p4'], hint: '按 16 LEVELS，PAD 9 的樣本鋪滿 16 顆 pad。一指按住 SHIFT 再按 16 LEVELS 換類型：Velocity、Filter、Tune。', lesson: { href: '/learn/s3/play-bass-with-16-levels', label: '3-4' } },
  { id: 'scale', title: '音階模式（1.4 新功能）', targets: ['lev16', 'enc'], hint: '一指按住 16 LEVELS，另一指轉 ENCODER 選音階，放開就選定，類型會自動變 Tune。PAD 4 是原音高。電腦：滑鼠按住 16 LEVELS 不放，同時滾滾輪。' },
  { id: 'seq', title: '錄一段序列', targets: ['qrec', 'play'], hint: '按 SEQ RECORD 再按 PLAY，先數一小節，然後跟著節拍器敲 pad。按 STOP 停。', lesson: { href: '/learn/s1/make-your-first-beat', label: '1-2' } },
  { id: 'load', title: '換成你自己的音樂', targets: [], hint: '按下方「載入音檔」，你的檔案會放到 PAD 9，再把上面的步驟做一次。實機上這一步是 SAMPLE RECORD 錄進來或從記憶卡載入。', lesson: { href: '/learn/s2/record-external-audio', label: '2-1' } },
];

const KEYS: Record<string, number> = {
  z: 1, x: 2, c: 3, v: 4, a: 5, s: 6, d: 7, f: 8,
  q: 9, w: 10, e: 11, r: 12, '1': 13, '2': 14, '3': 15, '4': 16,
};

function fmt(s: number): string {
  return `${s.toFixed(2)}s`;
}

function cutoffHz(x: number): number {
  return 200 * 100 ** x;
}

export function Simulator() {
  const ctxRef = useRef<AudioContext | null>(null);
  const outRef = useRef<GainNode | null>(null);
  const voiceRef = useRef(new Map<number, AudioScheduledSourceNode[]>());
  const playStartRef = useRef<{ at: number; from: number; to: number; rate: number } | null>(null);

  const [sample, setSample] = useState<SampleState | null>(null);
  const [page, setPage] = useState<Page>('main');
  const [tab, setTab] = useState<Tab>(0);
  const [chopOn, setChopOn] = useState(false);
  const [chopType, setChopType] = useState<ChopType>('thresh');
  const [thresh, setThresh] = useState(50);
  const [manualCuts, setManualCuts] = useState<number[]>([]);
  // SHIFT 跟實機一樣是「按住」：手指／滑鼠按著、或按著鍵盤的 Shift 鍵。
  // 滑鼠只有一個游標，所以快速點一下 SHIFT 會「鎖住一次」，下一個動作做完自動放開。
  const [shiftHeld, setShiftHeld] = useState(false);
  const [shiftLatch, setShiftLatch] = useState(false);
  const shift = shiftHeld || shiftLatch;
  const [eraseHeld, setEraseHeld] = useState(false);
  const holdRef = useRef(new Map<number, { id: ControlId; at: number; used: boolean }>());
  const keyShiftRef = useRef(false);
  const [held, setHeld] = useState<Set<string>>(new Set());
  const [knobAngle, setKnobAngle] = useState<Record<KnobOrEnc, number>>({ k1: -135, k2: 135, k3: 0, enc: 0 });
  const [activeKnob, setActiveKnob] = useState<KnobOrEnc | null>(null);

  // Knob FX：一次一個效果，可以只套在部分 pad 上
  const [knobFxOn, setKnobFxOn] = useState(false);
  const [fxIdx, setFxIdx] = useState(DEFAULT_FX);
  const [fxBrowse, setFxBrowse] = useState(DEFAULT_FX);
  const [fxVals, setFxVals] = useState<FxVals>(() => fxDefaults(KNOB_FX_LIST[DEFAULT_FX]!.id));
  const [fxPads, setFxPads] = useState<Set<number>>(() => new Set(Array.from({ length: 16 }, (_, i) => i + 1)));
  const [fxBypass, setFxBypass] = useState(false);
  const [fxNote, setFxNote] = useState<string | null>(null);
  const fxInRef = useRef<GainNode | null>(null);
  const fxChainRef = useRef<FxChain | null>(null);
  const prevPageRef = useRef<Page>('main');
  const fx = KNOB_FX_LIST[fxIdx]!;

  // 16 LEVELS
  const [lev16On, setLev16On] = useState(false);
  const [levType, setLevType] = useState<LevelsType>('velocity');
  const [scale, setScale] = useState(0);
  const encAcc = useRef(0);
  const [flash, setFlash] = useState<string | null>(null);
  const [lit, setLit] = useState<Set<string>>(new Set());
  const [playhead, setPlayhead] = useState<number | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [loadErr, setLoadErr] = useState<string | null>(null);

  // 序列
  const [seqArmed, setSeqArmed] = useState(false);
  const [playing, setPlaying] = useState<'off' | 'countin' | 'play' | 'rec'>('off');
  const [events, setEvents] = useState<Array<{ step: number; pad: number }>>([]);
  const [seqStep, setSeqStep] = useState(0);
  const seqRef = useRef({ loopStart: 0, nextStep: 0, timer: 0, mode: 'off' as 'off' | 'countin' | 'play' | 'rec' });
  const eventsRef = useRef(events);
  eventsRef.current = events;

  const mark = useCallback((id: string) => {
    setDone((d) => (d.has(id) ? d : new Set(d).add(id)));
  }, []);
  const markRef = useRef(mark);

  /** 動作做完：鎖住的 SHIFT 放開；按住中的 SHIFT 記一筆「有拿來用」 */
  const consumeShift = useCallback(() => {
    setShiftLatch(false);
    for (const h of holdRef.current.values()) if (h.id === 'shift') h.used = true;
  }, []);

  const ensureCtx = useCallback((): AudioContext | null => {
    try {
      if (!ctxRef.current) {
        const Ctx =
          window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const master = ctx.createGain();
        master.gain.value = 0.85;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -6;
        master.connect(comp).connect(ctx.destination);
        ctxRef.current = ctx;
        outRef.current = master;
        const fxIn = ctx.createGain();
        fxInRef.current = fxIn;
      }
      void ctxRef.current.resume();
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  // 一進頁面就先把練習循環算好（OfflineAudioContext 不需要使用者手勢）
  useEffect(() => {
    let alive = true;
    renderPracticeLoop()
      .then((buf) => {
        if (alive) setSample({ buf, name: 'PRACTICE LOOP', start: 0, end: buf.duration, semis: 0, cutoff: 1 });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const fxValsRef = useRef(fxVals);
  fxValsRef.current = fxVals;

  // 載入的效果一換，就重接效果鏈：fxIn → 效果 → 輸出
  const fxId = fx.id;
  useEffect(() => {
    const ctx = ctxRef.current;
    const fxIn = fxInRef.current;
    if (!ctx || !fxIn || !outRef.current) return;
    fxIn.disconnect();
    fxChainRef.current?.dispose();
    const chain = buildFx(ctx, fxId, outRef.current);
    fxIn.connect(chain.input);
    fxChainRef.current = chain;
    chain.set(fxValsRef.current);
  }, [fxId]);
  useEffect(() => {
    fxChainRef.current?.set(fxVals);
  }, [fxVals]);

  /** 這顆 pad 的聲音要不要走 Knob FX */
  const destFor = useCallback(
    (pad: number): AudioNode | null => {
      if (knobFxOn && !fxBypass && fxPads.has(pad) && fxInRef.current) {
        if (!fxChainRef.current && ctxRef.current && outRef.current) {
          const chain = buildFx(ctxRef.current, fxId, outRef.current);
          fxInRef.current.connect(chain.input);
          chain.set(fxValsRef.current);
          fxChainRef.current = chain;
        }
        return fxInRef.current;
      }
      return outRef.current;
    },
    [fxBypass, fxId, fxPads, knobFxOn],
  );

  /** 目前的切點（秒） */
  const slices = useMemo(() => {
    if (!sample) return [] as number[];
    const { start, end, buf } = sample;
    switch (chopType) {
      case 'thresh':
        return thresholdSlices(buf, thresh, start, end);
      case 'reg4':
        return regionSlices(start, end, 4);
      case 'reg8':
        return regionSlices(start, end, 8);
      case 'reg16':
        return regionSlices(start, end, 16);
      case 'manual':
        return manualCuts.filter((t) => t >= start && t < end);
    }
  }, [sample, chopType, thresh, manualCuts]);

  const [curSlice, setCurSlice] = useState(0);

  const light = useCallback((id: string, ms = 140) => {
    setLit((s) => new Set(s).add(id));
    window.setTimeout(() => {
      setLit((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    }, ms);
  }, []);

  /** 播一段樣本，回傳播放長度 */
  const playRegion = useCallback(
    (
      ctx: AudioContext,
      at: number,
      pad: number,
      from: number,
      to: number,
      s: SampleState,
      o: { semis?: number; cutoff?: number; gain?: number; dest?: AudioNode | null } = {},
    ) => {
      for (const src of voiceRef.current.get(pad) ?? []) {
        try {
          src.stop(at);
        } catch {
          // 已停
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = s.buf;
      const rate = 2 ** ((o.semis ?? s.semis) / 12);
      src.playbackRate.value = rate;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = cutoffHz(o.cutoff ?? s.cutoff);
      const g = ctx.createGain();
      g.gain.value = o.gain ?? 0.9;
      src.connect(lp).connect(g).connect(o.dest ?? outRef.current!);
      const dur = Math.max(0.01, to - from);
      src.start(at, from, dur);
      voiceRef.current.set(pad, [src]);
      playStartRef.current = { at, from, to, rate };
      return dur / rate;
    },
    [],
  );

  /** 敲一顆 pad 會發出什麼聲音：依目前模式決定 */
  const sound = useCallback(
    (pad: number, at?: number) => {
      const ctx = ensureCtx();
      if (!ctx || !outRef.current) return;
      const t = at ?? ctx.currentTime + 0.005;
      const dest = destFor(pad);
      if (lev16On && sample) {
        // 16 LEVELS：同一段樣本鋪滿 16 顆，依類型改力度、濾波或音高
        const o =
          levType === 'velocity'
            ? { gain: levelGain(pad) }
            : levType === 'filter'
              ? { cutoff: levelCutoff(pad, sample.cutoff) }
              : { semis: sample.semis + levelSemis(pad, scale) };
        playRegion(ctx, t, 100, sample.start, sample.end, sample, { ...o, dest });
        return;
      }
      if (chopOn && sample) {
        const i = pad - 1;
        if (i >= slices.length) return;
        const from = slices[i]!;
        const to = slices[i + 1] ?? sample.end;
        playRegion(ctx, t, 100, from, to, sample, { dest });
        return;
      }
      if (pad === SAMPLE_PAD && sample) {
        playRegion(ctx, t, pad, sample.start, sample.end, sample, { dest });
        return;
      }
      const def = PADS[pad - 1];
      if (!def) return;
      if (def.mute) {
        for (const src of voiceRef.current.get(-def.mute) ?? []) {
          try {
            src.stop(t);
          } catch {
            // 已停
          }
        }
      }
      const srcs = def.voice(ctx, t, 0.9, dest ?? outRef.current);
      if (def.mute) voiceRef.current.set(-def.mute, srcs);
    },
    [chopOn, destFor, ensureCtx, lev16On, levType, playRegion, sample, scale, slices],
  );

  // 播放頭動畫：只在樣本播放時跑
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const ctx = ctxRef.current;
      const p = playStartRef.current;
      if (ctx && p && sample) {
        const el = (ctx.currentTime - p.at) * p.rate;
        const pos = p.from + el;
        if (el >= 0 && pos <= p.to) setPlayhead(pos / sample.buf.duration);
        else if (el > 0) {
          setPlayhead(null);
          playStartRef.current = null;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sample]);

  /* ───────────────────────── 序列 ───────────────────────── */

  const sixteenth = 60 / PRACTICE_BPM / 4;
  const totalSteps = STEPS_PER_BAR * 2;
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const click = useCallback((ctx: AudioContext, at: number, accent: boolean) => {
    const o = ctx.createOscillator();
    o.frequency.value = accent ? 1760 : 1320;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.25, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    o.connect(g).connect(outRef.current!);
    o.start(at);
    o.stop(at + 0.06);
  }, []);

  const stopSeq = useCallback(() => {
    window.clearInterval(seqRef.current.timer);
    seqRef.current.mode = 'off';
    setPlaying('off');
    setSeqArmed(false);
  }, []);

  const startSeq = useCallback(
    (record: boolean) => {
      const ctx = ensureCtx();
      if (!ctx) return;
      window.clearInterval(seqRef.current.timer);
      const countIn = record ? STEPS_PER_BAR : 0;
      const t0 = ctx.currentTime + 0.1;
      seqRef.current = { loopStart: t0 + countIn * sixteenth, nextStep: -countIn, timer: 0, mode: record ? 'countin' : 'play' };
      setPlaying(record ? 'countin' : 'play');
      const tickFn = () => {
        const s = seqRef.current;
        const ahead = ctx.currentTime + 0.12;
        while (true) {
          const at = s.loopStart + s.nextStep * sixteenth;
          if (at > ahead) break;
          const step = ((s.nextStep % totalSteps) + totalSteps) % totalSteps;
          if (s.nextStep < 0) {
            if ((s.nextStep + countIn) % 4 === 0) click(ctx, at, s.nextStep === -countIn);
          } else {
            if (s.mode === 'countin') {
              s.mode = 'rec';
              setPlaying('rec');
            }
            if (s.mode === 'rec' && step % 4 === 0) click(ctx, at, step % 16 === 0);
            for (const ev of eventsRef.current) if (ev.step === step) soundRef.current(ev.pad, at);
            setSeqStep(step);
          }
          s.nextStep++;
        }
      };
      seqRef.current.timer = window.setInterval(tickFn, 25);
      tickFn();
    },
    [click, ensureCtx, sixteenth, totalSteps],
  );

  useEffect(() => () => window.clearInterval(seqRef.current.timer), []);

  /** 錄音中敲 pad：量化到最近的十六分音符 */
  const recordHit = useCallback(
    (pad: number) => {
      const ctx = ctxRef.current;
      const s = seqRef.current;
      if (!ctx || s.mode !== 'rec') return;
      const pos = (ctx.currentTime - s.loopStart) / sixteenth;
      const step = ((Math.round(pos) % totalSteps) + totalSteps) % totalSteps;
      setEvents((evs) => {
        if (evs.some((e) => e.step === step && e.pad === pad)) return evs;
        const next = [...evs, { step, pad }];
        if (next.length >= 4) mark('seq');
        return next;
      });
    },
    [mark, sixteenth, totalSteps],
  );

  /* ───────────────────────── 旋鈕 ───────────────────────── */

  const knobAcc = useRef(0);

  /** ENCODER 是無限旋轉的：每轉一格做一件事 */
  const encStep = useCallback(
    (dir: number) => {
      for (const h of holdRef.current.values()) if (h.id === 'lev16') h.used = true;
      if ([...holdRef.current.values()].some((h) => h.id === 'lev16')) {
        setScale((sc) => {
          const n = Math.min(SCALES.length - 1, Math.max(0, sc + dir));
          setFlash(`音階：${SCALES[n]!.name}（放開 16 LEVELS 選定）`);
          return n;
        });
        setLevType('tune');
        mark('scale');
        return;
      }
      if (page === 'fxsel') {
        setFxBrowse((i) => Math.min(KNOB_FX_LIST.length - 1, Math.max(0, i + dir)));
        return;
      }
      setFlash('ENCODER 在這一頁的功能模擬器沒有做；選效果、選音階時才用得到');
    },
    [mark, page],
  );

  const turn = useCallback(
    (knob: KnobOrEnc, d: number, withShift: boolean) => {
      if (knob === 'enc') {
        setKnobAngle((a) => ({ ...a, enc: a.enc + d * 270 }));
        encAcc.current += d;
        const steps = Math.trunc(encAcc.current / 0.04);
        if (steps !== 0) {
          encAcc.current -= steps * 0.04;
          encStep(Math.sign(steps));
        }
        return;
      }
      // 旋鈕是 270° 絕對位置：畫面上的指針跟著轉，到底就停
      setKnobAngle((a) => ({ ...a, [knob]: Math.max(-135, Math.min(135, a[knob] + d * 270)) }));
      if (knobFxOn) {
        // Knob FX 開著時，K1–K3 只控制效果（手冊：這時不能拿來調 Start／End）
        const name = paramName(fx, knob, withShift);
        if (withShift) consumeShift();
        if (!name) {
          setFxNote(`${fx.name} 的 ${withShift ? 'SHIFT + ' : ''}${knob.toUpperCase()} 沒有參數`);
          return;
        }
        if (withShift || !hasSound(fx.id)) {
          setFxNote(`${withShift ? 'SHIFT + ' : ''}${knob.toUpperCase()} ${name}：模擬器沒做這個參數的聲音`);
          return;
        }
        setFxVals((v) => {
          const n = { ...v, [knob]: Math.min(1, Math.max(0, v[knob] + d)) };
          const shown = showValue(fx.id, knob, n[knob]);
          setFxNote(shown ? `${name} ${shown}` : `${name}：模擬器沒做這個參數的聲音`);
          return n;
        });
        mark('knobfx');
        return;
      }
      if (page !== 'edit' || !sample) {
        setFlash(page === 'seq' ? '序列頁的旋鈕在模擬器裡沒有做' : '先按 SAMPLE 進編輯頁，旋鈕才有作用');
        return;
      }
      const dur = sample.buf.duration;
      if (tab === 0 && !chopOn) {
        if (knob === 'k1') {
          setSample((s) => s && { ...s, start: Math.min(s.end - 0.02, Math.max(0, s.start + d * dur)) });
          mark('trim-start');
        } else if (knob === 'k2') {
          setSample((s) => s && { ...s, end: Math.max(s.start + 0.02, Math.min(dur, s.end + d * dur)) });
          mark('trim-end');
        } else setFlash('Loop 在模擬器裡沒有做');
        return;
      }
      if (tab === 0 && chopOn) {
        if (knob === 'k3' && withShift) {
          setThresh((t) => Math.round(Math.min(100, Math.max(0, t + d * 100))));
          if (chopType === 'thresh') mark('thresh');
          return;
        }
        if (knob === 'k3') {
          knobAcc.current += d;
          if (Math.abs(knobAcc.current) >= 0.12) {
            const dir = knobAcc.current > 0 ? 1 : -1;
            knobAcc.current = 0;
            setChopType((c) => {
              const i = Math.min(CHOP_TYPES.length - 1, Math.max(0, CHOP_TYPES.indexOf(c) + dir));
              const next = CHOP_TYPES[i]!;
              if (next === 'manual') setManualCuts([]);
              return next;
            });
          }
          return;
        }
        // K1／K2 微調目前這一塊的頭尾；手冊：編輯切片會自動變成 Manual
        const cuts = [...slices];
        const i = Math.min(curSlice, cuts.length - 1);
        if (i < 0) return;
        if (knob === 'k1') {
          const lo = i > 0 ? cuts[i - 1]! + 0.01 : sample.start;
          const hi = (cuts[i + 1] ?? sample.end) - 0.01;
          cuts[i] = Math.min(hi, Math.max(lo, cuts[i]! + d * dur * 0.25));
        } else if (cuts[i + 1] !== undefined) {
          const lo = cuts[i]! + 0.01;
          const hi = (cuts[i + 2] ?? sample.end) - 0.01;
          cuts[i + 1] = Math.min(hi, Math.max(lo, cuts[i + 1]! + d * dur * 0.25));
        }
        setManualCuts(cuts);
        setChopType('manual');
        return;
      }
      if (tab === 1) {
        if (knob === 'k1') {
          knobAcc.current += d * 24;
          const st = Math.trunc(knobAcc.current);
          if (st !== 0) {
            knobAcc.current -= st;
            setSample((s) => s && { ...s, semis: Math.max(-12, Math.min(12, s.semis + st)) });
            mark('tune');
          }
        } else setFlash('Fine 與 Warp 在模擬器裡沒有做');
        return;
      }
      if (knob === 'k1') setSample((s) => s && { ...s, cutoff: Math.min(1, Math.max(0, s.cutoff + d)) });
      else setFlash('Reso 與 Type 在模擬器裡沒有做');
    },
    [chopOn, chopType, consumeShift, curSlice, encStep, fx, knobFxOn, mark, page, sample, slices, tab],
  );

  // 旋鈕拖曳：手指或滑鼠繞著旋鈕畫圈就是轉；在旋鈕上直接上下拖也行
  const dragRef = useRef<{ knob: KnobOrEnc; id: number; cx: number; cy: number; ang: number; y: number; moved: number; near: boolean } | null>(null);
  const shiftRef = useRef(shift);
  shiftRef.current = shift;

  const releaseHold = useCallback(
    (pointerId: number) => {
      const h = holdRef.current.get(pointerId);
      if (!h) return;
      holdRef.current.delete(pointerId);
      const still = (id: ControlId) => [...holdRef.current.values()].some((v) => v.id === id);
      setHeld(new Set([...holdRef.current.values()].map((v) => v.id)));
      if (h.id === 'shift') {
        if (!still('shift') && !keyShiftRef.current) setShiftHeld(false);
        // 滑鼠快速點一下、中間沒按別的 → 鎖住一次
        if (!h.used && performance.now() - h.at < 350) setShiftLatch((l) => !l);
      }
      if (h.id === 'lev16' && !h.used) {
        setLev16On((on) => {
          setFlash(on ? '16 LEVELS 關閉，pad 回到原本的聲音' : '16 LEVELS 開啟：PAD 9 的樣本鋪滿 16 顆 pad');
          return !on;
        });
        markRef.current('lev16');
      }
      if (h.id === 'erase') {
        if (!still('erase')) setEraseHeld(false);
        if (!h.used) setFlash('ERASE 要按住不放，再按 pad：刪掉那顆 pad 錄進序列的音');
      }
    },
    [],
  );

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.cx;
      const dy = e.clientY - d.cy;
      let delta: number;
      const ang = Math.atan2(dy, dx);
      if (Math.hypot(dx, dy) < 14) {
        delta = (d.y - e.clientY) / 220;
        d.near = true;
      } else if (d.near) {
        // 剛從中心拖出來：中心點的角度不準，先記下現在的角度，不算轉動
        d.ang = ang;
        d.near = false;
        delta = 0;
      } else {
        let da = ang - d.ang;
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        d.ang = ang;
        delta = da / ((270 / 180) * Math.PI);
      }
      d.y = e.clientY;
      d.moved += Math.abs(delta);
      if (delta !== 0) turn(d.knob, delta, shiftRef.current);
    };
    const up = (e: PointerEvent) => {
      const d = dragRef.current;
      if (d?.id === e.pointerId) {
        dragRef.current = null;
        // ENCODER 沒有轉、只是按一下 → 當作按下 ENCODER
        if (d.knob === 'enc' && d.moved < 0.03) encPressRef.current();
      }
      releaseHold(e.pointerId);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [releaseHold, turn]);
  const encPressRef = useRef<() => void>(() => undefined);

  // 滑鼠滾輪轉旋鈕（游標要停在旋鈕上）；這裡不讓頁面跟著捲
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      const g = (e.target as Element | null)?.closest?.('#c-k1, #c-k2, #c-k3, #c-enc');
      // 按住 16 LEVELS 時，滑鼠沒辦法同時去轉 ENCODER，所以滾輪直接當 ENCODER
      const levHeld = [...holdRef.current.values()].some((h) => h.id === 'lev16');
      if (!g && !levHeld) return;
      e.preventDefault();
      const knob = (levHeld ? 'enc' : g!.id.slice(2)) as KnobOrEnc;
      setActiveKnob(knob);
      turn(knob, (e.deltaY < 0 ? 1 : -1) * (knob === 'enc' ? 0.04 : 0.025), shiftRef.current);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [turn]);

  /* ───────────────────────── 按鍵 ───────────────────────── */

  const hitPad = useCallback(
    (pad: number) => {
      light(`p${pad}`);
      if (page === 'fxsel') {
        // 選單裡按 pad：切換這顆要不要套 Knob FX（亮＝套）
        setFxPads((ps) => {
          const n = new Set(ps);
          if (n.has(pad)) n.delete(pad);
          else n.add(pad);
          setFlash(`PAD ${pad} ${n.has(pad) ? '套用' : '不套'} Knob FX（共 ${n.size} 顆）`);
          return n;
        });
        mark('fxsel');
        return;
      }
      if (eraseHeld) {
        for (const h of holdRef.current.values()) if (h.id === 'erase') h.used = true;
        const n = eventsRef.current.filter((e) => e.pad === pad).length;
        setEvents((evs) => evs.filter((e) => e.pad !== pad));
        setFlash(n ? `ERASE + PAD ${pad}：刪掉 ${n} 個音` : `PAD ${pad} 在序列裡沒有音可刪`);
        return;
      }
      if (shift && pad === 16) {
        consumeShift();
        setFlash('SAVE PROJECT（模擬器不會真的存檔）');
        return;
      }
      if (shift) consumeShift();
      sound(pad);
      recordHit(pad);
      if (chopOn && sample) {
        if (chopType === 'manual' && page === 'edit') {
          const ctx = ctxRef.current;
          const p = playStartRef.current;
          if (pad === 1 || manualCuts.length === 0) {
            // PAD 1：從頭播，並放下第一刀
            const c = ensureCtx();
            if (c) playRegion(c, c.currentTime + 0.005, 100, sample.start, sample.end, sample);
            setManualCuts([sample.start]);
          } else if (ctx && p && manualCuts.length < 16) {
            const pos = p.from + (ctx.currentTime - p.at) * p.rate;
            if (pos > (manualCuts[manualCuts.length - 1] ?? 0) + 0.05 && pos < sample.end) {
              setManualCuts((m) => {
                const next = [...m, pos].sort((a, b) => a - b);
                if (next.length >= 3) mark('manual');
                return next;
              });
            }
          }
          return;
        }
        setCurSlice(pad - 1);
        if (chopType === 'reg8') mark('reg8');
        return;
      }
      if (pad <= 8) mark('drum');
      if (pad === SAMPLE_PAD) {
        mark('sample-pad');
        if (page === 'edit' && sample && sample.end - sample.start < sample.buf.duration * 0.7) mark('trim-end');
      }
    },
    [chopOn, chopType, consumeShift, eraseHeld, ensureCtx, light, manualCuts, mark, page, playRegion, recordHit, sample, shift, sound],
  );

  const onControl = useCallback(
    (id: ControlId, e: React.PointerEvent | React.KeyboardEvent) => {
      setFlash(null);
      const isPointer = 'pointerId' in e;
      const pad = /^p(\d+)$/.exec(id);
      if (pad) {
        hitPad(Number(pad[1]));
        return;
      }
      if (id === 'enc' && !isPointer) {
        encPressRef.current();
        return;
      }
      if (id === 'k1' || id === 'k2' || id === 'k3' || id === 'enc') {
        setActiveKnob(id);
        if (isPointer) {
          const cap = (e.currentTarget as Element).querySelector('.cap') ?? (e.currentTarget as Element);
          const r = cap.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          dragRef.current = { knob: id, id: e.pointerId, cx, cy, ang: Math.atan2(e.clientY - cy, e.clientX - cx), y: e.clientY, moved: 0, near: Math.hypot(e.clientX - cx, e.clientY - cy) < 14 };
        }
        if (shift) for (const h of holdRef.current.values()) if (h.id === 'shift') h.used = true;
        return;
      }
      light(id, 160);
      if (id === 'lev16' && shift) {
        // SHIFT + 16 LEVELS = TYPE：在 Velocity、Filter、Tune 之間輪流換
        consumeShift();
        setLevType((t) => {
          const n = LEVELS_TYPES[(LEVELS_TYPES.indexOf(t) + 1) % LEVELS_TYPES.length]!;
          setFlash(`16 LEVELS 類型：${LEVELS_LABEL[n]}`);
          return n;
        });
        mark('lev16');
        return;
      }
      if (id === 'lev16' && !isPointer) {
        setLev16On((on) => !on);
        mark('lev16');
        return;
      }
      if (id === 'shift' || id === 'erase' || id === 'lev16') {
        if (isPointer) {
          holdRef.current.set(e.pointerId, { id, at: performance.now(), used: false });
          setHeld(new Set([...holdRef.current.values()].map((v) => v.id)));
          if (id === 'shift') setShiftHeld(true);
          else if (id === 'erase') setEraseHeld(true);
          else setActiveKnob('enc');
        } else if (id === 'shift') {
          setShiftLatch((l) => !l);
        } else {
          setFlash('ERASE 要按住不放，再按 pad：刪掉那顆 pad 錄進序列的音');
        }
        return;
      }
      const held = shift;
      consumeShift();
      switch (id) {
        case 'knobfx':
          if (held) {
            // SHIFT + KNOB FX = FX SELECT
            if (page === 'fxsel') {
              setPage(prevPageRef.current);
              return;
            }
            prevPageRef.current = page;
            setFxBrowse(fxIdx);
            setPage('fxsel');
            return;
          }
          if (page === 'fxsel') {
            setPage(prevPageRef.current);
            return;
          }
          ensureCtx();
          setKnobFxOn((on) => {
            setFxNote(on ? null : `KNOB FX：${fx.name}`);
            setFlash(on ? 'KNOB FX 關閉，K1–K3 回到原本的功能' : null);
            return !on;
          });
          return;
        case 'minus':
        case 'plus':
          if (page === 'fxsel') setFxBrowse((i) => Math.min(KNOB_FX_LIST.length - 1, Math.max(0, i + (id === 'plus' ? 1 : -1))));
          else setFlash(held ? `${id === 'plus' ? 'REDO' : 'UNDO'}：模擬器沒有做` : '− ＋ 在這一頁的功能模擬器沒有做；選效果時才用得到');
          return;
        case 'sample':
          if (page === 'edit') {
            setPage('main');
          } else {
            setPage('edit');
            setTab(0);
            mark('trim');
          }
          return;
        case 'chop':
          if (page !== 'edit') {
            setPage('edit');
            setTab(0);
          }
          setChopOn((c) => {
            if (!c) mark('chop');
            return !c;
          });
          return;
        case 'b1':
          if (page === 'edit') setTab(0);
          return;
        case 'b2':
          if (page === 'fxsel') {
            setFxPads(new Set(Array.from({ length: 16 }, (_, i) => i + 1)));
            setFlash('B2 All Pads：16 顆 pad 都套 Knob FX');
            mark('fxsel');
            return;
          }
          if (page !== 'edit') return;
          if (held && tab === 0 && !chopOn && sample) {
            const ctx = ensureCtx();
            if (ctx) {
              setSample((s) => s && { ...s, buf: normalize(ctx, s.buf) });
              setFlash('NORMALIZE：音量推到最大而不破音');
            }
            return;
          }
          setTab(1);
          return;
        case 'b3':
          if (page === 'fxsel') {
            setFxBypass((b) => {
              setFlash(b ? 'Bypass 關閉，效果回來了' : 'B3 Bypass：暫時不套效果');
              return !b;
            });
            return;
          }
          if (page === 'edit') setTab(2);
          return;
        case 'seq':
          setPage((p) => (p === 'seq' ? 'main' : 'seq'));
          return;
        case 'qrec':
          setPage('seq');
          setSeqArmed((a) => !a);
          return;
        case 'play':
          setPage('seq');
          if (seqArmed) startSeq(true);
          else startSeq(false);
          setSeqArmed(false);
          return;
        case 'stop':
          stopSeq();
          return;
        default:
          setFlash('這顆在模擬器裡還沒有做，請照課程在實機上練');
      }
    },
    [chopOn, consumeShift, ensureCtx, fx, fxIdx, hitPad, light, mark, page, sample, seqArmed, shift, startSeq, stopSeq, tab],
  );

  /** 按一下 ENCODER：在效果選單裡就是載入反白的效果 */
  encPressRef.current = () => {
    light('enc', 160);
    if (page === 'fxsel') {
      const next = KNOB_FX_LIST[fxBrowse]!;
      setFxIdx(fxBrowse);
      setFxVals(fxDefaults(next.id));
      setFxNote(`KNOB FX  ${next.name.toUpperCase()}`);
      setFlash(`載入 ${next.name}${hasSound(next.id) ? '' : '（模擬器沒做這個效果的聲音）'}`);
      if (next.id !== KNOB_FX_LIST[DEFAULT_FX]!.id) mark('fxsel');
      return;
    }
    setFlash('按 ENCODER 在這一頁的功能模擬器沒有做');
  };
  markRef.current = mark;

  // 電腦鍵盤也能敲 pad；方向鍵轉目前選中的旋鈕
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        keyShiftRef.current = true;
        setShiftHeld(true);
        return;
      }
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const n = KEYS[e.key.toLowerCase()] ?? KEYS[e.code === 'Digit1' ? '1' : e.code === 'Digit2' ? '2' : e.code === 'Digit3' ? '3' : e.code === 'Digit4' ? '4' : ''];
      if (n) {
        e.preventDefault();
        hitPad(n);
        return;
      }
      if (activeKnob && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        e.preventDefault();
        turn(activeKnob, e.key === 'ArrowUp' ? 0.02 : -0.02, shift);
      }
    };
    const upKey = (e: KeyboardEvent) => {
      if (e.key !== 'Shift') return;
      keyShiftRef.current = false;
      if (![...holdRef.current.values()].some((v) => v.id === 'shift')) setShiftHeld(false);
    };
    const blur = () => {
      keyShiftRef.current = false;
      holdRef.current.clear();
      setHeld(new Set());
      setShiftHeld(false);
      setEraseHeld(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', upKey);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', upKey);
      window.removeEventListener('blur', blur);
    };
  }, [activeKnob, hitPad, shift, turn]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setLoadErr(null);
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const buf = await decodeFile(ctx, file);
      setSample({ buf, name: file.name.replace(/\.[^.]+$/, '').slice(0, 14).toUpperCase(), start: 0, end: buf.duration, semis: 0, cutoff: 1 });
      setManualCuts([]);
      setChopOn(false);
      setPage('edit');
      setTab(0);
      mark('load');
    } catch {
      setLoadErr('這個檔案讀不出來。試試 WAV、MP3 或 M4A。');
    }
  };

  /* ───────────────────────── 螢幕 ───────────────────────── */

  const screenNode = useMemo(() => {
    let tabs: [string, string, string] = ['Trim', 'Tune', 'Filter'];
    let bots: [string, string, string] = ['Start', 'End', 'Loop'];
    let title = '';
    let activeTab = -1;
    if (page === 'edit' && sample) {
      activeTab = tab;
      tabs = chopOn ? ['Chop', 'Tune', 'Filter'] : ['Trim', 'Tune', 'Filter'];
      if (tab === 0 && !chopOn) title = `START ${fmt(sample.start)}  END ${fmt(sample.end)}`;
      if (tab === 0 && chopOn) {
        bots = ['Start', 'End', CHOP_LABEL[chopType]];
        title =
          chopType === 'thresh'
            ? `THRESHOLD ${thresh}%  ×${slices.length}`
            : chopType === 'manual'
              ? `MANUAL  SLICE ${slices.length}`
              : `CHOP TYPE  ${CHOP_TITLE[chopType]}`;
        if (shift) bots = ['Zoom', 'Zoom', 'Thresh'];
      }
      if (tab === 1) {
        bots = ['Semi', 'Fine', 'Warp'];
        title = `${chopOn ? 'ALL SLICES ' : ''}SEMI ${sample.semis > 0 ? '+' : ''}${sample.semis}`;
      }
      if (tab === 2) {
        bots = ['Cutoff', 'Reso', 'Type'];
        const hz = cutoffHz(sample.cutoff);
        title = `CUTOFF ${hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : Math.round(hz)}Hz`;
      }
    } else if (page === 'seq') {
      tabs = ['BPM', 'G.BPM', 'Rec Q'];
      bots = ['Bars', 'Grid', 'Swing'];
      const st =
        playing === 'countin' ? '● COUNT-IN' : playing === 'rec' ? '● REC' : playing === 'play' ? '▶ PLAY' : seqArmed ? '● READY' : '■ STOP';
      title = `SEQ01 ${PRACTICE_BPM}BPM ${st}`;
    } else if (page === 'fxsel') {
      tabs = ['', 'All Pads', 'Bypass'];
      bots = ['', '', ''];
      activeTab = fxBypass ? 2 : -1;
      title = `FX SELECT  ${fxBrowse + 1}/${KNOB_FX_LIST.length}${fxBypass ? '  BYPASS' : ''}`;
    } else {
      title = sample ? `PAD ${SAMPLE_PAD}  ${sample.name}` : 'LOADING…';
    }
    if (lev16On && page !== 'fxsel' && page !== 'seq' && !(page === 'edit' && tab === 0 && chopOn)) {
      title = `16 LEVELS ${LEVELS_LABEL[levType]}${levType === 'tune' ? ` ${SCALES[scale]!.name.toUpperCase()}` : ''}`;
    }
    if (knobFxOn && page !== 'fxsel') {
      bots = [paramName(fx, 'k1', shift), paramName(fx, 'k2', shift), paramName(fx, 'k3', shift)];
      title = fxNote ?? `KNOB FX  ${fx.name.toUpperCase()}`;
    }
    if (held.has('lev16')) title = `SCALE ▸ ${SCALES[scale]!.name.toUpperCase()}`;

    const W = 186;
    const X0 = SCREEN.wave.x0;
    const CY = 172;
    const H = 30;
    const cols = 93;
    const pk = sample ? peaks(sample.buf, cols) : [];
    const dur = sample?.buf.duration ?? 1;
    const xOf = (t: number) => X0 + (t / dur) * W;
    const inRegion = (i: number) => {
      if (!sample) return false;
      const t = ((i + 0.5) / cols) * dur;
      return t >= sample.start && t <= sample.end;
    };

    return (
      <g>
        <rect x={SCREEN.bezel.x} y={SCREEN.bezel.y} width={SCREEN.bezel.w} height={SCREEN.bezel.h} rx={SCREEN.bezel.rx} fill={SCREEN.bezel.fill} />
        <rect x={SCREEN.face.x} y={SCREEN.face.y} width={SCREEN.face.w} height={SCREEN.face.h} rx={SCREEN.face.rx} fill={SCREEN.face.fill} />
        {tabs.map((label, i) => {
          const x = SCREEN.tab.x0 + i * SCREEN.tab.dx;
          return (
            <g key={`t${i}`}>
              <rect x={x} y={SCREEN.tab.y} width={SCREEN.tab.w} height={SCREEN.tab.h} rx={SCREEN.tab.rx} fill={i === activeTab ? SCREEN.tab.activeBg : 'none'} stroke={i === activeTab ? '#7FE08A' : 'none'} strokeWidth={0.6} />
              <text x={x + SCREEN.tab.w / 2} y={SCREEN.tab.textY} textAnchor="middle" fill={SCREEN.tab.fill} fontFamily="ui-monospace, monospace" fontSize={SCREEN.tab.size}>
                {label}
              </text>
            </g>
          );
        })}
        <text x={SCREEN.title.x} y={SCREEN.title.y} fill={SCREEN.title.fill} fontFamily="ui-monospace, monospace" fontSize={8}>
          {title}
        </text>
        {page === 'fxsel' &&
          [-2, -1, 0, 1, 2].map((o) => {
            const f = KNOB_FX_LIST[fxBrowse + o];
            if (!f) return null;
            const y = 152 + (o + 2) * 11;
            const cur = o === 0;
            return (
              <g key={`fx${o}`}>
                {cur && <rect x={X0 - 3} y={y - 8.5} width={W + 6} height={11} rx={1.5} fill="#E8C93A" />}
                <text x={X0} y={y} fill={cur ? '#0C130F' : '#E8C93A'} opacity={cur ? 1 : 0.6} fontFamily="ui-monospace, monospace" fontSize={8}>
                  {`${fxBrowse + o + 1 < 10 ? ' ' : ''}${fxBrowse + o + 1} ${f.name}${fxBrowse + o === fxIdx ? '  ●' : ''}`}
                </text>
              </g>
            );
          })}
        {page !== 'seq' && page !== 'fxsel' &&
          pk.map((p, i) => {
            const h = Math.max(1, p * H);
            return (
              <rect key={`w${i}`} x={X0 + i * (W / cols)} y={CY - h} width={W / cols - 0.6} height={h * 2} fill={SCREEN.wave.fill} opacity={inRegion(i) ? 0.95 : 0.25} />
            );
          })}
        {page === 'edit' && sample && !chopOn && (
          <>
            <line x1={xOf(sample.start)} x2={xOf(sample.start)} y1={CY - H - 4} y2={CY + H + 4} stroke="#7FE08A" strokeWidth={1.4} />
            <line x1={xOf(sample.end)} x2={xOf(sample.end)} y1={CY - H - 4} y2={CY + H + 4} stroke="#7FE08A" strokeWidth={1.4} />
          </>
        )}
        {page === 'edit' && chopOn &&
          slices.map((t, i) => (
            <g key={`s${i}`}>
              <line x1={xOf(t)} x2={xOf(t)} y1={CY - H - 4} y2={CY + H + 4} stroke={i === curSlice ? '#7FE08A' : '#FFFFFF'} strokeWidth={i === curSlice ? 1.4 : 0.8} />
              <text x={xOf(t) + 1.5} y={CY - H - 1} fill="#FFFFFF" fontSize={5.5} fontFamily="ui-monospace, monospace">
                {i + 1}
              </text>
            </g>
          ))}
        {playhead !== null && page !== 'seq' && page !== 'fxsel' && (
          <line x1={X0 + playhead * W} x2={X0 + playhead * W} y1={CY - H - 4} y2={CY + H + 4} stroke="#E2483F" strokeWidth={1.2} />
        )}
        {page === 'seq' && (
          <g>
            {Array.from({ length: totalSteps }, (_, i) => {
              const x = X0 + (i % 16) * 11.6;
              const y = 150 + Math.floor(i / 16) * 32;
              const has = events.some((e) => e.step === i);
              const now = playing !== 'off' && playing !== 'countin' && seqStep === i;
              return (
                <rect key={`q${i}`} x={x} y={y} width={9} height={22} rx={1.5} fill={now ? '#E2483F' : has ? '#E8C93A' : '#22302A'} stroke={i % 4 === 0 ? '#5B7A63' : 'none'} strokeWidth={0.6} />
              );
            })}
          </g>
        )}
        {bots.map((label, i) => (
          <text key={`b${i}`} x={SCREEN.bot.x0 + i * SCREEN.bot.dx + SCREEN.tab.w / 2} y={SCREEN.bot.y} textAnchor="middle" fill={activeKnob === `k${i + 1}` ? '#FFFFFF' : SCREEN.bot.fill} fontFamily="ui-monospace, monospace" fontSize={SCREEN.bot.size}>
            {label}
          </text>
        ))}
      </g>
    );
  }, [activeKnob, chopOn, chopType, curSlice, events, fx, fxBrowse, fxBypass, fxIdx, fxNote, held, knobFxOn, lev16On, levType, page, playhead, playing, sample, scale, seqArmed, seqStep, shift, slices, tab, thresh, totalSteps]);

  /* ───────────────────────── 版面 ───────────────────────── */

  const current = MISSIONS.find((m) => !done.has(m.id)) ?? null;
  const litAll = new Set(lit);
  for (const h of held) litAll.add(h);
  if (seqArmed) litAll.add('qrec');
  if (playing === 'play' || playing === 'rec') litAll.add('play');
  if (playing === 'rec' || playing === 'countin') litAll.add('qrec');
  if (chopOn) litAll.add('chop');
  if (page === 'edit') litAll.add('sample');
  if (page === 'seq') litAll.add('seq');
  if (knobFxOn || page === 'fxsel') litAll.add('knobfx');
  if (lev16On) litAll.add('lev16');
  if (page === 'fxsel') for (const p of fxPads) litAll.add(`p${p}`);

  const knobName =
    activeKnob &&
    (activeKnob === 'enc' ? 'ENCODER' : `${shift ? 'SHIFT + ' : ''}${activeKnob.toUpperCase()}`);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 split:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] split:gap-7">
      <div className="sticky top-[54px] z-20 -mx-[14px] border-b border-[#2C3036] bg-stage-2 px-[14px] pb-3 pt-2 split:top-[68px] split:mx-0 split:rounded-[14px] split:border split:p-4">
        <div
          ref={panelRef}
          className="sim-panel mx-auto w-full max-w-[calc(46svh*0.875)] touch-none select-none split:max-w-[calc((100svh-190px)*0.875)]"
          onContextMenu={(e) => e.preventDefault()}
        >
          <MpcPanel
            knobAngles={knobAngle}
            targets={current?.targets ?? []}
            shift={shift}
            onControl={onControl}
            lit={litAll}
            screenNode={screenNode}
            sequence
          />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="label-mono min-w-0 flex-1 truncate text-[#8D9299]">
            {held.has('lev16')
              ? '16 LEVELS 按住中：另一指轉 ENCODER 選音階（滑鼠：直接滾滾輪）'
              : knobName
              ? `${knobName}：繞圈拖、滾輪或 − ＋${activeKnob === 'enc' ? '，點一下是按下' : ''}`
              : shiftHeld
                ? 'SHIFT 按住中：另一隻手指按第二個鍵'
                : shiftLatch
                  ? 'SHIFT 鎖住一次：下一個動作做完自動放開'
                  : eraseHeld
                    ? 'ERASE 按住中：按 pad 刪掉它的音'
                    : '一指按住 SHIFT，另一指按鍵'}
          </span>
          <button
            type="button"
            aria-label="旋鈕往左"
            disabled={!activeKnob}
            onClick={() => activeKnob && turn(activeKnob, activeKnob === 'enc' ? -0.04 : -0.03, shift)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#3A3F46] text-lg text-white disabled:opacity-30"
          >
            −
          </button>
          <button
            type="button"
            aria-label="旋鈕往右"
            disabled={!activeKnob}
            onClick={() => activeKnob && turn(activeKnob, activeKnob === 'enc' ? 0.04 : 0.03, shift)}
            className="grid h-10 w-10 place-items-center rounded-full border border-[#3A3F46] text-lg text-white disabled:opacity-30"
          >
            ＋
          </button>
        </div>
        {flash && <p className="mt-2 rounded-lg bg-[#2A2F35] px-3 py-2 text-[13px] text-[#E7E5E0]">{flash}</p>}
      </div>

      <div className="space-y-4">
        <section className="rounded-[14px] bg-paper px-[18px] py-5 text-ink">
          <p className="label-mono font-bold text-akai">
            練習任務 · {done.size} / {MISSIONS.length}
          </p>
          {current ? (
            <>
              <h2 className="mt-1 text-[20px] font-bold leading-snug">{current.title}</h2>
              <div className="mt-2">
                <PressRecipe targets={current.targets} shift={current.shift} tone="light" />
              </div>
              <p className="mt-2 text-[15px] leading-[1.7]">{current.hint}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {current.lesson && (
                  <Link href={current.lesson.href} className="label-mono rounded-full border border-rule px-3 py-[6px] hover:border-ink">
                    完整課程 {current.lesson.label} →
                  </Link>
                )}
                <button type="button" onClick={() => mark(current.id)} className="label-mono rounded-full border border-rule px-3 py-[6px] text-muted hover:border-ink">
                  跳過這一項
                </button>
              </div>
            </>
          ) : (
            <p className="mt-2 text-[15px] leading-[1.7]">全部做完了。接下來把同樣的流程在實機上做一次，從課程 2-1 開始。</p>
          )}

          <ol className="mt-5 grid grid-cols-1 gap-[6px] border-t border-rule pt-4 sm:grid-cols-2">
            {MISSIONS.map((m, i) => (
              <li key={m.id} className={`flex items-center gap-2 text-[13.5px] ${done.has(m.id) ? 'text-muted line-through' : m === current ? 'font-bold' : ''}`}>
                <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] ${done.has(m.id) ? 'bg-live text-white' : m === current ? 'bg-akai text-white' : 'bg-rule'}`}>
                  {done.has(m.id) ? '✓' : i + 1}
                </span>
                {m.title}
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-[14px] border border-[#2C3036] bg-stage-2 p-[18px]">
          <h2 className="chan label-mono font-bold text-white">載入你自己的音樂</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#B7BDC4]">
            檔案只在你的瀏覽器裡處理，不會上傳。放進來之後在 PAD 9，就可以練修剪、變調、切片。
          </p>
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 border-2 border-akai bg-akai px-4 py-[10px] text-sm font-bold text-white hover:bg-transparent">
            載入音檔
            <input type="file" accept="audio/*" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
          </label>
          {loadErr && <p className="mt-2 text-sm text-akai">{loadErr}</p>}
          <p className="mt-3 text-[13px] leading-relaxed text-[#8D9299]">
            只練習用。別人的音樂拿去發表前，先看{' '}
            <Link href="/learn/s2/sampling-copyright-basics" className="underline hover:text-white">
              2-2 這段素材可以用嗎
            </Link>
            。
          </p>
        </section>

        <section className="rounded-[14px] border border-[#2C3036] p-[18px] text-[13px] leading-relaxed text-[#8D9299]">
          <h2 className="label-mono text-[#B7BDC4]">模擬器跟實機哪裡不一樣</h2>
          <ul className="mt-2 space-y-1">
            <li>· 按鍵位置、螢幕上下排標籤、Chop 的五種切法依官方手冊 v1.4.0 與本站課程。</li>
            <li>· SHIFT、ERASE 跟實機一樣要按住：手機用兩隻手指；電腦按住鍵盤 Shift，或快速點一下 SHIFT 鎖住一次。</li>
            <li>· Threshold 的切點是網頁自己算的，位置不會跟實機一模一樣。</li>
            <li>· Knob FX 的 28 種效果名稱與 K1–K3 參數名稱照手冊；聲音只做了 Delay、三種 Filter、三種 Reverb、Tube Drive、Soft Clipper、Pumper、Auto-Pan，SHIFT 那排參數沒做聲音。模擬器預設 16 顆 pad 都套。</li>
            <li>· 16 LEVELS 的三種類型、19 種音階、PAD 4 是原音高照手冊；音階的音程是一般樂理定義，手冊沒列。</li>
            <li>· ERASE 只做了「按住 ERASE＋pad 刪掉那顆 pad 的音」；Loop、Fine、Warp、Reso、Pad FX、Flex Beat 還沒做。</li>
            <li>· 聲音是瀏覽器合成的，不是機器的原廠音色。</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
