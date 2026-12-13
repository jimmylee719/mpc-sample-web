'use client';

import { useState } from 'react';
import type { VideoRef } from '@/types/lesson';
import type { VideoDigest } from '@/types/digest';

/**
 * 延伸觀看清單。
 *
 * 四個硬性設計決策：
 *
 * 1. **點擊才載入**。在你按下去之前，頁面不會對 YouTube 發出任何請求。
 *    這同時保護 LCP < 1.5s 的效能門檻，也符合本站不蒐集個資的立場。
 * 2. **一律用 youtube-nocookie.com**。
 * 3. **字幕交給 YouTube 自己處理**。嵌入時帶上 `cc_load_policy=1` 與
 *    `cc_lang_pref=zh-Hant`，播放器會自動開啟字幕並優先選繁體中文，
 *    包含 YouTube 自己的自動翻譯。
 *
 *    另外 2026-08-10 起開放 `summary`：看過影片的人可以用**自己的話**寫
 *    200 字內的中文重點。逐字稿與完整翻譯的字幕仍然是紅線（重製與改作）。
 * 4. **不是 MPC Sample 的影片一定要標機型**。MPC One、MPC Live 有本機沒有的功能，
 *    不標清楚讀者會照著影片找不存在的按鍵。
 *
 * 另外：沒有人實際看過的影片會標「尚未人工確認」。沒看過就說推薦是不誠實的。
 */

const LANG_LABEL: Record<VideoRef['lang'], string> = {
  'zh-Hant': '繁中',
  'zh-Hans': '簡中',
  en: '英文',
  ja: '日文',
  other: '其他語言',
};

/**
 * 開啟字幕，並優先套用繁體中文（含 YouTube 自動翻譯）。
 * 影片沒有字幕軌時這些參數不會有任何作用，也不會出錯。
 */
function toSeconds(t: string): number {
  return t.split(':').reduce((acc, n) => acc * 60 + Number(n), 0);
}

