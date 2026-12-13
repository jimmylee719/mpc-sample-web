import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FIRMWARE_BASELINE,
  MANUAL_REVISION,
  firmwareLog,
  firmwareReleases,
  LATEST_FIRMWARE,
  LATEST_FIRMWARE_DATE,
  openQuestions,
  resolvedQuestions,
} from '@/content/reference/firmware';
import { lessons, lessonHref } from '@/content/lessons';
import { FirmwareBadge } from '@/components/badges/FirmwareBadge';
import { withShare } from '@/content/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumb, faqPage } from '@/content/seo';

const latest = firmwareReleases[0]!;
/** 答案引擎最常被問的四題，頁面上「快速回答」區塊顯示同一份內容 */
const QUICK = [
  {
    question: 'MPC Sample 最新的韌體是哪一版？',
    answer: `${LATEST_FIRMWARE}，Akai 在 ${LATEST_FIRMWARE_DATE} 發布，同時發布使用手冊 ${MANUAL_REVISION}。`,
  },
  {
    question: `MPC Sample ${LATEST_FIRMWARE} 新增了什麼？`,
    answer: latest.added.map((f) => f.name).join('、') + '。',
  },
  {
    question: 'MPC Sample 怎麼更新韌體？',
    answer:
      '電腦：用隨附的 USB-C 線接上再開機，瀏覽器打開 mpc-sample.local（連不上就輸入 192.168.155.1），網頁會自動檢查版本。1.4 官方建議用 MPC Sample Updater 程式（開機時按住 CHOP、MUTE、SAMPLE SELECT），Windows 10 只能用程式。iPhone／iPad：先下載韌體檔，用 USB-C 線接（Lightning 機型要相機轉接器＋20W 電源），瀏覽器開 mpc-sample.local 按 Manual Firmware Upload。Android 官方沒寫。',
  },
  {
    question: '更新韌體會不會讓舊專案不能用？',
    answer:
      '官方沒有寫會影響既有專案，但也沒保證。更新前先按 SHIFT + PAD 16 存檔，重要專案用 SD Card Access 複製一份到電腦。',
  },
];

export const metadata: Metadata = withShare({
  title: 'MPC Sample 韌體版本與更新內容 — 最新版、發行日期、怎麼更新',
  description:
    `MPC Sample 最新韌體是 ${LATEST_FIRMWARE}（${LATEST_FIRMWARE_DATE}）。各版本新增功能與按法、更新方式，以及本站依據的官方手冊版本、尚未驗證項目與已查清疑問的依據。`,
});

