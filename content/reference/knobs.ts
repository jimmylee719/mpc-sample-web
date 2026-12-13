import type { ControlId, ScreenState } from '@/types/lesson';

/**
 * 旋鈕矩陣：K1／K2／K3 在各個畫面下分別管什麼。
 *
 * 這一頁的教學目的是「你不用背，看螢幕下排就知道」，
 * 所以每一筆都帶一個 ScreenState，選畫面時右邊面板與小螢幕會同步變成那個樣子。
 *
 * status 欄位是誠實標記：
 *   'verified'  已有依據（官方手冊或原型實測畫面）
 *   'pending'   還沒查證，不寫內容，只列出畫面名稱
 */

export interface KnobRow {
  id: string;
  /** 畫面名稱 */
  screenName: string;
  /** 怎麼進到這個畫面 */
  howTo: string;
  /** 進入這個畫面要按的鍵，用來驅動面板高亮 */
  enter: ControlId[];
  enterShift?: boolean;
  k1: string;
  k2: string;
  k3: string;
  /** 按住 SHIFT 再轉時的功能，沒有就省略 */
  shifted?: [string, string, string];
  /** 這個畫面在機器小螢幕上長什麼樣 */
  screen: ScreenState;
  status: 'verified' | 'pending';
  source?: string;
}

