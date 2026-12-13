'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { ControlId } from '@/types/lesson';
import { MpcPanel } from '@/components/mpc/MpcPanel';

/**
 * 韌體更新的接法練習：電腦（網頁）、電腦（Updater 程式，1.4 官方建議）、iPhone／iPad。
 *
 * 步驟依官方手冊 v1.4.0「Firmware Updates」與 Akai 支援文章〈MPC Sample Firmware Update〉。
 * 官方兩份文件都沒有寫 Android，所以這裡不做 Android 路線，頁面照實寫出來。
 * 瀏覽器畫面是示意，不是官方畫面；本站不提供韌體檔下載。
 */

interface UStep {
  say: string;
  targets: ControlId[];
  /** 電腦或手機上看到什麼；沒有就不畫 */
  device?: { url?: string; lines: string[] };
  warn?: string;
}

interface Route {
  id: string;
  label: string;
  need: string;
  steps: UStep[];
}

const ROUTES: Route[] = [
  {
    id: 'web',
    label: '電腦・網頁',
    need: '隨附的 USB-C 線、Mac 或 Windows 11 電腦、瀏覽器',
    steps: [
      { say: '用隨附的 USB-C 線，把背面的 USB-C 接到電腦。', targets: ['r_usb'] },
      { say: '再開機：按背面的電源鍵。手冊的順序是先接線、再開機。', targets: ['r_power'] },
      {
        say: '打開瀏覽器，網址輸入 mpc-sample.local。',
        targets: [],
        device: { url: 'mpc-sample.local', lines: ['連線中…', '偵測到 MPC Sample', '自動檢查目前的韌體版本'] },
      },
      {
        say: '有新版就照網頁上的指示更新。手上已經有更新檔，就按 Manual Firmware Upload 上傳。',
        targets: [],
        device: { url: 'mpc-sample.local', lines: ['目前版本：1.3.x', '有新版本可以更新', '[ 更新 ]   [ Manual Firmware Upload ]'] },
        warn: '1.4 這一版官方建議改用 Updater 程式，或先下載更新檔再用 Manual Firmware Upload。',
      },
      {
        say: '連不上？接著 USB 把機器關掉重開，還不行就改輸入 192.168.155.1。',
        targets: ['r_power'],
        device: { url: '192.168.155.1', lines: ['（mpc-sample.local 打不開時的備用網址）'] },
      },
    ],
  },
  {
    id: 'app',
    label: '電腦・Updater 程式',
    need: '官網 MPC Sample 下載頁的 Updater 程式、隨附的 USB-C 線。Windows 10 一定要走這條',
    steps: [
      {
        say: '先到 akaipro.com 的 MPC Sample 下載頁，下載 Updater 程式並安裝。',
        targets: [],
        device: { lines: ['akaipro.com → MPC Sample → Downloads', 'MPC Sample Updater（Mac／Windows）'] },
      },
      {
        say: '按住 <b>CHOP</b>、<b>MUTE</b>、<b>SAMPLE SELECT</b> 三顆不放，同時打開背面電源。',
        targets: ['chop', 'mute', 'ssel'],
        warn: '這個開機手勢出自 Akai 支援文章，手冊本身沒有寫。',
      },
      { say: '用隨附的 USB-C 線接到電腦。', targets: ['r_usb'] },
      {
        say: '打開 Updater，按 UPDATE MPC SAMPLE，等它跑完。',
        targets: [],
        device: { lines: ['MPC Sample Updater', '[ UPDATE MPC SAMPLE ]', '更新中…請勿拔線或關機'] },
        warn: '更新中不要關機、不要拔線。',
      },
    ],
  },
  {
    id: 'ios-c',
    label: 'iPhone／iPad（USB-C）',
    need: 'USB-C 孔的 iPhone 或 iPad、隨附的 USB-C 線、事先下載好的更新檔',
    steps: [
      {
        say: '先用手機到官網 MPC Sample 下載頁，把手動更新用的韌體檔存到「檔案」。',
        targets: [],
        device: { lines: ['akaipro.com → MPC Sample → Downloads', '下載手動更新用的韌體檔'] },
      },
      { say: '用隨附的 USB-C 線，一頭接手機，一頭接 MPC Sample 背面的 USB-C。', targets: ['r_usb'] },
      { say: '開機。', targets: ['r_power'] },
      {
        say: '手機打開瀏覽器，網址輸入 mpc-sample.local。',
        targets: [],
        device: { url: 'mpc-sample.local', lines: ['偵測到 MPC Sample'] },
      },
      {
        say: '按 Manual Firmware Upload，選剛剛下載的檔案。',
        targets: [],
        device: { url: 'mpc-sample.local', lines: ['[ Manual Firmware Upload ]', '選擇檔案 → 剛下載的韌體檔', '更新中…請勿拔線'] },
        warn: '更新中不要拔線。完成後機器會自己重開，開起來就是新版。',
      },
    ],
  },
  {
    id: 'ios-l',
    label: 'iPhone（Lightning）',
    need: 'Apple「Lightning 對 USB 3 相機轉接器」、20W USB-C 電源、能傳資料的 USB-A 對 USB-C 線',
    steps: [
      {
        say: '轉接器插到 iPhone，20W USB-C 電源插在轉接器的充電孔。',
        targets: [],
        device: { lines: ['iPhone ─ 相機轉接器', '          ├ 充電孔 ← 20W USB-C 電源', '          └ USB-A 孔 ← 下一步接這裡'] },
      },
      {
        say: '用能傳資料的 USB-A 對 USB-C 線：A 頭接轉接器，C 頭接 MPC Sample。',
        targets: ['r_usb'],
        warn: '只能充電的線傳不了資料，機器會連不上。',
      },
      { say: '開機。', targets: ['r_power'] },
      {
        say: '接下來跟 USB-C 手機一樣：瀏覽器輸入 mpc-sample.local，按 Manual Firmware Upload 選檔案。',
        targets: [],
        device: { url: 'mpc-sample.local', lines: ['[ Manual Firmware Upload ]', '更新中…請勿拔線'] },
      },
    ],
  },
];