function embedSrc(id: string, start = 0): string {
  const params = new URLSearchParams({
    start: String(start),
    autoplay: '1',
    cc_load_policy: '1',
    cc_lang_pref: 'zh-Hant',
    hl: 'zh-Hant',
    rel: '0',
    modestbranding: '1',
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

function DigestBlock({
  digest,
  lessonId,
  onSeek,
}: {
  digest: VideoDigest;
  lessonId?: string;
  onSeek: (sec: number) => void;
}) {
  return (
    <div className="mt-3 rounded-lg border-l-2 border-live bg-[#1A211C] px-3 py-[10px]">
      <p className="label-mono text-live">影片重點 · 不用看也學得到</p>
      <p className="mt-[5px] text-sm font-semibold leading-relaxed text-[#E3E8EC]">{digest.gist}</p>
      <ol className="mt-2 space-y-[6px]">
        {digest.points.map((p) => (
          <li key={p.t + p.text} className="flex gap-2 text-sm leading-relaxed text-[#C6CCD2]">
            <button
              type="button"
              onClick={() => onSeek(toSeconds(p.t))}
              className="label-mono shrink-0 self-start rounded bg-[#24302A] px-[6px] py-[1px] text-[#8FD3A6] hover:bg-live hover:text-black"
              aria-label={`從 ${p.t} 開始播放`}
            >
              {p.t}
            </button>
            <span>
              {p.text}
              {p.step && p.lesson === lessonId && (
                <>
                  {' '}
                  <a href={`?step=${p.step}`} className="whitespace-nowrap text-[#7FC7E0] underline">
                    本課第 {p.step} 步
                  </a>
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
      {digest.conflicts && digest.conflicts.length > 0 && (
        <div className="mt-3 rounded bg-[#241E14] px-3 py-2 text-[13px] leading-relaxed text-[#E0B36B]">
          <p className="label-mono">跟手冊或本站說法不同的地方</p>
          <ul className="mt-1 list-disc pl-4">
            {digest.conflicts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
      {digest.notOnThisDevice && digest.notOnThisDevice.length > 0 && (
        <div className="mt-3 rounded bg-[#2A1C1C] px-3 py-2 text-[13px] leading-relaxed text-[#F0A29C]">
          <p className="label-mono">MPC Sample 沒有，不要照做</p>
          <ul className="mt-1 list-disc pl-4">
            {digest.notOnThisDevice.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-2 text-[12px] leading-relaxed text-[#6B7178]">
        依影片字幕用本站自己的話整理，非逐字稿。按時間可直接跳到那一段。
      </p>
    </div>
  );
}

function VideoItem({
  video,
  digest,
  lessonId,
}: {
  video: VideoRef;
  digest?: VideoDigest;
  lessonId?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [start, setStart] = useState(0);
  const watchUrl = `https://www.youtube.com/watch?v=${video.youtubeId}`;

  return (
    <li className="rounded-xl border border-[#2C3036] bg-stage-2 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {video.official && (
          <span className="label-mono rounded-full bg-akai px-[9px] py-[2px] text-white">Akai 官方</span>
        )}
        <span className="label-mono rounded-full bg-[#2A2F35] px-[9px] py-[2px] text-[#B7BDC4]">
          {LANG_LABEL[video.lang]}
        </span>
        {video.device && (
          <span className="label-mono rounded-full bg-[#3A2F1F] px-[9px] py-[2px] text-[#EFA043]">
            示範機型 {video.device}
          </span>
        )}
        {digest && (
          <span className="label-mono rounded-full bg-[#1E3226] px-[9px] py-[2px] text-live">
            重點已整理
          </span>
        )}
        {!video.reviewed && !digest && (
          <span className="label-mono rounded-full bg-[#2A2F35] px-[9px] py-[2px] text-[#8D9299]">
            尚未人工確認
          </span>
        )}
      </div>

      <h3 className="mt-2 text-base font-semibold text-white">{video.title}</h3>
      <p className="label-mono mt-[2px] text-muted">{video.channel}</p>
      <p className="mt-2 text-sm leading-relaxed text-[#B7BDC4]">{video.why}</p>

      {/* 中文摘要：看過的人用自己的話寫的。沒有就不顯示，不留空位。 */}
      {video.summary && (
        <div className="mt-3 rounded-lg border-l-2 border-live bg-[#1A211C] px-3 py-[10px]">
          <p className="label-mono text-live">中文重點</p>
          <p className="mt-[5px] text-sm leading-relaxed text-[#C6CCD2]">{video.summary}</p>
        </div>
      )}

      {digest && (
        <DigestBlock
          digest={digest}
          lessonId={lessonId}
          onSeek={(sec) => {
            setStart(sec);
            setPlaying(false);
            requestAnimationFrame(() => setPlaying(true));
          }}
        />
      )}

      {video.device && (
        <p className="mt-2 rounded-lg bg-[#241E14] px-3 py-2 text-[13px] leading-relaxed text-[#E0B36B]">
          這支不是用 MPC Sample 拍的。觀念可以參考，<b className="font-bold">按鍵位置不要照抄</b>。
        </p>
      )}

      {playing ? (
        <>
          <div className="mt-3 aspect-video w-full overflow-hidden rounded-lg bg-black">
            {/*
              referrerPolicy：YouTube 從 2025 年起，嵌入時收不到來源網站就會拒播（錯誤 153）。
              瀏覽器預設會送，但 PWA 與某些手機瀏覽器不一定，這裡明講。
            */}
            <iframe
              key={start}
              src={embedSrc(video.youtubeId, start)}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
          {/* iPhone 不允許有聲音的影片自動播放，播放器出現後要再按一次 */}
          <p className="label-mono mt-2 text-[#6B7178]">沒有自動開始的話，再按一次影片中間的播放鍵</p>
        </>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="border-2 border-[#4A5057] px-3 py-2 text-[13px] font-semibold text-paper transition-colors hover:border-akai hover:bg-akai"
          >
            ▶ 在這裡播放
          </button>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="label-mono text-[#8D9299] underline hover:text-white"
          >
            在 YouTube 開啟
          </a>
        </div>
      )}
    </li>
  );
}

export function VideoList({
  videos,
  digests = {},
  lessonId,
}: {
  videos: VideoRef[];
  /** youtubeId → 影片重點。由伺服器端頁面查好傳進來，避免把全部重點打包進前端 */
  digests?: Record<string, VideoDigest>;
  lessonId?: string;
}) {
  if (videos.length === 0) return null;
  const digested = videos.filter((v) => digests[v.youtubeId]).length;

  return (
    <section className="mt-10 border-t border-[#2C3036] pt-6">
      <h2 className="chan label-mono font-bold text-white">
        影片重點 · {videos.length} 支{digested > 0 && ` · ${digested} 支已整理`}
      </h2>
      <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-[#8D9299]">
        影片裡教的操作，已經改寫成上面的步驟，照著面板做就學得會。
        下面列出每支影片的重點與時間點，想聽聲音或看手感再點播放。
        按下播放之前，本頁不會對 YouTube 發出任何請求。
      </p>
      <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-[#6B7178]">
        字幕已預設開啟並優先選繁體中文。影片本身沒有中文字幕時，可以在播放器右下角的
        設定 → 字幕 → 自動翻譯 裡選中文（繁體）。本站不做逐字稿，也不做整份翻譯字幕。
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {videos.map((v) => (
          <VideoItem key={v.youtubeId} video={v} digest={digests[v.youtubeId]} lessonId={lessonId} />
        ))}
      </ul>
    </section>
  );
}
