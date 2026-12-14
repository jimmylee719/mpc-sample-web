import type React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SEASONS, lessonsBySeason, lessonHref, lessons } from '@/content/lessons';
import { LessonMap, type SeasonSummary } from '@/components/lesson/LessonMap';
import { OfflineDownload } from '@/components/site/OfflineDownload';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumb, courseList } from '@/content/seo';
import { withShare } from '@/content/site';

export const metadata: Metadata = withShare({
  title: '課程地圖 — Akai 取樣機教學',
  description:
    '五個 Season、36 課的 MPC Sample 中文教學。從開機、取樣、切片、Resample 到 Song Mode 與上台演出，一課做完一個作品，每一步都寫清楚按哪個鍵。全程不需要電腦。',
});

const totalSteps = lessons.reduce((n, l) => n + l.steps.length, 0);

/** 只把前台真的用得到的欄位送進客戶端元件，不要整包課程資料都丟過去 */
const ROUTE = [
  { href: '/start', when: '第 1 天', title: '開箱與接線', what: '開機、充電、耳機、音量。五分鐘。' },
  { href: '/simulator', when: '機器還沒到也行', title: '網頁模擬器暖身', what: '在網頁上先按一輪：敲 pad、修頭尾、切片、錄一段。' },
  { href: '/learn/s1/play-the-factory-project', when: '第 1 週', title: 'Season 1 起步', what: '做出第一段自己錄、切、彈的循環。' },
  { href: '/learn/s2/record-external-audio', when: '第 2–3 週', title: 'Season 2 取樣工藝', what: '從手機、唱盤錄進來，修剪、濾波、三種切法。' },
  { href: '/learn/s3/single-kit-ceiling', when: '第 4–6 週', title: 'Season 3 編曲', what: '序列、Song 模式，做完一首歌並匯出。' },
  { href: '/learn/s4/four-effect-engines', when: '第 7–8 週', title: 'Season 4 聲音設計', what: '四種效果引擎，同一段素材做出五種面貌。' },
  { href: '/genre', when: '隨時翻', title: '曲風工廠', what: '24 種曲風的速度、鼓點格、pad 配置，按播放就聽得到。' },
  { href: '/learn/s5/performance-mindset', when: '第 9 週起', title: 'Season 5 現場演出', what: '同步、走位、10 分鐘 live set。' },
];

const seasons: SeasonSummary[] = SEASONS.map((season) => ({
  n: season.n,
  title: season.title,
  outcome: season.outcome,
  items: lessonsBySeason(season.n).map((l) => ({
    id: l.id,
    href: lessonHref(l),
    title: l.title,
    outcome: l.outcome,
    season: l.season,
    index: l.index,
    minutes: l.minutes,
    steps: l.steps.length,
    needsComputer: l.needsComputer,
  })),
}));

export default function LearnPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-[14px] pb-[60px] pt-[18px]">
      {/* 整份課程對搜尋引擎來說是一組免費線上課，逐課標出來 */}
      <JsonLd
        data={courseList(
          lessons.map((l) => ({
            name: `${l.season}-${l.index} ${l.title}`,
            description: `做完手上會有：${l.outcome}`,
            path: lessonHref(l),
            minutes: l.minutes,
          })),
        )}
      />
      <JsonLd
        data={breadcrumb([
          { name: '首頁', path: '/' },
          { name: '課程地圖', path: '/learn' },
        ])}
      />

      <header className="mb-6 border-b border-[#2C3036] pb-4">
        <p className="label-mono font-bold text-akai">
          LEARN · {SEASONS.length} 個 SEASON · {lessons.length} 課 · {totalSteps} 步
        </p>
        <h1 className="mt-[7px] text-[clamp(23px,4vw,34px)] leading-tight tracking-[-0.02em] text-white">
          課程地圖
        </h1>
        <p className="mt-2 max-w-[56ch] text-sm leading-[1.6] text-[#8D9299]">
          一課等於一個完成的作品，不是一課一個功能。
        </p>
        <p className="mt-3 text-sm text-[#8D9299]">
          機器剛到手？先看{' '}
          <Link href="/start" className="font-semibold text-akai underline hover:text-white">
            開始之前
          </Link>
          ，五分鐘搞定開箱、接線與音量。只想學某個功能？用{' '}
          <Link href="/find" className="font-semibold text-akai underline hover:text-white">
            找功能
          </Link>
          直接跳到那一步。
        </p>
      </header>

      {/*
        從零到能上台的路線。順序跟 Akai 官方 Getting Started 系列一致：
        先會開機與敲 pad，再錄音、修剪、切片，然後序列、編曲、效果，最後演出。
      */}
      <nav aria-label="學習路線" className="mb-8">
        <h2 className="label-mono text-akai">從完全外行到上台：建議路線</h2>
        <ol className="mt-3 grid grid-cols-2 gap-2 split:grid-cols-4">
          {ROUTE.map((r, i) => (
            <li key={r.href} className="reveal" style={{ '--d': i } as React.CSSProperties}>
              <Link href={r.href} className="card block h-full p-3">
                <span className="label-mono text-[#6B7178]">
                  {String(i + 1).padStart(2, '0')} · {r.when}
                </span>
                <span className="mt-1 block text-[15px] font-semibold text-white">{r.title}</span>
                <span className="mt-1 block text-[13px] leading-relaxed text-[#8D9299]">{r.what}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mb-8">
        <OfflineDownload compact />
      </div>

      <LessonMap seasons={seasons} />
    </main>
  );
}