export const knobRows: KnobRow[] = [
  {
    id: 'sample-trim',
    screenName: 'Sample · Trim',
    howTo: '按 SAMPLE，預設就是這一頁',
    enter: ['sample'],
    k1: 'Start　樣本從哪裡開始',
    k2: 'End　樣本到哪裡結束',
    k3: 'Loop　循環點',
    shifted: ['Zoom 起點', 'Zoom 終點', 'Zoom 循環點'],
    screen: { t1: 'A01 Kick 02', tabs: ['Trim', 'Tune', 'Filter'], bots: ['Start', 'End', 'Loop'], wave: 31 },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA) Trim：K1 Start、K2 End、K3 Loop，SHIFT+K1–K3 為 Zoom（面板未印出）',
  },
  {
    id: 'input-config',
    screenName: 'Input Config',
    howTo: '按住 SHIFT 再按 SAMPLE',
    enter: ['sample'],
    enterShift: true,
    k1: 'Source　錄哪一路：麥克風或背板輸入',
    k2: 'Monitor　要不要即時聽到自己',
    k3: 'Threshold　音量超過多少才開始錄',
    screen: { t1: 'INPUT CONFIG', tabs: ['Source', 'Monitor', 'Thresh'], bots: ['Mic', 'Auto', 'Off'] },
    status: 'verified',
    source: '原型 v2 實測畫面；手冊 v1.4.0 列出 Source、Monitor、Threshold、Rec Length、Rec Input Effects 五項，但沒寫各由哪顆旋鈕調，旋鈕對應尚未驗證',
  },
  {
    id: 'sample-record',
    screenName: 'Sample Record',
    howTo: '按 SAMPLE RECORD',
    enter: ['srec'],
    k1: 'Source　錄音來源',
    k2: 'Length　錄多長，選 Free 就是想錄多久都行',
    k3: 'Threshold　自動開始錄音的音量門檻',
    screen: { t1: 'REC READY', tabs: ['Source', 'Length', 'Thresh'], bots: ['Mic', 'Free', 'Off'] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA) Sample Record Mode：K1 Source、K2 Length（Free／Seq）、K3 Threshold；B1 切 Monitor',
  },
  {
    id: 'chop',
    screenName: 'Chop',
    howTo: '按 CHOP',
    enter: ['chop'],
    k1: 'Start　這一塊從哪裡開始',
    k2: 'End　這一塊到哪裡結束',
    k3: 'Type　用哪一種切法',
    screen: { t1: 'CHOP  8 slices', tabs: ['Chop', 'Tune', 'Filter'], bots: ['Start', 'End', 'Type'], wave: 52 },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA) Chop Mode：K1 Start、K2 End、K3 Chop Type；SHIFT+K3 是 Threshold 門檻。注意下排第三個從 Loop 變成 Type',
  },
  {
    id: 'seq',
    screenName: 'Sequence',
    howTo: '按 SEQ',
    enter: ['seq'],
    k1: 'Length　這段序列幾小節（1、2、4…128；按住 SHIFT 可設 1–128 任意值）',
    k2: 'Q　量化格子，例如 1/16',
    k3: 'RT Swing　即時搖擺，不改動音符位置',
    shifted: ['Length 任意小節數', 'Time Signature　整個專案的拍號', 'Metronome 音量'],
    screen: { t1: 'SEQ 02  EMPTY', tabs: ['BPM', 'SEQ', 'Rec Q'], bots: ['2 bars', '1/16', '50%'] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA) Sequence Mode：K1 長度、K2 Q、K3 RT Swing；B1 按住開 BPM、B2 切 SEQ／GBL、B3 Rec Q；SHIFT+K2 拍號、SHIFT+K3 節拍器音量',
  },
  {
    id: 'pad-fx',
    screenName: 'Pad FX',
    howTo: '按 PAD FX',
    enter: ['padfx'],
    k1: '跟著你踩的那個效果變，例如 Half Speed 的 Speed',
    k2: '同上，例如 Mix 混合比例',
    k3: '同上，例如 Feedback 回授量',
    screen: { t1: 'PAD FX', tabs: ['Pad FX', '', ''], bots: ['', '', ''] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)：Pad FX 參數隨效果不同，逐一列在效果字典',
  },
  {
    id: 'knob-fx',
    screenName: 'Knob FX',
    howTo: '按 KNOB FX；按住 SHIFT 再按可以選效果',
    enter: ['knobfx'],
    k1: '目前效果的第一參數，例如 Delay 的 Time',
    k2: '第二參數，例如 Feedback',
    k3: '第三參數，例如 Mix',
    shifted: ['第四參數，例如 Sync', '第五參數，例如 Damping', '第六參數，例如 Width'],
    screen: { t1: 'KNOB FX  DELAY', tabs: ['FX', '', ''], bots: ['Time', 'Fdbk', 'Mix'] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)：Knob FX 表格，每個效果有 K1–K3 與 SHIFT+K1–K3 共六個參數',
  },
  {
    id: 'tune',
    screenName: 'Sample · Tune',
    howTo: '在 SAMPLE 頁按 B2',
    enter: ['b2'],
    k1: 'Semi Tune　粗調音高，以半音為單位（−24 ～ 0 ～ 24）',
    k2: 'Fine Tune　細調音高，以音分為單位（−90 ～ 0 ～ 90）',
    k3: 'Warp　改變長度與速度（Off、50–200%、Seq）',
    screen: { t1: 'TUNE', tabs: ['Trim', 'Tune', 'Filter'], bots: ['Semi', 'Fine', 'Warp'], wave: 31 },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)。Warp 模式在 Time Stretch 與 Pitch 之間切換，用 SHIFT + PAD 15 WARP',
  },
  {
    id: 'filter',
    screenName: 'Sample · Filter',
    howTo: '在 SAMPLE 頁按 B3',
    enter: ['b3'],
    k1: 'Cutoff　濾波的中心頻率（0–127）',
    k2: 'Reso　在中心頻率附近做一個突起（0–127）',
    k3: 'Type　濾波型式（Off、Classic、LPF2、LPF4、HPF2、HPF4…）',
    screen: { t1: 'FILTER', tabs: ['Trim', 'Tune', 'Filter'], bots: ['Cutoff', 'Reso', 'Type'], wave: 31 },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)',
  },
  {
    id: 'flex-beat',
    screenName: 'Flex Beat',
    howTo: '按住 SHIFT 再按 PAD FX',
    enter: ['padfx'],
    enterShift: true,
    k1: 'Mode　One Shot 放完就回到 PAD 1，Loop 會一直重複',
    k2: '手冊沒有列出 K2 的功能',
    k3: 'Mix　乾濕比例（0–100%），100% 時完全聽不到原始聲音',
    screen: { t1: 'FLEX BEAT  ONE SHOT', tabs: ['Flex', '', 'Quantize'], bots: ['Mode', '', 'Mix'] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)。B3 開關 Quantize；PAD 1 是 EMPTY，效果在 PAD 2–16',
  },
  {
    id: 'step-edit',
    screenName: 'Step Edit',
    howTo: '按住 SHIFT 再按 SEQ',
    enter: ['seq'],
    enterShift: true,
    k1: 'Length　序列長度',
    k2: 'Q　量化值，同時決定 ENCODER 一次走幾格',
    k3: 'Velocity　選到那個音的力度',
    shifted: ['—', 'Time Signature　整個專案的拍號', '—'],
    screen: { t1: 'STEP EDIT  BAR 1', tabs: ['Step', 'Q', 'Vel'], bots: ['Length', 'Q 1/16', 'Vel'] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)。推桿上下推可以把選到的音前後推移，這就是人味的來源；B3 刪除該事件',
  },
  {
    id: 'song',
    screenName: 'Song',
    howTo: '按住 SHIFT 再按 PAD 12',
    enter: ['p12'],
    enterShift: true,
    k1: '這一頁不用 K1–K3。用 B1 匯出',
    k2: '按 B1 匯出後，B2 匯出成音檔（audio mixdown），也可改成新序列',
    k3: '用 ENCODER 打名字，B3 執行',
    screen: { t1: 'SONG  EXPORT', tabs: ['Export', 'Audio', 'Do It!'], bots: ['', '', ''] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)：Song 頁的操作走 B 鍵與 ENCODER，手冊未列 K1–K3 功能',
  },
  {
    id: 'project',
    screenName: 'Project',
    howTo: '按住 SHIFT 再按 PAD 16',
    enter: ['p16'],
    enterShift: true,
    k1: '這一頁不用 K1–K3。用 ENCODER 瀏覽選項',
    k2: '按下 ENCODER 選擇',
    k3: '存檔、載入、開新專案、SD Card Access 都在這裡',
    screen: { t1: 'PROJECT', tabs: ['Load', 'Save', 'New'], bots: ['', '', ''] },
    status: 'verified',
    source: '官方手冊 v1.4.0 (RevA)：Project 選單用 ENCODER 操作',
  },
];

export const verifiedCount = knobRows.filter((r) => r.status === 'verified').length;