export default function Page() {
  return (
    <main className="mx-auto max-w-[1240px] px-[14px] pb-[60px] pt-[18px]">
      {/*
        這一頁本來就是一整頁問答。已排除的疑問寫進 FAQPage，連同依據一起給出去；
        尚未驗證的也放，而且答案直接寫「還沒有定論」——
        與其讓答案引擎去別處抓一個沒人查證過的說法，不如讓它引用我們這句誠實的。
      */}
      <JsonLd
        data={faqPage([
          ...QUICK,
          ...resolvedQuestions.map((q) => ({
            question: `MPC Sample：${q.question}`,
            answer: `${q.answer}（依據：${q.evidence}）`,
          })),
          ...openQuestions.map((q) => ({
            question: `MPC Sample：${q.question}`,
            answer: `目前沒有定論。${q.status}`,
          })),
        ])}
      />
      <JsonLd
        data={breadcrumb([
          { name: '首頁', path: '/' },
          { name: '查詢區', path: '/reference' },
          { name: '韌體對照', path: '/reference/firmware' },
        ])}
      />

      <header className="mb-8 border-b border-[#2C3036] pb-4">
        <p className="label-mono font-bold text-akai">REFERENCE · FIRMWARE</p>
        <h1 className="mt-[7px] text-[clamp(23px,4vw,34px)] leading-tight tracking-[-0.02em] text-white">
          韌體對照
        </h1>
        <p className="mt-2 max-w-[56ch] text-sm leading-[1.6] text-[#8D9299]">
          本站的事實從哪裡來、哪些還沒驗證。看到「尚未驗證」就代表還沒實測，不要當成定論。
        </p>
      </header>
      <section aria-labelledby="quick">
        <h2 id="quick" className="label-mono text-akai">快速回答</h2>
        <dl className="mt-3 grid gap-3 split:grid-cols-2">
          {QUICK.map((q) => (
            <div key={q.question} className="card p-4">
              <dt className="text-[15px] font-semibold text-white">{q.question}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-[#B7BDC4]">{q.answer}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-[13px] text-[#8D9299]">
          完整更新步驟見{' '}
          <Link href="/learn/s1/firmware-update" className="underline hover:text-white">
            1-4 開機第一件事：韌體更新
          </Link>
          。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="label-mono text-akai">目前基準</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#B7BDC4]">
          課程查核依據：韌體 {FIRMWARE_BASELINE}｜官方使用手冊 {MANUAL_REVISION}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[#B7BDC4]">
          Akai 目前最新：<b className="text-white">{LATEST_FIRMWARE}</b>（{LATEST_FIRMWARE_DATE} 釋出）。
          1.4.0 手冊與 1.3.0 逐句比對過，舊章節完全沒改，只多了新功能；新增的功能與按法整理在下面。
        </p>
      </section>

      <section className="mt-8" id="releases">
        <h2 className="label-mono text-akai">版本時間軸</h2>
        <ol className="mt-3 space-y-3 border-l-2 border-[#2C3036] pl-4">
          {firmwareReleases.map((r) => (
            <li key={r.version} className="relative rounded-xl border border-[#2C3036] bg-stage-2 p-4">
              <span
                aria-hidden
                className={`absolute -left-[23px] top-5 h-3 w-3 rounded-full ${
                  r.siteStatus === 'not-yet' ? 'bg-akai' : 'bg-[#4A5058]'
                }`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[15px] font-bold text-white">{r.version}</span>
                <span className="label-mono text-[#8D9299]">{r.date}</span>
                <span
                  className={`label-mono rounded-full px-[9px] py-[2px] ${
                    r.siteStatus === 'not-yet'
                      ? 'bg-akai text-white'
                      : r.siteStatus === 'baseline'
                        ? 'bg-[#1E3226] text-live'
                        : 'bg-[#2A2F35] text-[#B7BDC4]'
                  }`}
                >
                  {r.siteStatus === 'not-yet' ? '新功能尚未寫進課程' : r.siteStatus === 'baseline' ? '課程查核基準' : '課程已涵蓋'}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-white">{r.headline}</p>
              {r.dateNote && <p className="mt-1 text-[13px] text-[#8D9299]">日期說明：{r.dateNote}</p>}
              {r.added.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {r.added.map((f) => (
                    <li key={f.name} className="text-sm leading-relaxed text-[#D9D4CB]">
                      <b className="text-white">{f.name}</b>　{f.what}
                      {f.how && <span className="mt-[2px] block text-[13px] text-akai">怎麼按：{f.how}</span>}
                    </li>
                  ))}
                </ul>
              )}
              {r.fixed && (
                <p className="mt-3 text-[13px] leading-relaxed text-[#8D9299]">修正：{r.fixed.join('、')}</p>
              )}
              <p className="mt-2 text-[12px] text-[#6B7178]">來源：{r.source}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-[#8D9299]">
          怎麼更新看{' '}
          <Link href="/learn/s1/firmware-update" className="underline hover:text-white">
            1-4 韌體更新
          </Link>
          。1.4.0 若網頁更新器沒偵測到，官方建議改用桌面版更新程式或下載 .img 檔手動更新。
        </p>
      </section>

      <section className="mt-8">
        <h2 className="label-mono text-akai">各課依據的版本</h2>
        <ul className="mt-3 divide-y divide-[#2C3036] border-y border-[#2C3036]">
          {lessons.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-3 py-3">
              <Link href={lessonHref(l)} className="text-sm text-white hover:text-akai">
                {l.season}-{l.index} {l.title}
              </Link>
              <FirmwareBadge version={l.firmwareVerified} />
              <span className="label-mono text-muted">查核於 {l.verifiedDate}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="label-mono text-akai">尚未驗證的項目</h2>
        <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[#8D9299]">
          以下項目在官方資料中查不到，或官方自己前後不一致。實測確認之前，本站不會寫成肯定語氣。
        </p>
        <ul className="mt-3 divide-y divide-[#2C3036] border-y border-[#2C3036]">
          {openQuestions.map((q) => (
            <li key={q.id} className="py-3">
              <p className="text-sm font-semibold text-white">{q.question}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#B7BDC4]">{q.status}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="label-mono text-akai">已排除的疑問 · {resolvedQuestions.length} 項</h2>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#8D9299]">
          這些原本也在上面那份清單裡，後來查清楚了。好幾項是
          <b className="font-semibold text-white">官方自己前後不一致</b>，
          在別的地方看到不同數字時可以對照這裡。
        </p>
        <ul className="mt-3 space-y-3">
          {resolvedQuestions.map((q) => (
            <li key={q.id} className="rounded-xl border border-[#2C3036] bg-stage-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-mono rounded-full bg-[#1E3226] px-[9px] py-[2px] text-live">
                  已釐清
                </span>
                <span className="label-mono text-muted">{q.resolvedDate}</span>
              </div>
              <p className="mt-2 text-sm font-semibold text-white">{q.question}</p>
              <p className="mt-1 text-sm leading-relaxed text-live">{q.answer}</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#8D9299]">
                <span className="label-mono text-[#6B7178]">依據　</span>
                {q.evidence}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="label-mono text-akai">更新紀錄</h2>
        <ul className="mt-3 divide-y divide-[#2C3036] border-y border-[#2C3036]">
          {firmwareLog.map((e) => (
            <li key={e.version} className="grid gap-1 py-3 split:grid-cols-[110px_1fr] split:gap-4">
              <span className="font-mono text-[13px] font-bold text-white">{e.version}</span>
              <span className="text-sm leading-relaxed text-[#B7BDC4]">{e.note}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
