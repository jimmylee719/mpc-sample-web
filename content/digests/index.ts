import type { VideoDigest, DigestModule } from '@/types/digest';
import type { TechniqueGroup } from '@/content/reference/techniques';
import { module_s1 } from './s1';
import { module_s2 } from './s2';
import { module_s3 } from './s3';
import { module_s4 } from './s4';
import { module_s5 } from './s5';
import { module_genres } from './genres';

export const digestModules: DigestModule[] = [
  module_s1,
  module_s2,
  module_s3,
  module_s4,
  module_s5,
  module_genres,
];

/** 同一支影片若在兩個檔案都整理過，以先出現的為準（驗證腳本會擋重複） */
const byId = new Map<string, VideoDigest>();
for (const m of digestModules) {
  for (const d of m.digests) if (!byId.has(d.youtubeId)) byId.set(d.youtubeId, d);
}

export function digestFor(youtubeId: string): VideoDigest | undefined {
  return byId.get(youtubeId);
}

export const allDigests: VideoDigest[] = digestModules.flatMap((m) => m.digests);

/** 從影片整理出來、放在「延伸技巧」頁的技巧組 */
export const digestTechniqueGroups: TechniqueGroup[] = digestModules
  .map((m) => m.techniques)
  .filter((g): g is TechniqueGroup => !!g && g.items.length > 0);

/** 給頁面用：只挑這一頁影片的重點，傳給前端元件 */
export function digestMapFor(videos: { youtubeId: string }[]): Record<string, VideoDigest> {
  const out: Record<string, VideoDigest> = {};
  for (const v of videos) {
    const d = byId.get(v.youtubeId);
    if (d) out[v.youtubeId] = d;
  }
  return out;
}
