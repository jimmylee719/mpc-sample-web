import Link from 'next/link';
import { WaveRule } from './Deco';
import { COMPANY, TRADEMARK_NOTICE } from '@/content/site';

const LINKS = [
  { href: '/learn', label: '課程地圖' },
  { href: '/genre', label: '曲風工廠' },
  { href: '/reference', label: '查詢區' },
  { href: '/simulator', label: '網頁模擬器' },
  { href: '/reference/specs', label: '規格總表' },
  { href: '/samples', label: '素材庫' },
  { href: '/reference/firmware', label: '尚未驗證清單' },
  { href: '/about', label: '關於本站' },
  { href: '/privacy', label: '隱私權政策' },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#2C3036]">
      <div className="mx-auto max-w-[1240px] px-[14px] py-8">
        <div className="text-[#2C3036]">
          <WaveRule seed={31} bars={120} />
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="label-mono text-[#8D9299] transition-colors hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <p className="mt-5 max-w-[62ch] text-[13px] leading-relaxed text-[#6B7178]">
          事實依據為 Akai 官方使用手冊 v1.3.0 (RevA)，尚未實測的項目一律標示「尚未驗證」。
          本站不提供法律意見，也不提供他人音樂素材。
        </p>

        {/* 作者與招呼。放頁尾是因為喜歡這個站的人，通常是看完某一頁才想問「這誰做的」 */}
        <div className="mt-6 rounded-xl border border-[#2C3036] bg-stage-2 px-4 py-[14px]">
          <p className="text-[13px] leading-relaxed text-[#B7BDC4]">
            本站由 <b className="font-semibold text-white">{COMPANY.nameZh}</b> 製作。
            喜歡這個網站，或想做一個自己的教學網站，歡迎來信{' '}
            <a
              href={`mailto:${COMPANY.email}?subject=${encodeURIComponent('網站製作詢問（來自敲敲取樣）')}`}
              className="font-semibold text-akai underline hover:text-white"
            >
              {COMPANY.email}
            </a>
            。
          </p>
          <Link
            href="/about"
            className="label-mono mt-2 inline-block text-[#8D9299] underline transition-colors hover:text-white"
          >
            我們做過什麼 →
          </Link>
        </div>

        <p className="mt-6 max-w-[72ch] text-[12px] leading-relaxed text-[#5A6067]">
          {TRADEMARK_NOTICE}
        </p>

        <p className="label-mono mt-5 text-[#5A6067]">
          © {COMPANY.nameZh} {COMPANY.nameEn}
        </p>
      </div>
    </footer>
  );
}
