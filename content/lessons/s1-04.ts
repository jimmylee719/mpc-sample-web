import type { Lesson } from '@/types/lesson';

export const s1_04: Lesson = {
  id: 's1-04',
  slug: 'firmware-update',
  season: 1,
  index: 4,
  title: '開機第一件事：韌體更新',
  outcome: '一台跑在官方最新韌體上的機器',
  minutes: 25,
  chapters: ['為什麼先做', '更新前的準備', '更新中', '更新之後'],
  needsComputer: true,
  firmwareVerified: '1.4.0',
  verifiedDate: '2026-12-13',
  prerequisites: ['s1-02'],
  sources: [
    'Akai 官方支援：MPC Sample Firmware Update（2026-12-13 重新查核）：1.4 建議 Windows 10／11 與 macOS 用 MPC Sample Updater 程式，開機時按住 CHOP、MUTE、SAMPLE SELECT，接 USB-C 後按 UPDATE MPC SAMPLE；iOS 用 Manual Firmware Upload；USB-C 孔的 iPhone／iPad 用隨附線，Lightning 孔要 Lightning 對 USB 3 相機轉接器＋20W USB-C 電源＋能傳資料的 USB-A 對 USB-C 線；未提及 Android',
    'Akai 官方使用手冊 v1.4.0 (RevA) Setup > Firmware Updates：網址 mpc-sample.local，連不上改輸入 192.168.155.1；網頁會自動讀出目前韌體版本；更新到 v1.4 建議用 MPC Sample Desktop Updater，或下載更新檔用網頁的 Manual Firmware Upload；Windows 10 改用 akaipro.com/mpc-sample 下載頁的 MPC Sample Firmware Update 程式；也可用 inMusic Software Center；Project 選單只有 Load／Save／New／SD Card Access',
    'Akai 官方影片《Getting Started with MPC Sample | How to Update MPC Sample》0:10：先開機再接上附的 USB-C 線，到指定網址按 Update，會自動下載最新韌體並更新，完成後自動重開機',
  ],
  checkpoints: [
    '機器已經更新到官方最新韌體 1.4.0（2026-11-24）',
    '更新之前的專案已經先存過一次',
    '你知道只用官方韌體，不碰第三方韌體',
    '你知道自己的系統要走瀏覽器還是走桌面程式',
  ],
  steps: [
    // ── 第 1 段 · 為什麼先做 ────────────────────────────
    {
      ch: 0,
      say: '這是全站唯一需要電腦的一課。<b>先更新韌體，再開始學</b>。舊韌體會讓後面的課對不上。好消息是幾乎不用裝東西。',
      targets: ['r_power'],
      screen: { t1: 'POWER' },
      hear: '—',
    },
    {
      ch: 0,
      say: '背板那個 <b>USB-C</b> 孔就是更新用的。它同時負責充電、音訊、MIDI。',
      targets: ['r_usb'],
      screen: { t1: 'USB' },
      hear: '—',
      note: {
        kind: 'warn',
        title: '不要用只能充電的線',
        body: '有些 USB-C 線只有電源腳位。用不能傳資料的線，電腦不會看到機器。',
      },
    },

    // ── 第 2 段 · 更新前的準備 ──────────────────────────
    {
      ch: 1,
      say: '更新前先把電充飽。<b>更新中途沒電</b>是最容易出事的狀況。',
      targets: ['r_power', 'r_usb'],
      screen: { t1: 'POWER' },
      hear: '—',
    },
    {
      ch: 1,
      say: '<b>按住 SHIFT 再按 PAD 16</b> 打開 Project 選單。先把手上的專案存起來。',
      targets: ['p16'],
      shift: true,
      screen: { t1: 'SAVE PROJECT' },
      hear: '—',
      note: {
        kind: 'warn',
        title: '尚未驗證',
        body: '更新會不會影響既有專案，手冊沒寫，我們也還沒實測。先存一次比較保險。',
      },
    },

    // ── 第 3 段 · 更新中 ────────────────────────────────
    {
      ch: 2,
      say: '照手冊順序：先用 <b>USB-C</b> 接上電腦，<b>再開機</b>。更新是<b>用瀏覽器</b>做的，不必裝軟體。',
      targets: ['r_usb', 'r_power'],
      screen: { t1: 'USB' },
      hear: '—',
      note: {
        kind: 'tip',
        title: '手機也能更新',
        body: 'iPhone、iPad 也可以，下一段有手機的接法。Android 官方沒寫，尚未驗證。',
      },
    },
    {
      ch: 2,
      say: '在瀏覽器網址列輸入 <b>mpc-sample.local</b>。連不上就改用 <b>192.168.155.1</b>。',
      targets: ['r_usb'],
      screen: { t1: 'UPDATING' },
      hear: '—',
      note: {
        kind: 'tip',
        title: '本站不轉寫官方步驟',
        body: '畫面上要按哪裡以官方頁面為準。我們不改寫也不翻譯，避免官方改版就過期。',
      },
    },
    {
      ch: 2,
      say: '在網頁上按 <b>Update</b>。它會自己下載最新韌體 1.4.0，再寫進機器。',
      targets: ['r_usb'],
      screen: { t1: 'UPDATING' },
      hear: '—',
      note: {
        kind: 'tip',
        title: '更新到 1.4 的提醒',
        body: '官方影片只示範開機、接線、開網址、按 Update 四步。手冊 v1.4.0 另外建議更新到 1.4 時改用桌面版 Updater。或先下載更新檔，再用網頁的 Manual Firmware Upload。裝了 inMusic Software Center 的話，也能用它檢查與套用更新。',
      },
    },
    {
      ch: 2,
      say: '更新到 1.4，官方建議用 <b>MPC Sample Updater</b> 程式。Windows 10 只能走這條。',
      targets: ['r_usb'],
      screen: { t1: 'UPDATING' },
      hear: '—',
      note: {
        kind: 'tip',
        title: '去哪裡下載',
        body: '到 akaipro.com 的 MPC Sample 下載頁。Mac、Windows 10、Windows 11 都有。',
      },
    },
    {
      ch: 2,
      say: '用程式更新要進 Update Mode。<b>開機同時按住 CHOP、MUTE、SAMPLE SELECT</b>。',
      targets: ['chop', 'mute', 'ssel'],
      screen: { t1: 'UPDATE MODE' },
      hear: '—',
    },
    {
      ch: 2,
      say: '再用 <b>USB-C</b> 接電腦，打開程式按 <b>UPDATE MPC SAMPLE</b>，等它跑完。',
      targets: ['r_usb'],
      screen: { t1: 'UPDATING' },
      hear: '—',
      note: {
        kind: 'tip',
        title: '想先在網頁上練一遍',
        body: '模擬器頁最下面有「韌體更新練習」，電腦、iPhone 三種接法都能一步一步點。',
      },
    },
    {
      ch: 2,
      say: '用手機更新：先在手機下載韌體檔。USB-C 孔的 iPhone、iPad 用隨附的 <b>USB-C</b> 線直接接。',
      targets: ['r_usb'],
      screen: { t1: 'USB' },
      hear: '—',
    },
    {
      ch: 2,
      say: '手機瀏覽器開 <b>mpc-sample.local</b>。按 <b>Manual Firmware Upload</b>，選剛下載的檔案。',
      targets: ['r_usb'],
      screen: { t1: 'UPDATING' },
      hear: '—',
      note: {
        kind: 'tip',
        title: 'Lightning 孔的 iPhone',
        body: '要 Apple 的 Lightning 對 USB 3 相機轉接器。充電孔插 20W USB-C 電源。再用能傳資料的 USB-A 對 USB-C 線接機器。',
      },
    },
    {
      ch: 2,
      say: '更新跑起來之後<b>不要拔線</b>，不要關電源，不要按任何鍵。等它自己跑完。',
      targets: ['r_usb', 'r_power'],
      screen: { t1: 'UPDATING' },
      hear: '—',
      note: {
        kind: 'warn',
        title: '官方唯一的明確警告',
        body: '官方支援頁只強調一件事：更新進行中不要拔線。跑完機器會自己重開。',
      },
    },

    // ── 第 4 段 · 更新之後 ──────────────────────────────
    {
      ch: 3,
      say: '更新完成後機器會<b>自己重新開機</b>。等它開好就好，不用去按 <b>POWER</b>。',
      targets: ['r_power'],
      screen: { t1: 'BOOTING…', tabs: ['', '', ''], bots: ['', '', ''] },
      hear: '—',
    },
    {
      ch: 3,
      say: '再接上電腦打開 <b>mpc-sample.local</b>，網頁會自動讀出目前版本。本站以韌體 <b>1.4.0</b> 為基準。',
      targets: ['r_usb'],
      screen: { t1: 'USB' },
      hear: '—',
      note: {
        kind: 'warn',
        title: '版本看更新網頁',
        body: '手冊寫的是：更新網頁連上後會自動讀出目前韌體版本。手冊列的 Project 選單沒有版本頁。機器螢幕上能不能看版本，手冊沒寫，尚未驗證。',
      },
    },
    {
      ch: 3,
      say: '按 <b>PLAY</b> 確認機器一切正常。接下來的課都可以放心跟做了。',
      targets: ['play'],
      screen: { t1: 'SEQ 01  ▶  90 BPM' },
      hear: '示範節奏正常播放',
      note: {
        kind: 'win',
        title: '第 4 課完成',
        body: '你的機器現在跑在官方韌體上。之後每次官方更新，記得回來看韌體對照頁。',
      },
    },
  ],
};
