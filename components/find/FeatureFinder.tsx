'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type React from 'react';
import type { ControlId } from '@/types/lesson';
import { MpcPanel } from '@/components/mpc/MpcPanel';
import { labelFor } from '@/components/mpc/key-alias';
import { LEVEL } from '@/components/lesson/LessonMap';

export interface FinderLesson {
  id: string;
  href: string;
  title: string;
  season: number;
  index: number;
  chapters: string[];
}

export interface FinderStep {
  /** lessons 陣列的索引 */
  l: number;
  /** 第幾步（從 1 起算） */
  n: number;
  ch: number;
  say: string;
  keys: string[];
  keyText: string;
  scr: string;
}

/** 常見的「我想做…」。q 是任一個詞出現就算 */
const TASKS: { label: string; q: string[] }[] = [
  { label: '錄一段聲音', q: ['錄音', 'SAMPLE REC', 'REC'] },
  { label: '錄手機／電腦的聲音', q: ['手機', 'USB-C', '電腦'] },
  { label: '修頭修尾', q: ['修剪', 'Trim', 'Start', 'End'] },
  { label: '把樣本切片', q: ['Chop', '切'] },
  { label: '調音高', q: ['Tune', '音高'] },
  { label: '濾波', q: ['濾波', 'Filter', 'Cutoff'] },
  { label: '錄鼓點序列', q: ['序列', 'SEQ', 'Quantize'] },
  { label: '連打 Note Repeat', q: ['NOTE REPEAT', 'Note Repeat'] },
  { label: '16 Levels 彈旋律', q: ['16 LEVELS', '16 Levels'] },
  { label: 'Resample 疊層', q: ['Resample', 'RESAMPLE'] },
  { label: '加效果', q: ['FX', '效果'] },
  { label: '排成一首歌', q: ['Song'] },
  { label: '存檔與備份', q: ['存檔', 'Save', '備份'] },
  { label: '韌體更新', q: ['韌體', 'Firmware'] },
  { label: '消音 Mute', q: ['MUTE', 'Mute'] },
  { label: '同步外部設備', q: ['MIDI', '同步', 'SYNC'] },
];

type Level = 0 | 1 | 2 | 3;
const LEVEL_FILTER: { v: Level; label: string; seasons: number[] }[] = [
  { v: 0, label: '全部', seasons: [1, 2, 3, 4, 5] },
  { v: 1, label: '初階', seasons: [1, 2] },
  { v: 2, label: '中階', seasons: [3] },
  { v: 3, label: '進階', seasons: [4, 5] },
];

const MAX_LESSONS = 14;
const MAX_STEPS_PER_LESSON = 3;

function usesKey(step: FinderStep, id: string): boolean {
  if (step.keys.includes(id)) return true;
  return /^p\d+$/.test(id) && step.keys.includes('pads');
}

