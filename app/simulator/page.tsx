import type { Metadata } from 'next';
import { Simulator } from '@/components/sim/Simulator';
import { FirmwareUpdateSim } from '@/components/sim/FirmwareUpdateSim';
import { withShare } from '@/content/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumb, webApp } from '@/content/seo';

export const metadata: Metadata = withShare({
  title: 'MPC Sample 網頁模擬器 — 練修剪、切片、Knob FX、16 Levels 與韌體更新',
  description:
    '在瀏覽器裡直接按 MPC Sample 的面板：敲 pad、修頭尾、CHOP 三種切法、Knob FX 換效果、16 Levels 與 1.4 音階、SEQ RECORD 錄一段，還有接電腦或 iPhone 更新韌體的步驟練習。檔案不會上傳。',
});

export default function SimulatorPage() {
  return (
    <main className="mx-auto max-w-[1240px] px-[14px] pb-[60px] pt-[18px]">
      <JsonLd
        data={webApp({
          name: 'MPC Sample 網頁模擬器',
          description:
            '在瀏覽器裡按 Akai MPC Sample 的面板練手順：按住 SHIFT 的組合鍵、轉 K1–K3 旋鈕修剪、Chop 三種切法、Knob FX、16 Levels 音階、序列錄音，以及韌體更新的接線步驟。可載入自己的音檔，檔案不會上傳。',
          path: '/simulator',
          features: [
            '按住 SHIFT 或 ERASE 再按第二顆鍵（手機用兩指）',
            '旋鈕可繞圈拖、滑鼠滾輪轉',
            'SAMPLE 修頭尾、Tune 變調、Filter',
            'CHOP：Threshold、Regions 4/8/16、Manual',
            'Knob FX：SHIFT + KNOB FX 選 28 種效果、選 pad、B2 All Pads、B3 Bypass',
            '16 LEVELS：Velocity／Filter／Tune，按住 16 LEVELS 轉 ENCODER 選 19 種音階',
            'SEQ RECORD 即時錄音並量化到 1/16',
            '韌體更新步驟：電腦網頁、Updater 程式、iPhone／iPad',
            '載入自己的音檔練習（本機處理不上傳）',
          ],
        })}
      />
      <JsonLd
        data={breadcrumb([
          { name: '首頁', path: '/' },
          { name: '模擬器', path: '/simulator' },
        ])}
      />
      <header className="mb-5 border-b border-[#2C3036] pb-4">
        <p className="label-mono font-bold text-akai">SIMULATOR · 直接按按看</p>
        <h1 className="mt-[7px] text-[clamp(23px,4vw,34px)] leading-tight tracking-[-0.02em] text-white">
          網頁模擬器
        </h1>
        <p className="mt-2 max-w-[56ch] text-sm leading-[1.6] text-[#8D9299]">
          機器還沒到、或是在通勤，也能先把手順練熟。綠色在閃的就是下一步要按的。
        </p>
      </header>
      <Simulator />
      <FirmwareUpdateSim />
    </main>
  );
}
