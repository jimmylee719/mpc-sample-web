import type { Metadata } from 'next';
import { lessons, lessonHref } from '@/content/lessons';
import { labelFor } from '@/components/mpc/key-alias';
import { FeatureFinder, type FinderLesson, type FinderStep } from '@/components/find/FeatureFinder';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumb } from '@/content/seo';
import { withShare } from '@/content/site';

export const metadata: Metadata = withShare({
  title: '找功能 — MPC Sample 我想做…',
  description:
    '想切片、想錄手機的聲音、想加效果？輸入你想做的事，或直接按面板上的鍵，就跳到教這件事的那一步。從初階到進階 36 課、近 600 步全部可查。',
});

const strip = (html: string) => html.replace(/<[^>]+>/g, '');

const finderLessons: FinderLesson[] = lessons.map((l) => ({
  id: l.id,
  href: lessonHref(l),
  title: l.title,
  season: l.season,
  index: l.index,
  chapters: l.chapters,
}));

const finderSteps: FinderStep[] = lessons.flatMap((l, li) =>
  l.steps.map((s, si) => ({
    l: li,
    n: si + 1,
    ch: s.ch,
    say: strip(s.say),
    keys: [...(s.shift ? ['shift'] : []), ...s.targets],
    keyText: [...(s.shift ? ['SHIFT'] : []), ...s.targets.map((t) => labelFor(t))].join(' '),
    scr: s.screen.t1 ?? '',
  })),
);

export default function FindPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-[14px] pb-[60px] pt-[18px]">
      <JsonLd
        data={breadcrumb([
          { name: '首頁', path: '/' },
          { name: '找功能', path: '/find' },
        ])}
      />
      <header className="mb-6 border-b border-[#2C3036] pb-4">
        <p className="label-mono font-bold text-akai">FIND · {finderSteps.length} 步全部可查</p>
        <h1 className="mt-[7px] text-[clamp(23px,4vw,34px)] leading-tight tracking-[-0.02em] text-white">
          我想做…
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-[#8D9299]">
          打字找，或直接按面板上的鍵。點結果就跳到課程的那一步，面板會亮給你看。
        </p>
      </header>
      <FeatureFinder lessons={finderLessons} steps={finderSteps} />
    </main>
  );
}
