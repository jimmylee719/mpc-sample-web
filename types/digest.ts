import type { TechniqueGroup } from '@/content/reference/techniques';

/**
 * 影片重點（2026-12 新增）。
 *
 * 目的：讀者不必點開 YouTube，也能從本站學到影片裡教的東西。
 *
 * 做法：讀 YouTube 影片自帶的字幕軌，把「教了哪些操作、在第幾分鐘」
 * 用本站自己的話寫成時間軸重點，並把影片多教的技巧**改寫成課程步驟**
 * 放進課程裡（面板會亮、螢幕會變，比影片更清楚）。
 *
 * 法律紅線不變（CLAUDE.md §7）：
 * - 不存逐字稿、不存翻譯字幕、不做跟原片等長的文字版
 * - 每點 ≤ 60 字、每支 ≤ 12 點，總長明顯短於原片
 * - 一律標明來源頻道，並提供原片連結
 *
 * 誠實標示：`source: 'captions'` 代表「依字幕整理」，整理者讀過字幕但沒看畫面。
 * 畫面上才看得出來的東西（手勢、螢幕細節）不可以腦補。
 */
export interface DigestPoint {
  /** 影片時間點，格式 m:ss 或 h:mm:ss */
  t: string;
  /** 用本站自己的話寫的一句重點，≤ 60 字 */
  text: string;
  /** 這一點已經整合進哪一課 */
  lesson?: string;
  /** 對應該課第幾步（1 起算） */
  step?: number;
}

export interface VideoDigest {
  youtubeId: string;
  source: 'captions';
  /** ISO 日期 */
  digestedDate: string;
  /** 一句話：這支影片在教什麼 */
  gist: string;
  points: DigestPoint[];
  /** 影片說法與官方手冊或本站不一致之處，寫清楚以誰為準 */
  conflicts?: string[];
  /** 影片用的不是 MPC Sample 時：哪些東西本機沒有，不要照做 */
  notOnThisDevice?: string[];
}

export interface DigestModule {
  digests: VideoDigest[];
  /** 影片裡教、但不屬於任何一課主線的技巧，放到「延伸技巧」頁 */
  techniques?: TechniqueGroup;
}
