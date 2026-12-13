import type { DigestModule } from '@/types/digest';

/**
 * 影片重點 · genres（曲風配方卡）。規則見 types/digest.ts
 *
 * 曲風頁不是線性課程，所以這裡的 point 不填 lesson/step。
 * 官方影片的做法已改寫進對應配方卡的欄位（content/genres/*.ts），
 * 社群影片只以「社群做法」的語氣放進配方卡或下方的延伸技巧；機器行為已對照手冊 v1.4.0，手冊沒寫的標「尚未驗證」。
 */
export const module_genres: DigestModule = {
  digests: [
    // ── 官方：Making a Hip Hop Beat（boom-bap 配方卡）──────────
    {
      youtubeId: 'YAKswgIC1LY',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '只用原廠音色，從開新專案到加效果，做完一段嘻哈節奏。',
      points: [
        { t: '0:09', text: '先開新專案：SHIFT 加 PAD 16 進 Project，按 ENCODER 選新專案。' },
        { t: '0:17', text: '同一個選單選 Load，載入原廠 kit「MPC Legends」。' },
        { t: '0:35', text: '這組 kit 在 Bank B 也有聲音。按 PAD BANK 換組，SHIFT 加 PAD BANK 回上一組。' },
        { t: '0:43', text: '進 Sequence 選一顆空 pad 當序列，按住 TEMPO 轉 ENCODER 設速度。' },
        { t: '1:06', text: 'K1 把序列從 2 小節改成 4 小節，量化保持開啟；SHIFT 加 TAP TEMPO 設節拍器。' },
        { t: '1:21', text: '回 SAMPLE，按 SEQ REC 再按 PLAY，先錄大鼓和小鼓打底。' },
        { t: '1:49', text: '關掉節拍器，疊上 hi-hat 與 open hat，再加 snap 之類的點綴。' },
        { t: '2:28', text: '用上排 pad 的旋律音色錄一段旋律，再疊 shaker 做出 shuffle。' },
        { t: '3:45', text: '換到 Bank B 錄人聲切片。' },
        { t: '4:07', text: '挑一顆貝斯，開 16 Levels 讓它依音高鋪滿 pad，彈出貝斯線。' },
        { t: '5:10', text: 'SHIFT 加 KNOB FX 選 Vinyl Emulator，敲 pad 指定要套用的聲音。' },
        { t: '5:47', text: '收尾用 SHIFT 加 PAD FX 開 Flex Beat，用 Mix 旋鈕調效果量。' },
      ],
    },

    // ── 官方：Making a House Track（house 配方卡）──────────────
    {
      youtubeId: '4gsiz4aobfI',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '只用原廠音色做一首 House，從一個循環排成整首歌再匯出。',
      points: [
        { t: '0:38', text: '進 Sequence，亮黃色 pad 已有序列，暗的是空的；挑一顆空的開始。' },
        { t: '0:55', text: 'TEMPO 加 ENCODER 設速度，改成 4 小節，量化設 1/16。' },
        { t: '1:23', text: 'SHIFT 加 PAD 16 選 Load，在 Kits 載入「Deep House Oxygen」，會放進 Bank A。' },
        { t: '1:48', text: 'Bank B 的 Rhodes、吉他、弦樂、人聲都來自原廠音色庫，用 SAMPLE SELECT 載入。' },
        { t: '2:28', text: '依序錄大鼓（PAD 1）、Clap、Open Hat，再加反拍上的打擊。' },
        { t: '3:21', text: '換 Bank B 疊 Rhodes 和弦與人聲切片。' },
        { t: '3:55', text: 'Closed hat 用 NOTE REPEAT：錄音中按住它，再按 hat 的 pad。' },
        { t: '4:18', text: '貝斯音色先把 Tune 調到 −3，再開 16 Levels 彈貝斯線。' },
        { t: '5:31', text: 'Knob FX 選 LP Filter，敲 Rhodes 與人聲的 pad 套用，先壓到底再打開。' },
        { t: '6:14', text: 'SHIFT 加 PAD 9 讓推桿控制音量，選哪顆 pad 就調哪顆。' },
        { t: '6:47', text: '用 COPY 把序列複製到別的 pad，拿掉鼓當前奏，同法做出其他段落。' },
        { t: '7:40', text: 'SHIFT 加 PAD 12 進 Song 排段落，可匯出音檔或合成一條 24 小節長序列。' },
      ],
    },

    // ── 官方短片：Andy Mac Masterclass（pop 配方卡）────────────
    {
      youtubeId: 'UfWvMYQuQvk',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '37 秒官方短片：不懂樂理也能做，先用 16 Levels 找到對的低音。',
      points: [
        { t: '0:01', text: '不必懂樂理，先找出一個聽起來對的低音。' },
        { t: '0:07', text: '選貝斯、開 16 Levels，在 pad 上試出這首歌的調。' },
        { t: '0:15', text: '找到感覺後再實驗律動，幾個樣本就能堆出一首 house。' },
      ],
    },

    // ── 社群：Datsunn《MPC SAMPLE = BOOM BAP MACHINE!》──────────
    {
      youtubeId: 'oyuTi3qv8zk',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '社群創作者試做 boom bap：挑鼓、加 Soft Clipper、從手機取樣再 resample。',
      points: [
        { t: '0:40', text: 'Bank A 到 H 共八組，邊播邊換 Bank 就能即興出一段 live set。' },
        { t: '2:16', text: '用 SAMPLE SELECT 從自己的素材包一顆顆挑大鼓、小鼓、open hat。' },
        { t: '3:28', text: '另外疊一段 hi-hat 循環，序列設成 4 小節。' },
        { t: '3:47', text: 'Knob FX 套用到全部 pad，他習慣開 Soft Clipper 讓整體更有力。' },
        { t: '4:15', text: '用 USB-C 接手機播素材，按 SAMPLE REC 錄進來，他說可以邊錄邊切。' },
        { t: '5:07', text: '換到新的 Bank，用靜音切換要收的聲音，再 resample。' },
        { t: '5:31', text: '也示範從外接合成器直接取樣進來。' },
        { t: '6:55', text: '最後把整段匯出留存。' },
      ],
      conflicts: [
        '「邊錄邊切」手冊 v1.4.0 有寫：Sample Record 錄音時可以再敲其他 pad 來切樣本，與影片說法相符。',
        '影片從手機上的取樣服務錄素材。能不能用要看該服務的授權，本站立場見 2-2 課。',
      ],
    },

    // ── 社群：Datsunn《MPC Sample + Free Sample Pack!》──────────
    {
      youtubeId: 'VSV6T0hQ3zc',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '社群創作者用自己的免費素材包，從切片做到一段 boom bap。',
      points: [
        { t: '0:18', text: '從素材包的旋律循環開始挑，邊聽邊找可以重新切的段落。' },
        { t: '1:43', text: '把切片降調再反轉，聽起來就不像原本的素材。' },
        { t: '2:01', text: '接著挑一段鼓 break 切開。' },
        { t: '2:33', text: '切鼓時放大波形修每片的頭尾，避免前一片的聲音疊到下一片。' },
        { t: '2:49', text: '開新序列，4 小節，速度降到 94，再錄一次。' },
        { t: '3:42', text: '做到一半先快速存檔。' },
        { t: '4:24', text: '他說不一定先做鼓；先找到讓你有感覺的東西，就從那裡開始。' },
        { t: '6:38', text: '想跳出 8 小節循環，就用靜音把元素抽掉再放回來。' },
        { t: '7:53', text: '在取樣上疊新的旋律層，之後可以拿掉原取樣，只留新層。' },
      ],
    },

    // ── 社群：Sappo（jungle / drum-and-bass 配方卡）─────────────
    {
      youtubeId: 'esgLkcwAqGg',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '社群老手做 jungle 與 DnB：切 break、補大鼓、處理後撈回、排段落。',
      points: [
        { t: '6:12', text: '輸入方式有三種：即時錄、逐格輸入、事後用 Recall 撈回。' },
        { t: '6:44', text: '速度快的歌可以放慢錄（例如 175 的一半），或直接逐格輸入。' },
        { t: '8:42', text: '鼓 break 放一顆 pad，進 CHOP 選 Threshold，門檻調低才抓得到細小音頭。' },
        { t: '10:45', text: '速度設 175，量化改 1/16；1/32 留給滾奏。' },
        { t: '12:03', text: '用 DOUBLE SEQ 把序列加倍，在後半加 ghost note 做變化。' },
        { t: '13:10', text: '另找一顆大鼓疊在 break 下面補力道，他說這是 jungle 的常見做法。' },
        { t: '16:04', text: 'Knob FX 開 Soft Clipper 推大鼓，再用 Recall 把處理後的聲音撈成新樣本。' },
        { t: '18:09', text: '撈回後用 Trim（SHIFT 加 PAD 13）修乾淨，再切出單顆大鼓。' },
        { t: '19:22', text: '用推桿即時調各顆鼓的音量平衡。' },
        { t: '22:55', text: 'Sub 尾巴太長就縮短 End，再調 Amp 包絡的 Attack 與 Decay 去掉爆音。' },
        { t: '23:32', text: '用 16 Levels 即時彈貝斯線；旋律音色放在上排 pad。' },
        { t: '27:08', text: '序列複製到 2–5 號，用 Step Edit 加 ERASE 清掉鼓做前奏，現場切換段落。' },
      ],
      conflicts: [
        'Recall 長度：影片說約 25 秒。手冊規格表寫 30 秒、內文寫 25 秒，本站採內文的 25 秒。',
        'Soft Clipper：影片說三顆旋鈕是 Drive、Shape、Mix。手冊 v1.4.0 寫的正是 K1 Drive、K2 Shape、K3 Mix，與影片相符；本站效果字典已補齊。',
        'Swing：影片猜可以逐 pad 設定。本站 3-7 課依手冊寫 Q 與 Swing 是全域設定，以手冊為準。',
      ],
    },

    // ── 社群：SPVIDZ（pop 配方卡）─────────────────────────────
    {
      youtubeId: 'W4ByNAkSM0s',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '社群創作者回顧一首已發行的單曲：全程在這台機器上切、排、編，最後才過外接器材。',
      points: [
        { t: '0:56', text: '鼓 break 一律切成等長片段：容易對齊格子，也方便做變化。' },
        { t: '2:11', text: '鼓錄進 82 BPM、4 小節的序列。' },
        { t: '2:40', text: '第一段取樣切完覺得太平淡，就換一段重新找。' },
        { t: '2:48', text: '新取樣切成 8 片，挑背景裡有細節的片段來排。' },
        { t: '3:28', text: 'Tune 調到 −6：多一點味道，切片也被拉長，更貼合序列。' },
        { t: '4:11', text: '前奏就是同一段切片拿掉鼓。' },
        { t: '4:29', text: '用 16 Levels 依力度彈號角取樣，放開時意外留下好聽的尾音。' },
        { t: '5:28', text: '下一段序列開頭讓鼓停一下，正好接住那個尾音。' },
        { t: '8:24', text: 'Song Mode 排過順序，最後改成邊錄邊手動切換序列，即興排出結構。' },
        { t: '8:59', text: '錄的時候才過外接效果器，進電腦只調音量就輸出。' },
      ],
      conflicts: [
        '影片取樣了電影對白與別人作品的人聲。本站不建議這樣做，權利問題見 2-2 課。',
      ],
    },
  ],

  techniques: {
    id: 'video-genres',
    title: '從影片整理 · 曲風',
    note: '從曲風影片整理出來、不屬於單一課程主線的做法。官方影片依字幕整理；按鍵已對照手冊 v1.4.0，社群做法是個人習慣，動手前先自己試。',
    items: [
      {
        id: 'vg-copy-seq-sections',
        title: '複製序列再拿掉部分聲音，一個循環變出好幾段',
        when: '循環做好了，卻不知道怎麼變成一首歌。',
        how: '在 Sequence 模式按住 SHIFT 加 ERASE（COPY），把序列複製到另一顆 pad。把複製出來那份的鼓拿掉，就是前奏。同樣做法再做出其他段落，最後進 Song 模式排順序。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Making a House Track》6:47',
        lesson: 's3-09',
      },
      {
        id: 'vg-song-to-sequence',
        title: '把排好的整首轉成一條長序列，再即興疊效果',
        when: '想把整首當成一段來表演，或想在上面現場加效果。',
        how: '在 Song 模式排好順序後匯出。可以選匯出成音檔，或合成一條新的長序列。官方示範合成出 24 小節的序列，播放時再用 Flex Beat 即興加效果。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Making a House Track》8:09',
        lesson: 's3-09',
      },
      {
        id: 'vg-soft-clipper-all',
        title: 'Knob FX 套在全部 pad 上，當整體的推力',
        when: '整段聽起來太乾淨、不夠有力。',
        how: '社群做法：SHIFT 加 KNOB FX 選 Soft Clipper，按 B2 套用到全部 pad，K1 Drive 只開一點。手冊寫 Knob FX 可套指定 pad 或全部 pad；「當母帶用」是社群的用法。',
        status: 'community',
        source: '社群影片 Datsunn《MPC SAMPLE = BOOM BAP MACHINE!》3:47、Sappo《How to Produce Jungle & Drum and Bass on MPC Sample》16:04（社群做法）；B2 All Pads 依官方手冊 v1.4.0 (RevA) p.52',
        lesson: 's4-04',
      },
      {
        id: 'vg-recall-after-fx',
        title: '先用效果處理單顆鼓，再用 Recall 把結果撈成新樣本',
        when: '想把效果「印」進單顆鼓，又不想排一整段 resample。',
        how: '社群做法：Knob FX 開好效果，敲幾下那顆鼓，再按住 SHIFT 加 SAMPLE REC（RECALL）撈回剛剛的聲音，用 Trim 修乾淨。效果會不會一起收進去手冊沒寫，尚未驗證。手冊另有直接的做法：SAMPLE 頁按 SHIFT 加 B3（Flatten），把 Knob FX 印進樣本。',
        status: 'community',
        source: '社群影片 Sappo《How to Produce Jungle & Drum and Bass on MPC Sample》16:04；Recall 依官方手冊 v1.4.0 (RevA) p.24',
        lesson: 's3-02',
      },
      {
        id: 'vg-threshold-low',
        title: '切鼓 break 時把 Threshold 門檻調低',
        when: '切出來的片數太少，細小的 ghost note 都黏在別片裡。',
        how: 'Chop 選 Threshold，按住 SHIFT 轉 K3 把門檻往下調。手冊寫門檻越高切出的片數越少，所以調低就能切開細小的音頭。片數變多之後，再挑要用的。',
        status: 'verified',
        source: '官方手冊 v1.4.0 (RevA) Chop Mode：SHIFT+K3 Threshold，「the higher the threshold, the fewer the resulting slices」（已與社群影片 Sappo 8:42 說法相符）',
        lesson: 's2-06',
      },
      {
        id: 'vg-even-chops',
        title: '鼓 break 切成等長片段，對拍與變化都比較容易',
        when: '整段 break 當循環一直對不準格子。',
        how: '社群做法：Chop 的 K3 選 Regions 4、8 或 16，break 就會切成等長的幾片，各放一顆 pad 重新敲進序列。對格子比較容易，也能隨時改順序做變化。',
        status: 'community',
        source: '社群影片 SPVIDZ《How I used the MPC SAMPLE to make my new Single》0:56（社群做法）；Regions 等分依官方手冊 v1.4.0 (RevA) Chop Mode',
        lesson: 's2-06',
      },
      {
        id: 'vg-mute-arrange',
        title: '用靜音抽掉再放回元素，跳出 8 小節循環',
        when: '整首一直卡在同一段循環，聽起來沒有段落。',
        how: '社群做法：播放時按 MUTE 再敲 pad 把某一層靜音，過幾小節再放回來。手冊寫靜音不會刪掉序列裡的音。用耳朵找出哪一層拿掉之後最好聽，那就是新段落。',
        status: 'community',
        source: '社群影片 Datsunn《MPC Sample + Free Sample Pack! (Making a Boom Bap Beat!)》6:38（社群做法）；MUTE 依官方手冊 v1.4.0 (RevA)',
        lesson: 's5-03',
      },
      {
        id: 'vg-live-seq-switch',
        title: '錄整首時現場切換序列，邊聽邊決定結構',
        when: 'Song Mode 排好的順序聽起來太死板。',
        how: '把段落做成不同序列，播放中敲另一顆序列 pad 排隊，它會閃綠燈，等目前這段播完才接上。錄整首時就這樣即時切換段落。',
        status: 'verified',
        source: '官方手冊 v1.4.0 (RevA) Sequence Mode：「The pad for the queued sequence flashes bright green until the end of the current sequence」（已與社群影片 SPVIDZ 8:24、Sappo 27:08 說法相符）',
        lesson: 's5-02',
      },
    ],
  },
};
