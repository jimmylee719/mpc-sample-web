/**
 * 每個曲風一小節的鼓點示意（16 格，一格 = 十六分音符）。
 *
 * 依各曲風配方卡「④ 鼓組結構拆解」的落點文字排出來，是讓耳朵先抓到骨架的起點，
 * 不是唯一答案。'x' = 有，'.' = 沒有。三連音曲風（Footwork）用十六分格近似。
 *
 * voice 對應模擬器的合成鼓：kick 大鼓、snare 小鼓、clap 拍手、hat 閉鈸、
 * open 開鈸、rim 邊擊、tom 低筒（拿來當 808／log drum 的位置示意）。
 */
export type BeatVoice = 'kick' | 'snare' | 'clap' | 'hat' | 'open' | 'rim' | 'tom';

export interface BeatRow {
  voice: BeatVoice;
  /** 顯示名稱，對應配方卡上的鼓組名稱 */
  label: string;
  steps: string;
}

export interface GenrePattern {
  bpm: number;
  /** 0 = 不搖擺，100 = 最大；十六分音符的偶數格往後推 */
  swing: number;
  rows: BeatRow[];
  note?: string;
}

const H8 = 'x.x.x.x.x.x.x.x.';
const H16 = 'xxxxxxxxxxxxxxxx';
const OFF = '..x...x...x...x.';
const FOUR = 'x...x...x...x...';
const BACK = '....x.......x...';
const THREE = '........x.......';

