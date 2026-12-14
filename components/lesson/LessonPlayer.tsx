'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import type { ControlId } from '@/types/lesson';
import { PAD_NUMBERS } from '@/types/lesson';
import type { Lesson } from '@/types/lesson';
import { MpcPanel, pressOrder } from '@/components/mpc/MpcPanel';
import { labelFor } from '@/components/mpc/key-alias';
import { needsRearView } from '@/components/mpc/panel-layout';
import { ChapterRail } from './ChapterRail';
import { NoteBox } from './NoteBox';
import { AudioClip } from './AudioClip';
import { SayText } from './SayText';
import { PressRecipe } from './PressRecipe';

const STORAGE_PREFIX = 'mpc-sample:progress:';
const HANDS_KEY = 'mpc-sample:hands';

/** 點到的控制項算不算這一步要按的那顆（'pads' 是 16 顆任一顆） */
function matches(id: ControlId, want: ControlId): boolean {
  if (want === 'pads') return /^p\d+$/.test(id);
  return id === want;
}

/** 重新觸發一次 CSS 動畫：拿掉 class、強迫重算、再加回去 */
function replay(el: Element | null, cls: string) {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).getBoundingClientRect();
  el.classList.add(cls);
}

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const [i, setI] = useState(0);
  // 進度讀回來之前絕對不能寫入，否則會先把舊進度蓋成 0，讀回功能等於沒有
  const [restored, setRestored] = useState(false);
  const total = lesson.steps.length;
  const step = lesson.steps[i] ?? lesson.steps[0]!;

  // 讀回上次進度。放在 effect 裡是為了讓伺服器產出的 HTML 永遠是第 1 步，
  // 避免 hydration 對不起來。
  useEffect(() => {
    // 網址帶 ?step=12 的話優先用它。
    // 這是給老師用的：可以把「第 12 步」直接丟給學生，而不是叫他自己按 11 次。
    const fromUrl = Number.parseInt(
      new URLSearchParams(window.location.search).get('step') ?? '',
      10,
    );
    if (Number.isInteger(fromUrl) && fromUrl >= 1 && fromUrl <= total) {
      setI(fromUrl - 1);
      setRestored(true);
      return;
    }

    try {
      const saved = window.localStorage.getItem(STORAGE_PREFIX + lesson.id);
      const n = saved === null ? 0 : Number.parseInt(saved, 10);
      if (Number.isInteger(n) && n >= 0 && n < total) setI(n);
    } catch {
      // localStorage 被關掉就當作沒有進度，不影響上課
    } finally {
      setRestored(true);
    }
  }, [lesson.id, total]);

  // 讓網址跟著目前步驟走，複製網址就等於複製到這一步
  useEffect(() => {
    if (!restored) return;
    const url = i === 0 ? window.location.pathname : `${window.location.pathname}?step=${i + 1}`;
    window.history.replaceState(null, '', url);
  }, [restored, i]);

  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + lesson.id, String(i));
    } catch {
      // 同上
    }
  }, [restored, lesson.id, i]);

  // 自動播放：像看示範影片一樣一步一步往下走，手可以空出來操作機器
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!auto) return;
    if (i >= total - 1) {
      setAuto(false);
      return;
    }
    const id = window.setTimeout(() => setI((c) => Math.min(total - 1, c + 1)), 5200);
    return () => window.clearTimeout(id);
  }, [auto, i, total]);

  // ── 跟著按：在面板上按亮綠燈的鍵才會進下一步，像在真機上操作 ──
  const [hands, setHands] = useState(true);
  const [pressed, setPressed] = useState<ControlId[]>([]);
  const [nope, setNope] = useState(false);
  const [okTick, setOkTick] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(HANDS_KEY) === '0') setHands(false);
    } catch {
      // 讀不到就用預設
    }
  }, []);
  const toggleHands = useCallback(() => {
    setHands((h) => {
      try {
        window.localStorage.setItem(HANDS_KEY, h ? '0' : '1');
      } catch {
        // 同上
      }
      return !h;
    });
  }, []);

  // 換步驟就重來
  useEffect(() => {
    setPressed([]);
    setNope(false);
    window.clearTimeout(advanceTimer.current);
  }, [i]);
  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  const order = useMemo(() => pressOrder(step.targets, !!step.shift), [step.targets, step.shift]);
  const nextWant = order.find((t) => !pressed.includes(t));

  const go = useCallback(
    (delta: number) => setI((cur) => Math.min(total - 1, Math.max(0, cur + delta))),
    [total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  // 每一段章節的完成比例
  const progress = useMemo(
    () =>
      lesson.chapters.map((_, ci) => {
        const totalInCh = lesson.steps.filter((s) => s.ch === ci).length;
        if (totalInCh === 0) return 0;
        const done = lesson.steps.slice(0, i + 1).filter((s) => s.ch === ci).length;
        return done / totalInCh;
      }),
    [lesson.chapters, lesson.steps, i],
  );

  // 每一段的第一步在哪，點章節條就跳過去
  const chapterStart = useMemo(() => {
    const map = new Map<number, number>();
    lesson.steps.forEach((s, idx) => {
      if (!map.has(s.ch)) map.set(s.ch, idx);
    });
    return map;
  }, [lesson.steps]);

  const jumpToChapter = useCallback(
    (ci: number) => {
      const target = chapterStart.get(ci);
      if (target !== undefined) setI(target);
    },
    [chapterStart],
  );

  const onPanelControl = useCallback(
    (id: ControlId, e: React.PointerEvent | React.KeyboardEvent) => {
      replay(e.currentTarget as Element, 'tapfx');
      if (!nextWant) return; // 這一步沒有要按的，或已經按完
      if (matches(id, nextWant)) {
        const done = [...pressed, nextWant];
        setPressed(done);
        setNope(false);
        if (done.length === order.length) {
          setOkTick((t) => t + 1);
          replay(stageRef.current, 'panel-ok');
          if (i < total - 1) {
            advanceTimer.current = window.setTimeout(() => go(1), 720);
          }
        }
        return;
      }
      // 已經按過的鍵再按一次不算錯
      if (pressed.some((t) => matches(id, t))) return;
      setNope(true);
      replay(stageRef.current, 'panel-nope');
    },
    [nextWant, pressed, order.length, i, total, go],
  );

  // 已經按對的鍵點亮成黃色
  const litSet = useMemo(() => {
    const out = new Set<string>();
    for (const t of pressed) {
      if (t === 'pads') for (const n of PAD_NUMBERS) out.add(`p${n}`);
      else out.add(t);
    }
    return out;
  }, [pressed]);

  const isRear = needsRearView(step.targets);
  // 跟著按時只讓「下一顆」發綠光，一次只看一顆最清楚
  const panelTargets: ControlId[] = hands
    ? nextWant
      ? [nextWant]
      : []
    : step.targets;

  const navBtn =
    'grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#3A3F46] text-lg text-white transition-colors hover:border-akai disabled:opacity-30';

  return (
    <div className="grid items-start gap-[18px] split:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] split:gap-[26px]">
      {/*
        深色舞台：機器。手機上也釘在頂端（只縮小面板），
        這樣捲動文字、按下一步時，機器永遠在眼前，不用上下來回找。
      */}
      <div ref={stageRef} className="sticky top-[54px] z-20 -mx-[14px] border-b border-[#2C3036] bg-stage-2 px-[14px] pb-[10px] pt-2 split:top-[68px] split:mx-0 split:rounded-[14px] split:border split:p-4 split:pb-[12px]">
        <div className="relative mx-auto w-full max-w-[calc(42svh*0.875)] split:max-w-[calc((100svh-170px)*0.875)]">
          <MpcPanel
            targets={panelTargets}
            shift={hands ? !!step.shift && pressed.includes('shift') : step.shift}
            screen={step.screen}
            view={isRear ? 'rear' : 'front'}
            sequence={!hands}
            onControl={hands ? onPanelControl : undefined}
            lit={hands ? litSet : undefined}
          />
          {okTick > 0 && (
            <span
              key={okTick}
              aria-hidden
              className="ok-chip pointer-events-none absolute left-1/2 top-[38%] rounded-full bg-live px-4 py-[6px] text-sm font-bold text-[#06210F] shadow-lg"
            >
              ✓ {i === total - 1 ? '完成！' : '對了'}
            </span>
          )}
        </div>

        {hands && (
          <p className="mt-2 text-center text-[12.5px] leading-snug text-[#B9BEC4]" aria-live="polite">
            {nextWant ? (
              nope ? (
                <span className="text-[#FF8A80]">
                  不是這顆。要按亮綠燈的 <b className="text-white">{nextWant === 'shift' && step.shift ? 'SHIFT（按住）' : labelFor(nextWant)}</b>
                </span>
              ) : (
                <>
                  <span className="next-blink mr-1 text-live">●</span>
                  在面板上按亮綠燈的 <b className="text-white">{nextWant === 'shift' && step.shift ? 'SHIFT（按住）' : labelFor(nextWant)}</b>
                  {order.length > 1 && (
                    <span className="ml-1 font-mono text-[11px] text-[#6B7178]">
                      {pressed.length + 1}/{order.length}
                    </span>
                  )}
                </>
              )
            ) : order.length === 0 ? (
              <>這一步不用按鍵，看完按「下一步」</>
            ) : (
              <span className="text-live">✓ 按對了{i === total - 1 ? '，整課完成' : '，進下一步…'}</span>
            )}
          </p>
        )}

        <div className="mt-2 flex items-center gap-2 split:mt-3">
          <button type="button" onClick={() => go(-1)} disabled={i === 0} aria-label="上一步" className={`${navBtn} split:hidden`}>
            ←
          </button>
          <div className="min-w-0 flex-1">
            <PressRecipe targets={step.targets} shift={step.shift} />
            <p className="mt-[2px] font-mono text-[9.5px] uppercase tracking-[.14em] text-[#6B7178]">
              {isRear ? '背面 I/O · REAR PANEL' : 'TOP PANEL'} · STEP {i + 1}/{total}
            </p>
          </div>
          <button type="button" onClick={() => go(1)} disabled={i === total - 1} aria-label="下一步" className={`${navBtn} split:hidden bg-akai border-akai`}>
            →
          </button>
        </div>
      </div>

      {/* 淺色紙頁：教學文字 */}
      <div className="rounded-[14px] bg-paper px-[18px] py-5 text-ink split:px-[26px] split:pt-[26px] split:pb-[30px]">
        <ChapterRail
          chapters={lesson.chapters}
          progress={progress}
          activeIndex={step.ch}
          onJump={jumpToChapter}
        />

        <div aria-live="polite">
          <p className="label-mono font-bold text-akai">
            第 {step.ch + 1} 段 · {lesson.chapters[step.ch]}
            <span className="ml-2 font-normal text-muted">
              STEP {String(i + 1).padStart(2, '0')} / {total}
            </span>
          </p>

          {/* say 是我們自己寫的 typed data，唯一允許的標記是 <b> */}
          <div key={i} className="step-in">
          <SayText html={step.say} className="say my-3 block" />

          <div className="grid gap-2 text-[13.5px] leading-relaxed sm:grid-cols-2">
            <p className="rounded-lg bg-[#0C130F] px-3 py-2 font-mono text-[12px] text-[#E8C93A]">
              <span className="mr-2 text-[10px] tracking-[.14em] text-[#7E8A80]">螢幕</span>
              {step.screen.t1 || '—'}
            </p>
            {step.hear !== '—' && (
              <p className="rounded-lg border border-rule px-3 py-2">
                <span className="label-mono mr-2 text-muted">聽到</span>
                {step.hear}
              </p>
            )}
          </div>

          {step.audio && <AudioClip path={step.audio} />}
          {step.note && <NoteBox note={step.note} />}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-[9px]">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={i === 0}
            className="hidden border-2 border-ink px-[18px] py-[10px] text-sm font-semibold transition-colors hover:bg-ink hover:text-paper disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink split:inline-block"
          >
            ← 上一步
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={i === total - 1}
            className="border-2 border-ink bg-ink px-[18px] py-[10px] text-sm font-semibold text-paper transition-colors hover:border-akai hover:bg-akai disabled:cursor-default disabled:opacity-30"
          >
            {i === total - 1 ? '已完成' : '下一步 →'}
          </button>
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            aria-pressed={auto}
            className={`border-2 px-[14px] py-[10px] text-sm font-semibold transition-colors ${
              auto ? 'border-akai bg-akai text-white' : 'border-rule text-ink hover:border-ink'
            }`}
          >
            {auto ? '❚❚ 暫停示範' : '▶ 自動示範'}
          </button>
          <button
            type="button"
            onClick={toggleHands}
            aria-pressed={hands}
            title="開著時，要在面板上按對鍵才會進下一步"
            className={`border-2 px-[14px] py-[10px] text-sm font-semibold transition-colors ${
              hands ? 'border-live bg-live text-[#06210F]' : 'border-rule text-ink hover:border-ink'
            }`}
          >
            {hands ? '✋ 跟著按：開' : '✋ 跟著按：關'}
          </button>
          <span className="ml-auto hidden font-mono text-[9.5px] tracking-[.1em] text-muted split:inline">← → 方向鍵</span>
        </div>

        {i === total - 1 && (
          <div className="mt-[34px] border-t border-rule pt-4">
            <h2 className="label-mono mb-[10px] text-muted">做完了嗎？自己對一次</h2>
            <ul className="space-y-2">
              {lesson.checkpoints.map((c) => (
                <li key={c} className="flex gap-3 text-sm leading-relaxed">
                  <span aria-hidden className="text-akai">
                    ✓
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