export function FirmwareUpdateSim() {
  const [route, setRoute] = useState(ROUTES[0]!);
  const [i, setI] = useState(0);
  const step = route.steps[i]!;
  const last = i === route.steps.length - 1;

  const pick = (r: Route) => {
    setRoute(r);
    setI(0);
  };

  return (
    <section id="update" className="mt-10 scroll-mt-20 border-t border-[#2C3036] pt-6">
      <p className="label-mono font-bold text-akai">FIRMWARE · 接線更新練習</p>
      <h2 className="mt-[6px] text-[clamp(20px,3vw,26px)] font-bold leading-tight text-white">韌體怎麼更新：接電腦、接手機</h2>
      <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-[#8D9299]">
        依官方手冊 v1.4.0 與 Akai 支援文章整理。選一條路線，照著亮的地方一步一步走。
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="更新方式">
        {ROUTES.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={r.id === route.id}
            onClick={() => pick(r)}
            className={`label-mono rounded-full border px-3 py-[7px] ${r.id === route.id ? 'border-akai bg-akai text-white' : 'border-[#3A3F46] text-[#B7BDC4] hover:border-white'}`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-5 split:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] split:gap-7">
        <div className="rounded-[14px] border border-[#2C3036] bg-stage-2 p-3">
          <div className="mx-auto w-full max-w-[min(100%,calc(46svh*0.875))] split:max-w-[min(100%,calc((100svh-190px)*0.875))]">
            <MpcPanel targets={step.targets} view={step.targets.length ? 'auto' : 'rear'} sequence onControl={(id) => step.targets.includes(id) && !last && setI(i + 1)} />
          </div>
          {step.device && (
            <div className="mt-3 overflow-hidden rounded-lg border border-[#3A3F46] bg-[#0F1114] font-mono text-[12.5px] text-[#D7DBE0]">
              <div className="flex items-center gap-2 border-b border-[#2C3036] px-3 py-2 text-[#8D9299]">
                <span className="h-2 w-2 rounded-full bg-[#3A3F46]" />
                <span className="min-w-0 flex-1 truncate">{step.device.url ?? '電腦／手機畫面'}</span>
                <span className="shrink-0 text-[11px]">示意</span>
              </div>
              <div className="space-y-1 px-3 py-3">
                {step.device.lines.map((l) => (
                  <p key={l} className="whitespace-pre-wrap break-words">
                    {l}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-[14px] bg-paper px-[18px] py-5 text-ink">
          <p className="label-mono text-muted">需要：{route.need}</p>
          <p className="label-mono mt-3 font-bold text-akai">
            第 {i + 1} / {route.steps.length} 步
          </p>
          <p className="mt-1 text-[17px] leading-[1.7]" dangerouslySetInnerHTML={{ __html: step.say }} />
          {step.warn && <p className="mt-3 rounded-lg bg-[#FBEDE9] px-3 py-2 text-[14px] leading-[1.6] text-[#8A2A1F]">{step.warn}</p>}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={i === 0}
              onClick={() => setI(i - 1)}
              className="label-mono rounded-full border border-rule px-4 py-[8px] disabled:opacity-30"
            >
              ← 上一步
            </button>
            <button
              type="button"
              disabled={last}
              onClick={() => setI(i + 1)}
              className="label-mono rounded-full border-2 border-ink bg-ink px-4 py-[8px] text-white disabled:opacity-30"
            >
              下一步 →
            </button>
          </div>
          {last && <p className="mt-3 text-[14px] text-muted">這條路線走完了。更新完到機器上確認版本，再換一條路線看看。</p>}
          <ul className="mt-5 space-y-1 border-t border-rule pt-3 text-[13px] leading-relaxed text-muted">
            <li>· Android：官方手冊與支援文章都沒有寫，尚未驗證，本站不教。</li>
            <li>· 裝了 inMusic Software Center 的電腦，也可以用它檢查與更新。</li>
            <li>
              · 每一版改了什麼，看{' '}
              <Link href="/reference/firmware" className="underline">
                韌體對照
              </Link>
              ；完整課程在{' '}
              <Link href="/learn/s1/firmware-update" className="underline">
                1-4
              </Link>
              。
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