export const PATTERNS: Record<string, GenrePattern> = {
  'boom-bap': { bpm: 90, swing: 30, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x......x..x.....' },
    { voice: 'snare', label: 'Snare', steps: BACK },
    { voice: 'hat', label: 'Closed Hat', steps: H8 },
  ] },
  'lofi-hip-hop': { bpm: 78, swing: 45, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.........x.....' },
    { voice: 'snare', label: 'Snare', steps: BACK },
    { voice: 'hat', label: 'Closed Hat', steps: H8 },
  ] },
  trap: { bpm: 140, swing: 0, rows: [
    { voice: 'tom', label: '808', steps: 'x.......x..x....' },
    { voice: 'kick', label: 'Kick', steps: 'x.......x..x....' },
    { voice: 'clap', label: 'Snare / Clap', steps: THREE },
    { voice: 'hat', label: 'Hi-hat', steps: 'x.x.x.x.x.x.xxxx' },
  ] },
  phonk: { bpm: 140, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.....x...x.....' },
    { voice: 'snare', label: 'Snare', steps: THREE },
    { voice: 'hat', label: 'Hi-hat', steps: 'x.x.x.x.x.x.xxxx' },
    { voice: 'rim', label: '牛鈴位置', steps: 'x..x..x...x.x...' },
  ] },
  reggaeton: { bpm: 95, swing: 10, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.......x.......' },
    { voice: 'snare', label: 'Snare', steps: '...x..x....x..x.' },
    { voice: 'hat', label: 'Hi-hat', steps: H8 },
  ] },
  house: { bpm: 124, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: FOUR },
    { voice: 'clap', label: 'Clap', steps: BACK },
    { voice: 'open', label: 'Open Hat', steps: OFF },
    { voice: 'hat', label: 'Closed Hat', steps: 'xx.xxx.xxx.xxx.x' },
  ] },
  'tech-house': { bpm: 125, swing: 10, rows: [
    { voice: 'kick', label: 'Kick', steps: FOUR },
    { voice: 'clap', label: 'Clap', steps: BACK },
    { voice: 'hat', label: 'Shaker', steps: H16 },
    { voice: 'tom', label: 'Bass', steps: '..x...x..x.x..x.' },
  ] },
  techno: { bpm: 135, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: FOUR },
    { voice: 'clap', label: 'Clap', steps: BACK },
    { voice: 'hat', label: 'Hi-hat', steps: OFF },
  ] },
  'jersey-club': { bpm: 135, swing: 0, note: '鼓組合的排法很多，這是其中一種。', rows: [
    { voice: 'kick', label: 'Kick 組合', steps: 'x..x..x.x.x.x...' },
    { voice: 'snare', label: 'Snare', steps: '............x...' },
    { voice: 'rim', label: '人聲碎片位置', steps: '....xxxx........' },
  ] },
  footwork: { bpm: 160, swing: 0, note: '原本是三連音，這裡用十六分格近似。', rows: [
    { voice: 'kick', label: 'Kick', steps: 'x..x..x..x..x...' },
    { voice: 'clap', label: 'Clap', steps: '............x...' },
    { voice: 'rim', label: 'Conga / Rim', steps: '.x..x..x..x..x..' },
  ] },
  afrobeats: { bpm: 105, swing: 15, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.....x...x.....' },
    { voice: 'hat', label: 'Shaker', steps: H16 },
    { voice: 'tom', label: 'Conga', steps: '...x..x....x..x.' },
    { voice: 'rim', label: 'Rim', steps: '........x.......' },
  ] },
  'uk-garage': { bpm: 134, swing: 55, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x......x..x.....' },
    { voice: 'snare', label: 'Snare', steps: BACK },
    { voice: 'hat', label: 'Closed Hat', steps: H16 },
  ] },
  dancehall: { bpm: 97, swing: 10, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x......x........' },
    { voice: 'snare', label: 'Snare', steps: '...x....x.......' },
    { voice: 'rim', label: 'Rim', steps: '..x.....x....x..' },
    { voice: 'hat', label: 'Shaker', steps: H16 },
  ] },
  dub: { bpm: 75, swing: 15, rows: [
    { voice: 'kick', label: 'Kick', steps: THREE },
    { voice: 'snare', label: 'Snare', steps: THREE },
    { voice: 'hat', label: 'Hi-hat', steps: H8 },
    { voice: 'rim', label: '和弦 skank 位置', steps: OFF },
  ] },
  edm: { bpm: 128, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: FOUR },
    { voice: 'clap', label: 'Clap', steps: BACK },
    { voice: 'open', label: 'Hi-hat', steps: OFF },
  ] },
  'drum-and-bass': { bpm: 174, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.........x.....' },
    { voice: 'snare', label: 'Snare', steps: THREE },
    { voice: 'hat', label: 'Hi-hat / Ghost', steps: H16 },
  ] },
  amapiano: { bpm: 112, swing: 15, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.....x.........' },
    { voice: 'hat', label: 'Shaker', steps: H16 },
    { voice: 'rim', label: 'Rim / Clap', steps: '...x.....x....x.' },
    { voice: 'tom', label: 'Log drum', steps: 'x..x..x...x.....' },
  ] },
  jungle: { bpm: 168, swing: 0, note: '實際上會把鼓切片打亂重排，這只是骨架。', rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.........x.....' },
    { voice: 'snare', label: 'Snare', steps: '....x..x.x..x...' },
    { voice: 'hat', label: 'Ghost note', steps: H16 },
  ] },
  dubstep: { bpm: 140, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.........x.....' },
    { voice: 'snare', label: 'Snare', steps: THREE },
    { voice: 'hat', label: 'Hi-hat', steps: FOUR },
  ] },
  hardstyle: { bpm: 155, swing: 0, rows: [
    { voice: 'kick', label: '大鼓衝擊', steps: FOUR },
    { voice: 'tom', label: '大鼓尾巴', steps: '.x...x...x...x..' },
    { voice: 'clap', label: 'Clap', steps: BACK },
    { voice: 'hat', label: 'Hi-hat', steps: OFF },
  ] },
  rnb: { bpm: 75, swing: 35, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.......x.x.....' },
    { voice: 'snare', label: 'Snare', steps: BACK },
    { voice: 'hat', label: 'Hi-hat', steps: H16 },
  ] },
  'neo-soul': { bpm: 80, swing: 45, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.....x...x.....' },
    { voice: 'snare', label: 'Snare', steps: BACK },
    { voice: 'hat', label: 'Hi-hat', steps: H16 },
  ] },
  pop: { bpm: 110, swing: 0, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.......x.......' },
    { voice: 'clap', label: 'Clap', steps: BACK },
    { voice: 'hat', label: 'Hi-hat', steps: H8 },
  ] },
  'city-pop': { bpm: 110, swing: 5, rows: [
    { voice: 'kick', label: 'Kick', steps: 'x.......x.......' },
    { voice: 'snare', label: 'Snare', steps: BACK },
    { voice: 'hat', label: 'Hi-hat / Ride', steps: H8 },
  ] },
};
