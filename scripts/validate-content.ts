/**
 * 建置期內容驗證。掛在 package.json 的 prebuild，`npm run build` 之前自動執行。
 * 任何一項失敗即 exit 1，建置中止。
 */

import { PATTERNS } from '../content/genres/patterns';
import { lessons } from '../content/lessons/index';
import { genres } from '../content/genres/index';
import { officialVideos, communityVideos } from '../content/videos';
import { officialTutorial, officialChapters } from '../content/reference/official-order';
import { validateLessons, validateGenres, validateVideoRegistry } from './lib/validate';
import { printIssues } from './lib/report';
import { allDigests, digestModules } from '../content/digests/index';
import { allVideos } from '../content/videos';

function main(): void {
  console.log('內容驗證開始…');
  console.log(`  課程 ${lessons.length} 課、曲風 ${genres.length} 個`);

  const knownKeys = new Set([...lessons.map((l) => l.id), ...genres.map((g) => g.slug)]);
  const issues = [
    ...validateLessons(lessons),
    ...validateGenres(genres),
    ...validateVideoRegistry(officialVideos, knownKeys, { label: 'officialVideos' }),
    // 社群影片同一支可以合理對到多課，所以放行跨頁重複，其餘規則一樣嚴
    ...validateVideoRegistry(communityVideos, knownKeys, {
      label: 'communityVideos',
      allowCrossKeyReuse: true,
    }),
  ];

  // 官方順序對照表引用的課程 id 必須真的存在，否則前台會默默少一個連結
  const lessonIds = new Set(lessons.map((l) => l.id));
  for (const sec of [officialTutorial, ...officialChapters]) {
    for (const entry of sec.entries) {
      for (const id of entry.lessons) {
        if (!lessonIds.has(id)) {
          issues.push({
            code: 'BAD_PREREQUISITE',
            where: `official-order · ${sec.id} · ${entry.en}`,
            detail: `對照到不存在的課程「${id}」`,
          });
        }
      }
    }
  }

  // ── 影片重點（types/digest.ts）──────────────────────────
  // 法律紅線：這是自己的話寫的重點，不是逐字稿。所以字數與點數有硬上限。
  const lessonSteps = new Map(lessons.map((l) => [l.id, l.steps.length]));
  const knownVideoIds = new Set([
    ...allVideos.map((v) => v.youtubeId),
    ...lessons.flatMap((l) => (l.videos ?? []).map((v) => v.youtubeId)),
    ...genres.flatMap((g) => (g.videos ?? []).map((v) => v.youtubeId)),
  ]);
  const seenDigest = new Set<string>();
  for (const d of allDigests) {
    const where = `digest · ${d.youtubeId}`;
    const bad = (detail: string) => issues.push({ code: 'BAD_VIDEO', where, detail });
    if (seenDigest.has(d.youtubeId)) bad('同一支影片整理了兩次');
    seenDigest.add(d.youtubeId);
    if (!knownVideoIds.has(d.youtubeId)) bad('這支影片沒有登記在 content/videos.ts 或任何課程／曲風，前台不會顯示');
    if (d.source !== 'captions') bad('source 必須是 captions');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.digestedDate)) bad('digestedDate 必須是 YYYY-MM-DD');
    if (!d.gist || [...d.gist].length > 60) bad('gist 必填且 ≤ 60 字');
    if (d.points.length === 0 || d.points.length > 12) bad(`points 要 1–12 點，現在 ${d.points.length} 點`);
    let total = 0;
    for (const p of d.points) {
      const len = [...p.text.replace(/\s/g, '')].length;
      total += len;
      if (len > 60) bad(`重點「${p.text.slice(0, 12)}…」有 ${len} 字，超過 60 字`);
      if (!/^(\d+:)?\d{1,2}:\d{2}$/.test(p.t)) bad(`時間「${p.t}」格式不對，要 m:ss`);
      if (p.lesson !== undefined) {
        const n = lessonSteps.get(p.lesson);
        if (n === undefined) bad(`指向不存在的課程「${p.lesson}」`);
        else if (p.step !== undefined && (p.step < 1 || p.step > n)) bad(`${p.lesson} 只有 ${n} 步，沒有第 ${p.step} 步`);
      } else if (p.step !== undefined) bad('有 step 就必須寫 lesson');
    }
    if (total > 600) bad(`重點總長 ${total} 字，超過 600 字。這是摘要，不是文字版`);
    for (const banned of ['transcript', 'captionsText', 'subtitles']) {
      if (banned in (d as unknown as Record<string, unknown>)) bad(`出現 ${banned} 欄位：逐字稿是紅線`);
    }
  }
  for (const m of digestModules) {
    for (const t of m.techniques?.items ?? []) {
      if (t.lesson && !lessonSteps.has(t.lesson)) {
        issues.push({ code: 'BAD_PREREQUISITE', where: `technique · ${t.id}`, detail: `指向不存在的課程「${t.lesson}」` });
      }
    }
  }

  // 曲風鼓點格：每列 16 格、只有 x 與 .，速度落在配方卡的 BPM 範圍內
  for (const g of genres) {
    const p = PATTERNS[g.slug];
    const where = `genre · ${g.slug} · 鼓點格`;
    if (!p) {
      issues.push({ code: 'BAD_PREREQUISITE', where, detail: '缺少鼓點格（content/genres/patterns.ts）' });
      continue;
    }
    if (p.bpm < g.tempo.bpmMin || p.bpm > g.tempo.bpmMax) {
      issues.push({ code: 'BAD_PREREQUISITE', where, detail: `BPM ${p.bpm} 不在 ${g.tempo.bpmMin}–${g.tempo.bpmMax}` });
    }
    for (const r of p.rows) {
      if (!/^[x.]{16}$/.test(r.steps)) issues.push({ code: 'BAD_PREREQUISITE', where, detail: `${r.label} 必須是 16 格 x／.` });
    }
  }

  if (issues.length > 0) {
    console.error(`\n內容驗證失敗，共 ${issues.length} 個問題：\n`);
    printIssues(issues);
    console.error('\n建置中止。修好上面的問題再跑一次。');
    process.exit(1);
  }

  if (lessons.length === 0 && genres.length === 0) {
    console.log('  （目前還沒有內容。P1 起會逐課加入。）');
  }

  console.log('內容驗證通過 ✅');
}

main();
