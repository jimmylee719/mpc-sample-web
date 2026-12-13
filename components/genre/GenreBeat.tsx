'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PADS } from '@/components/site/PlayablePads';
import type { BeatVoice, GenrePattern } from '@/content/genres/patterns';

/**
 * 曲風鼓點格：按播放就聽到這個曲風的骨架，點格子可以改。
 * 跟機器的 Step Edit 一樣是十六格一小節；聲音是瀏覽器合成的示意，不是原廠音色。
 */

const VOICE_PAD: Record<BeatVoice, number> = { kick: 0, snare: 1, hat: 2, open: 3, clap: 4, rim: 5, tom: 6 };

export function GenreBeat({ pattern, min, max }: { pattern: GenrePattern; min: number; max: number }) {
  const [grid, setGrid] = useState(() => pattern.rows.map((r) => [...r.steps].map((c) => c === 'x')));
  const [bpm, setBpm] = useState(pattern.bpm);
  const [swing, setSwing] = useState(pattern.swing);
  const [step, setStep] = useState(-1);
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const outRef = useRef<GainNode | null>(null);
  const st = useRef({ next: 0, t0: 0, timer: 0 });
  const live = useRef({ grid, bpm, swing });
  live.current = { grid, bpm, swing };

  const stop = useCallback(() => {
    window.clearInterval(st.current.timer);
    setOn(false);
    setStep(-1);
  }, []);

  const start = useCallback(() => {
    try {
      if (!ctxRef.current) {
        const Ctx =
          window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const g = ctx.createGain();
        g.gain.value = 0.8;
        const comp = ctx.createDynamicsCompressor();
        g.connect(comp).connect(ctx.destination);
        ctxRef.current = ctx;
        outRef.current = g;
      }
    } catch {
      return;
    }
    const ctx = ctxRef.current!;
    void ctx.resume();
    st.current.next = 0;
    st.current.t0 = ctx.currentTime + 0.08;
    let tNext = st.current.t0;
    const tick = () => {
      const { grid: gr, bpm: b, swing: sw } = live.current;
      const six = 60 / b / 4;
      while (tNext < ctx.currentTime + 0.12) {
        const i = st.current.next % 16;
        const at = tNext + (i % 2 === 1 ? (sw / 100) * six * 0.6 : 0);
        gr.forEach((row, r) => {
          if (!row[i]) return;
          const v = pattern.rows[r]!.voice;
          const vel = v === 'hat' ? (i % 4 === 0 ? 0.6 : 0.35) : 0.9;
          PADS[VOICE_PAD[v]]!.voice(ctx, at, vel, outRef.current!);
        });
        const shown = i;
        window.setTimeout(() => setStep(shown), Math.max(0, (at - ctx.currentTime) * 1000));
        st.current.next++;
        tNext += six;
      }
    };
    st.current.timer = window.setInterval(tick, 25);
    tick();
    setOn(true);
  }, [pattern.rows]);

  useEffect(() => () => window.clearInterval(st.current.timer), []);

  const toggle = (r: number, i: number) =>
    setGrid((g) => g.map((row, ri) => (ri === r ? row.map((v, ii) => (ii === i ? !v : v)) : row)));

  return (
    <div className="rounded-[12px] border border-[#2C3036] bg-stage-2 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => (on ? stop() : start())}
          className={`border-2 px-4 py-2 text-sm font-bold ${on ? 'border-white text-white' : 'border-akai bg-akai text-white'}`}
        >
          {on ? '■ 停止' : '▶ 播放這個節奏'}
        </button>
        <label className="label-mono flex items-center gap-2 text-[#B7BDC4]">
          BPM {bpm}
          <input type="range" min={min} max={max} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-24 accent-[#D6342C]" />
        </label>
        <label className="label-mono flex items-center gap-2 text-[#B7BDC4]">
          SWING {swing}
          <input type="range" min={0} max={70} value={swing} onChange={(e) => setSwing(Number(e.target.value))} className="w-20 accent-[#D6342C]" />
        </label>
      </div>

      <div className="mt-3">
        <table className="w-full table-fixed border-separate border-spacing-[2px] sm:border-spacing-[3px]">
          <thead>
            <tr>
              <th className="w-[52px] sm:w-[72px]" />
              {Array.from({ length: 16 }, (_, i) => (
                <th key={i} className={`font-mono text-[9px] font-normal ${i % 4 === 0 ? 'text-[#B7BDC4]' : 'text-[#4A5058]'}`}>
                  {i % 4 === 0 ? i / 4 + 1 : '·'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pattern.rows.map((row, r) => (
              <tr key={row.label}>
                <th scope="row" className="w-[52px] truncate pr-1 text-left text-[10px] font-normal text-[#B7BDC4] sm:w-[72px] sm:text-[11px]">
                  {row.label}
                </th>
                {grid[r]!.map((v, i) => (
                  <td key={i} className="p-0">
                    <button
                      type="button"
                      aria-label={`${row.label} 第 ${i + 1} 格${v ? '（有）' : ''}`}
                      aria-pressed={v}
                      onClick={() => toggle(r, i)}
                      className={`block h-7 w-full rounded-[3px] ${
                        v ? 'bg-[#E8C93A]' : i % 4 === 0 ? 'bg-[#2E343B]' : 'bg-[#23282E]'
                      } ${step === i ? 'outline outline-2 outline-akai' : ''}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-[#8D9299]">
        一格是十六分音符，上面的 1–4 是拍子。點格子可以改，改完直接聽。
        {pattern.note && ` ${pattern.note}`}
        在機器上要排成這樣，可以用 Step Edit 一格一格放，或 SEQ RECORD 即時敲。
      </p>
    </div>
  );
}