export function FeatureFinder({ lessons, steps }: { lessons: FinderLesson[]; steps: FinderStep[] }) {
  const [text, setText] = useState('');
  const [task, setTask] = useState<number | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [rear, setRear] = useState(false);
  const [level, setLevel] = useState<Level>(0);

  const terms = useMemo(() => {
    if (task !== null) return { any: TASKS[task]!.q.map((t) => t.toLowerCase()), all: [] as string[] };
    const all = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return { any: [] as string[], all };
  }, [text, task]);

  const active = key !== null || terms.any.length > 0 || terms.all.length > 0;

  const groups = useMemo(() => {
    if (!active) return [];
    const seasons = LEVEL_FILTER[level]!.seasons;
    const byLesson = new Map<number, { score: number; hits: FinderStep[] }>();
    for (const s of steps) {
      const lesson = lessons[s.l]!;
      if (!seasons.includes(lesson.season)) continue;
      if (key !== null && !usesKey(s, key)) continue;
      const head = `${lesson.title} ${lesson.chapters[s.ch] ?? ''}`.toLowerCase();
      const hay = `${s.say} ${s.keyText} ${s.scr}`.toLowerCase();
      let score = 1;
      if (terms.all.length) {
        if (!terms.all.every((t) => hay.includes(t) || head.includes(t))) continue;
        score += terms.all.filter((t) => head.includes(t)).length * 3;
      }
      if (terms.any.length) {
        const inHay = terms.any.filter((t) => hay.includes(t)).length;
        const inHead = terms.any.filter((t) => head.includes(t)).length;
        if (inHay + inHead === 0) continue;
        score += inHay + inHead * 3;
      }
      const g = byLesson.get(s.l) ?? { score: 0, hits: [] };
      g.score += score;
      g.hits.push(s);
      byLesson.set(s.l, g);
    }
    return [...byLesson.entries()]
      .sort((a, b) => b[1].score - a[1].score || a[0] - b[0])
      .slice(0, MAX_LESSONS)
      .map(([l, g]) => ({ lesson: lessons[l]!, hits: g.hits }));
  }, [active, steps, lessons, key, terms, level]);

  const onControl = (id: ControlId, e: React.PointerEvent | React.KeyboardEvent) => {
    const el = e.currentTarget as Element;
    el.classList.remove('tapfx');
    void (el as HTMLElement).getBoundingClientRect();
    el.classList.add('tapfx');
    setKey((k) => (k === id ? null : id));
  };

  const chip = (on: boolean) =>
    `rounded-full border px-3 py-[6px] text-[13px] transition-colors ${
      on ? 'border-akai bg-akai text-white' : 'border-[#3A3F46] text-[#C9CDD2] hover:border-white'
    }`;

  return (
    <div className="grid items-start gap-[18px] split:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] split:gap-[26px]">
      {/* 左：可以按的面板 */}
      <div className="order-2 rounded-[14px] border border-[#2C3036] bg-stage-2 p-3 split:order-none split:sticky split:top-[68px] split:p-4">
        <p className="label-mono mb-2 text-[#8D9299]">按面板上的鍵，看哪幾課教它</p>
        <div className="mx-auto w-full max-w-[calc(34svh*0.875)] split:max-w-[calc(46svh*0.875)]">
          <MpcPanel
            targets={key ? [key as ControlId] : []}
            view={rear ? 'rear' : 'front'}
            onControl={onControl}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" className={chip(rear)} onClick={() => setRear((r) => !r)}>
            {rear ? '看上面板' : '看背面接口'}
          </button>
          {key && (
            <button type="button" className={chip(true)} onClick={() => setKey(null)}>
              {labelFor(key as ControlId)} ✕
            </button>
          )}
        </div>
      </div>

      {/* 右：文字搜尋與結果（手機上排在面板前面） */}
      <div className="order-1 split:order-none">
        <label className="block">
          <span className="sr-only">輸入你想做的事</span>
          <input
            type="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setTask(null);
            }}
            placeholder="例如：切片、Resample、手機錄音、Swing"
            className="w-full rounded-[10px] border border-[#3A3F46] bg-stage-2 px-4 py-3 text-[16px] text-white placeholder:text-[#6B7178] focus:border-akai focus:outline-none"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-2" aria-label="常見的事">
          {TASKS.map((t, idx) => (
            <button
              key={t.label}
              type="button"
              aria-pressed={task === idx}
              className={chip(task === idx)}
              onClick={() => {
                setTask(task === idx ? null : idx);
                setText('');
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2" aria-label="程度">
          <span className="label-mono text-[#6B7178]">程度</span>
          {LEVEL_FILTER.map((f) => (
            <button
              key={f.v}
              type="button"
              aria-pressed={level === f.v}
              className={chip(level === f.v)}
              onClick={() => setLevel(f.v)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-5" aria-live="polite">
          {!active ? (
            <p className="rounded-[12px] border border-dashed border-[#3A3F46] p-5 text-sm leading-relaxed text-[#8D9299]">
              選一個上面的常見任務，或在面板上按一顆鍵。
            </p>
          ) : groups.length === 0 ? (
            <p className="rounded-[12px] border border-dashed border-[#3A3F46] p-5 text-sm text-[#8D9299]">
              找不到。換個說法試試，或把程度改成「全部」。
            </p>
          ) : (
            <ul className="space-y-3">
              {groups.map(({ lesson, hits }, gi) => (
                <li
                  key={`${lesson.id}-${key}-${task}-${text}-${level}`}
                  className="reveal rounded-[12px] border border-[#2C3036] bg-stage-2 p-4"
                  style={{ '--d': gi } as React.CSSProperties}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`label-mono rounded-full px-[8px] py-[2px] ${LEVEL[lesson.season]?.tone ?? ''}`}>
                      {LEVEL[lesson.season]?.label}
                    </span>
                    <Link href={lesson.href} className="font-semibold text-white hover:text-akai">
                      {lesson.season}-{lesson.index} {lesson.title}
                    </Link>
                    <span className="label-mono text-[#6B7178]">{hits.length} 步相關</span>
                  </div>
                  <ol className="mt-2 space-y-1">
                    {hits.slice(0, MAX_STEPS_PER_LESSON).map((s) => (
                      <li key={s.n}>
                        <Link
                          href={`${lesson.href}?step=${s.n}`}
                          className="group flex gap-3 rounded-lg px-2 py-[6px] text-[14px] leading-relaxed text-[#C9CDD2] hover:bg-[#23272D]"
                        >
                          <span className="font-mono text-[11px] leading-[22px] text-akai">
                            {String(s.n).padStart(2, '0')}
                          </span>
                          <span className="min-w-0 flex-1">
                            {s.say}
                            {s.keyText && (
                              <span className="ml-2 font-mono text-[10.5px] tracking-[.08em] text-[#6B7178]">
                                {s.keyText}
                              </span>
                            )}
                          </span>
                          <span aria-hidden className="text-[#6B7178] group-hover:text-white">
                            →
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
