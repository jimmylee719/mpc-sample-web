import type { DigestModule } from '@/types/digest';

/** 影片重點 · s1。規則見 types/digest.ts */
export const module_s1: DigestModule = {
  digests: [
    // ── 官方 · Navigation and Sounds ─────────────────────
    {
      youtubeId: 'Q3DzJ2t6p68',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '官方第一集：從開機、換鼓組、錄序列，一路導覽到效果、取樣與背板。',
      points: [
        { t: '0:18', text: '開機自動載入示範專案，A 到 H 八個 Bank 各有一套不同風格的鼓組。' },
        { t: '0:54', text: '按住 PAD BANK 切換到別套鼓組，馬上聽到整套聲音換掉。', lesson: 's1-01', step: 7 },
        { t: '1:15', text: 'SEQ 模式：亮黃色 pad 已有序列，暗黃色是空的，選到的會閃綠。', lesson: 's1-01', step: 19 },
        { t: '1:34', text: '按住 TAP TEMPO 轉 ENCODER 改速度，再按 SEQ RECORD 與 PLAY 開錄。', lesson: 's1-01', step: 21 },
        { t: '1:54', text: '錄錯了按 SHIFT 加 UNDO 復原，REDO 再做回來。', lesson: 's1-02', step: 27 },
        { t: '2:22', text: '按住 NOTE RPT 敲 pad 會照拍子連打，上排按鍵換快慢，適合錄 hi-hat。' },
        { t: '2:44', text: '按住 ERASE 再按 pad，把那顆的音符從序列擦掉。', lesson: 's1-02', step: 26 },
        { t: '3:31', text: '麥克風錄好後用旋鈕修頭尾，SHIFT 加 PAD 13 把多餘部分真的切掉。', lesson: 's1-02', step: 15 },
        { t: '4:33', text: '按住 pad 推 FADER 調那顆音量；SHIFT 加 PAD 9 換推桿要管的參數。', lesson: 's1-03', step: 20 },
        { t: '8:29', text: 'SHIFT 加 PAD 11 再敲 pad，把帶效果的節奏連效果一起收成新樣本。', lesson: 's1-02', step: 29 },
        { t: '12:09', text: 'Sample Recall 一直在背景錄，SHIFT 加 SAMPLE REC 撈回剛彈的旋律。', lesson: 's1-05', step: 9 },
        { t: '12:36', text: '電池燈綠色飽電、琥珀色約剩 30%、閃紅要充電。', lesson: 's1-03', step: 7 },
      ],
      conflicts: [
        '8:50 把一種切片方式叫作 transients。手冊 v1.3.0 的名稱是 Threshold，本站一律用 Threshold。',
        '6:39 字幕把 Flex Beat 寫成 flex speed，是自動字幕聽錯，面板絲印是 FLEX BEAT。',
      ],
    },

    // ── 官方 · Recording with the Built-in Microphone ────
    {
      youtubeId: 'iOEawVwkI8Y',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '用內建麥克風，在節奏播放中錄一段剛好一輪長的打擊樂。',
      points: [
        { t: '0:20', text: '來源已是麥克風，Rec Length 設成 Sequence，長度就跟序列一樣。', lesson: 's1-02', step: 10 },
        { t: '0:32', text: '先播序列，再敲目標 pad，它會等這一輪結束才開始錄。' },
        { t: '0:51', text: '錄滿一輪自動停，新樣本已經在 pad 上。' },
        { t: '1:08', text: '用 FADER 調好音量，再用序列錄音把它敲進節奏裡。' },
        { t: '1:28', text: '換另一顆 pad 用同樣方式再錄一段拍手。' },
        { t: '2:24', text: '進 KNOB FX 選殘響，只套在剛錄的兩顆 pad 上，再調乾濕比。' },
      ],
    },

    // ── 官方 · Editing Samples ───────────────────────────
    {
      youtubeId: 'SojM-PAZ8iY',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: 'SAMPLE 模式下三顆 B 鍵各有兩到三頁，逐頁介紹能調什麼。',
      points: [
        { t: '0:18', text: 'Trim 頁用下排旋鈕調起點終點，按住 SHIFT 可以放大看。' },
        { t: '0:41', text: '修好後 SHIFT 加 PAD 13，把範圍外的部分切掉。', lesson: 's1-02', step: 15 },
        { t: '0:49', text: 'Loop 點也在 Trim 頁設定，按住 SHIFT 可把循環點鎖在樣本上。' },
        { t: '0:56', text: '再按 B1 到 Mix：每顆 pad 的音量與聲像。', lesson: 's1-03', step: 25 },
        { t: '1:05', text: '再按一次到 Envelope：Attack、Decay 與力度敏感度。', lesson: 's1-03', step: 26 },
        { t: '1:17', text: 'Tune 頁：半音、微調與 Warp 時間伸縮開關。' },
        { t: '1:31', text: '再按 Tune 到 Play：單音或複音、16 組 Mute Group、Offset。', lesson: 's1-03', step: 27 },
        { t: '1:53', text: 'Filter 頁有七種濾波器；再按一次是濾波器包絡。' },
        { t: '2:20', text: 'SHIFT 加 SAMPLE SEL 存樣本，取名、選磁碟、按 DO IT。', lesson: 's1-05', step: 6 },
      ],
      conflicts: [
        '0:25 提到也能用 ENCODER 修剪，接著說按住 SHIFT 放大，但沒講清楚是轉哪顆。本站依手冊寫 SHIFT 加 K1–K3 放大。',
      ],
    },

    // ── 官方 · Using the Sequencer ───────────────────────
    {
      youtubeId: '1vMGz735pe8',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '序列模式的畫面、複製與清除、SHIFT 加 pad 的序列功能，一直到 Song 與存檔。',
      points: [
        { t: '0:13', text: '每個 Bank 16 段序列，共 128 段。亮黃有內容，暗黃是空的。' },
        { t: '0:46', text: 'SHIFT 加 ERASE（COPY）再按目的 pad，把整段序列複製過去。' },
        { t: '1:03', text: '按住 ERASE 再按序列 pad，把那一段整個清掉。' },
        { t: '1:43', text: '上排三鍵：BPM、Global BPM、Rec Quantize。', lesson: 's1-03', step: 28 },
        { t: '2:21', text: '下排：小節數 1 到 128、量化格、即時 Swing。', lesson: 's1-02', step: 23 },
        { t: '2:55', text: '按住 SHIFT：K2 改拍號、K3 改節拍器音量，節拍器可設只在錄音時響。', lesson: 's1-03', step: 29 },
        { t: '3:28', text: 'SHIFT 加 PAD 2／3 讓序列長度減半或加倍。', lesson: 's1-03', step: 14 },
        { t: '3:51', text: 'PAD 4 是 COUNT-IN 開關，PAD 6／7 讓音符速度減半或加倍。' },
        { t: '4:06', text: 'SHIFT 加 PAD 12 進 Song，把序列照順序插入排成整首。' },
        { t: '4:37', text: 'Song 可匯出成音檔，或合併成一段新的長序列。' },
        { t: '5:10', text: '存專案時按住 SHIFT 打大寫，也能選存到記憶卡。', lesson: 's1-05', step: 16 },
        { t: '5:46', text: '按 SEQ RECORD 再按 PLAY 會先數拍，之後可以一路疊錄不必停。', lesson: 's1-02', step: 24 },
      ],
    },

    // ── 官方 · How to Update ─────────────────────────────
    {
      youtubeId: 'L8g18bvb7Sw',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '用手機或電腦經 USB-C 更新韌體，整個流程不到一分鐘。',
      points: [
        { t: '0:10', text: '先開機，再用附的 USB-C 線接上電腦或手機。', lesson: 's1-04', step: 5 },
        { t: '0:17', text: '開官方網址，按 Update，自動下載最新韌體並更新。', lesson: 's1-04', step: 7 },
        { t: '0:26', text: '更新完會自動重新開機，可以直接開始做音樂。', lesson: 's1-04', step: 11 },
      ],
    },

    // ── 官方 · Load and Save Projects ────────────────────
    {
      youtubeId: 'CwHIOyGUOYU',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: 'Project 選單裡的載入、只載入鼓組、存檔與開新專案的差別。',
      points: [
        { t: '0:04', text: 'SHIFT 加 PAD 16 打開 Project 選單。', lesson: 's1-05', step: 1 },
        { t: '0:13', text: '載入可選內建或外接記憶卡；載入專案會蓋掉記憶體裡的一切。', lesson: 's1-05', step: 2 },
        { t: '0:22', text: '只載入一套鼓組會換掉聲音，但序列會保留。' },
        { t: '0:37', text: 'Save Project 可以取名，存到內建或記憶卡。', lesson: 's1-05', step: 8 },
        { t: '0:50', text: 'New Project 給你一張空白畫布。', lesson: 's1-05', step: 3 },
      ],
    },

    // ── 官方 · Sample Recall ─────────────────────────────
    {
      youtubeId: 'CYXo4-L4Cgk',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: 'Sample Recall 在背景一直錄，忘了按錄音也能把剛剛彈的撈回來。',
      points: [
        { t: '0:00', text: '它持續在背景錄最近 25 秒。', lesson: 's1-05', step: 9 },
        { t: '0:21', text: 'SHIFT 加 SAMPLE REC，把剛才那段放到一顆新的 pad。' },
        { t: '0:29', text: '用 Trim 修頭尾，就得到跟剛才一樣的樂句。' },
        { t: '0:49', text: '放大波形，把起點對準鼓點。' },
        { t: '1:02', text: '打開 LOOP 讓它一直循環，再加濾波器做 lo-fi 感。' },
      ],
      conflicts: [
        '0:00 說 25 秒，與手冊內文一致，但手冊規格表寫 30 秒。實機確認前本站兩種說法並列。',
      ],
    },

    // ── 官方 · Overview ──────────────────────────────────
    {
      youtubeId: 'VqJUlCJCRw4',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '官方產品總覽：硬體規格、四個效果引擎、取樣與 Recall，再現場做幾段節奏。',
      points: [
        { t: '0:44', text: '2 GB RAM、8 GB 內建空間、電池約 5 小時，內建喇叭與麥克風。' },
        { t: '1:47', text: '原廠超過 1600 個樣本、100 多套鼓組，8 個 Bank 共 128 顆 pad。' },
        { t: '2:41', text: '按 pad 推 FADER 改音量；SHIFT 切換後可改聲像、音高、濾波。', lesson: 's1-03', step: 19 },
        { t: '4:23', text: 'Step Edit 可以插入或刪除音符，用 FADER 把音符推離格子。' },
        { t: '6:24', text: '16 Levels 按住 SHIFT 可切成力度或濾波，不只是音高。' },
        { t: '7:52', text: 'Pad FX 按住 pad 再按 Latch 可以鎖住效果。' },
        { t: '8:50', text: 'Knob FX 有 28 種效果，可以只套在指定的 pad 上。' },
        { t: '10:05', text: 'SHIFT 加 PAD 5 打開總輸出的 Color Compressor。' },
        { t: '11:56', text: '在 Chop 裡亂彈後用 Recall 撈回，再 Trim 修好當新素材。' },
        { t: '16:20', text: '再按 Trim 依序翻到 Mix、Envelope；Tune 旁是 Warp 與 Play。', lesson: 's1-03', step: 25 },
        { t: '18:25', text: '錄 USB 來源時把長度設成 Sequence，敲 pad 等你按 PLAY。' },
      ],
      conflicts: [
        '14:18 把一種切法叫 transients。手冊的名稱是 Threshold，以手冊為準。',
        '14:45、16:16 說按住 SHIFT 用 ENCODER 放大。手冊寫的是 SHIFT 加 K1–K3 放大，沒寫 ENCODER 能放大，尚未驗證。',
      ],
    },

    // ── 社群 · NervousCook$ EP-18 ────────────────────────
    {
      youtubeId: 'IOyc0pxaGoA',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '錄第一段序列前，速度、量化、節拍器、數拍、Swing 怎麼設。',
      points: [
        { t: '0:12', text: '先設好 BPM，量化選 1/16，打開節拍器與數拍。' },
        { t: '0:33', text: '長度先用兩小節，Swing 加到約 54%。' },
        { t: '0:40', text: '按住 SHIFT 可以改拍號，K3 調節拍器音量。', lesson: 's1-03', step: 29 },
        { t: '1:11', text: '按 SEQ RECORD 不會馬上錄，要再按 PLAY 才數拍開始。', lesson: 's1-02', step: 24 },
      ],
    },

    // ── 社群 · Masta Kraft ───────────────────────────────
    {
      youtubeId: 'SoEmA-JMa10',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '從空白專案做完一首 boom bap：切鼓、切旋律、Warp、貝斯、效果與存檔。',
      points: [
        { t: '0:38', text: 'SHIFT 加 PAD 16 選 New Project 清空，從記憶卡載入素材。' },
        { t: '3:32', text: '把每顆 pad 想成一個容器，進 Chop 就是在編那顆裡的切片。' },
        { t: '4:49', text: '每個樣本最多切 16 片，手冊也這樣寫。' },
        { t: '5:12', text: '鼓 loop 用 Threshold 切，再用 SHIFT 加 Extract 把好的放到空 pad。' },
        { t: '6:40', text: '沒有交換 pad 功能，用 SHIFT 加 ERASE（COPY）搬位置。' },
        { t: '7:18', text: 'Mix 頁降 hi-hat 音量，Envelope 頁縮短 Decay 讓鼓更緊。' },
        { t: '12:48', text: 'Warp 調速度；SHIFT 切換保留音高或連音高一起變。' },
        { t: '14:18', text: '疊錄前先把序列複製一份當備份，錄壞了刪掉重來。' },
        { t: '18:56', text: '低頻太多就用 Filter 頁的高通濾波器切掉。' },
        { t: '19:20', text: '貝斯用 SHIFT 切 Note On，再開 16 Levels 選 Tune 彈旋律。' },
        { t: '22:30', text: 'Knob FX 的參數旁有箭頭時，按 SHIFT 會看到第二組設定。' },
        { t: '24:58', text: 'SHIFT 加 PAD 5 開 Color Compressor 讓整體更有衝勁。' },
      ],
      conflicts: [
        '27:20 說可以把專案存成 .xpj。.xpj 是 MPC 桌面軟體的格式，本機手冊沒有這個選項，不要照做。',
        '5:12 說用 SHIFT 加「第一顆 Q-Link」放大。本機沒有 Q-Link，那是 K1。',
      ],
    },

    // ── 社群 · Ave Mcree（DJ AB）────────────────────────
    {
      youtubeId: 'b6uyqzjX0Ys',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '開新專案、組鼓組、修剪與切旋律、錄序列，最後排 Song 並存檔。',
      points: [
        { t: '1:05', text: 'SHIFT 加 PAD 16 開新專案，pad 會回到空的狀態。' },
        { t: '3:51', text: 'SHIFT 加 PAD 1 打開 Full Level，輕敲也是最大力度。' },
        { t: '4:14', text: '用 FADER 把每顆鼓的音量混到平衡。' },
        { t: '7:44', text: '設好起點終點，SHIFT 加 PAD 13 把樣本修短。', lesson: 's1-02', step: 15 },
        { t: '10:57', text: '跟著樣本按 TAP TEMPO，粗估它的速度。' },
        { t: '11:50', text: 'SHIFT 加 TAP TEMPO 切換節拍器。' },
        { t: '17:08', text: '貝斯用 SHIFT 加 CHOP 切成 Note On，放開 pad 就停。' },
        { t: '18:43', text: '播放中按住 ERASE 即時擦音符，SHIFT 加 UNDO 救回來。', lesson: 's1-02', step: 26 },
        { t: '19:42', text: 'SHIFT 加 COPY 再按 pad，複製序列做出變化版。' },
        { t: '20:40', text: 'SHIFT 進 Song，敲 pad 插入序列，排完可匯出或轉成新序列。' },
      ],
      conflicts: [
        '9:40 把 K3 叫作 Q-Link。本機沒有 Q-Link，那是 K1–K3 旋鈕。',
      ],
    },

    // ── 社群 · NervousCook$ EP-05 ────────────────────────
    {
      youtubeId: 'NPyfCGaPN6w',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '面板逐區走一遍：模式鍵、B 鍵與 K 旋鈕、SHIFT 第二功能、走帶鍵。',
      points: [
        { t: '0:37', text: '開機預設在 SAMPLE 模式，選到的 pad 會在螢幕與 pad 上亮黃色。' },
        { t: '1:16', text: '三顆 B 鍵翻頁：Trim／Mix／Envelope、Tune／Play、Filter／Filter Env。', lesson: 's1-03', step: 25 },
        { t: '3:17', text: 'SHIFT 打開按鍵與 pad 下方的紅字功能，再按一次同一鍵離開。', lesson: 's1-03', step: 8 },
        { t: '4:04', text: '按 PAD BANK 往下一個 Bank，SHIFT 加 PAD BANK 往回。', lesson: 's1-01', step: 9 },
        { t: '4:47', text: '按住 ERASE 敲 pad 是擦除，SHIFT 加 ERASE 是複製。' },
        { t: '5:01', text: 'NOTE RPT 的速度用上排鍵選，SHIFT 加 NOTE RPT 切三連音。' },
        { t: '6:16', text: 'SHIFT 加 TAP TEMPO 開關節拍器。' },
        { t: '6:50', text: '+／− 用來移動，SHIFT 加它們是 UNDO 與 REDO。' },
        { t: '7:26', text: '連按兩下 STOP 會連長樣本的尾巴一起停掉。' },
      ],
      conflicts: [
        '1:55 說旋鈕要先轉一段才「接上」。手冊寫 K1–K3 預設是 Scaled，一轉就跟著動；他描述的較像 Pickup，可能是個人設定不同。',
      ],
    },

    // ── 社群 · sonicstate（Andy Mac）────────────────────
    {
      youtubeId: '_s3X2KtTHgc',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: 'Akai 的示範者在媒體節目上介紹本機：規格、Chop、序列、四個效果引擎與外接合成器取樣。',
      points: [
        { t: '1:26', text: '電池約 5 小時；他說 USB-C 約 20 分鐘充飽，這點官方規格未見。' },
        { t: '1:42', text: 'Free 長度每顆 pad 最多約 20 分鐘，Sequence 長度跟序列一樣長。' },
        { t: '3:53', text: '在 Chop 裡按住 SHIFT 可把喜歡的切片 Extract 到自己的 pad。' },
        { t: '7:38', text: 'Pad FX 有 16 種，靠按壓力道控制，最多同時四個。' },
        { t: '9:18', text: 'Knob FX 有 28 種，可以只指定某幾顆 pad。' },
        { t: '13:58', text: '空 pad 可以送 MIDI 去彈外接合成器，再取樣回來。' },
        { t: '15:16', text: '錄序列時轉濾波器，動作會被記成自動化，可用 ERASE 擦掉。' },
        { t: '17:01', text: 'Sample Recall 固定在背景錄 25 秒，長度不能改。' },
      ],
      conflicts: [
        '3:15 把切法叫 transient。手冊名稱是 Threshold。',
        '1:29 說約 20 分鐘充飽電。手冊沒有這個數字，本站不採用。',
      ],
    },

    // ── 社群 · NervousCook$ EP-06 ────────────────────────
    {
      youtubeId: 'eutkUTlRBj0',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: 'Project 選單四個選項：載入、存檔、開新專案、SD Card Access。',
      points: [
        { t: '0:20', text: 'New Project 會問要不要全部清掉，選 Yes 就是空白專案。', lesson: 's1-05', step: 3 },
        { t: '0:45', text: '取名時轉 ENCODER 選字，用 + 與 − 移到要改的那一格。', lesson: 's1-05', step: 17 },
        { t: '0:58', text: '按住 SHIFT 是大寫；上排三鍵是刪字、取消與 DO IT。', lesson: 's1-05', step: 19 },
        { t: '1:39', text: '載入時按中間那格 Internal，切換成記憶卡。' },
        { t: '1:51', text: 'SD Card Access 讓電腦直接讀寫記憶卡；按 Exit 前先在電腦退出。', lesson: 's1-05', step: 14 },
      ],
    },

    // ── 社群 · NervousCook$ EP-36 ────────────────────────
    {
      youtubeId: 'rIaTl9tInPs',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '兩種 Recall：撈回聲音變成樣本，或撈回敲過的 pad 變成序列。',
      points: [
        { t: '0:04', text: 'SAMPLE REC 與 SEQ REC 下面各有一個 RECALL。' },
        { t: '0:55', text: 'Recall 收的是 Input Config 選的來源，例如 Resample 或麥克風。' },
        { t: '1:36', text: 'SHIFT 加 SAMPLE REC 撈回聲音，畫面會說放到哪顆 pad。', lesson: 's1-05', step: 9 },
        { t: '3:10', text: 'SHIFT 加 SEQ REC 撈回的是演奏，直接變成一段新序列。', lesson: 's1-05', step: 10 },
        { t: '5:28', text: '它不會幫你算速度，跟著節拍器彈，撈回來才對得上。' },
      ],
    },

    // ── 社群 · Killa Vic ─────────────────────────────────
    {
      youtubeId: 'p56_Xlwm3Xs',
      source: 'captions',
      digestedDate: '2026-12-13',
      gist: '兩分鐘從 New Project 開始：設速度、載入鼓聲、設 Mute Group、存檔。',
      points: [
        { t: '0:10', text: 'SHIFT 加 PAD 16，用 ENCODER 選 New Project，確認清空。', lesson: 's1-05', step: 3 },
        { t: '0:26', text: '用 TAP TEMPO 敲速度，也能按住它轉 ENCODER 微調。' },
        { t: '0:42', text: 'SAMPLE SEL 選內建或記憶卡的聲音，每次先敲空 pad 再載入。' },
        { t: '1:20', text: '把幾顆鼓設成同一個 Mute Group，讓它們互相打斷。' },
        { t: '1:54', text: 'SHIFT 加 PAD 16 存檔，用 + 鍵移動游標輸入名字。' },
      ],
    },
  ],

  techniques: {
    id: 'video-s1',
    title: '從影片整理 · Season 1',
    note: '這些技巧出自 Season 1 對照的官方與社群影片，依字幕整理。已對照手冊 v1.4.0 的標「已驗證」；其餘社群來源是社群做法，不是規則。',
    items: [
      {
        id: 's1v-note-repeat',
        title: '用 NOTE RPT 錄 hi-hat，連打自動對齊拍子',
        when: '手指打不出穩定的十六分音符 hi-hat。',
        how: '按住 NOTE RPT 再按住 hi-hat 的 pad，它會照拍子一直連打。速度用螢幕上排三鍵選，按住 SHIFT 再按 NOTE RPT 切成三連音。錄序列時這樣打，就是整齊的 hi-hat。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Navigation and Sounds》2:22；三連音依面板絲印 TRIPLET',
        lesson: 's1-02',
      },
      {
        id: 's1v-copy-seq',
        title: '疊錄前先把序列複製一份',
        when: '要在一段好聽的序列上繼續加東西，怕弄壞。',
        how: '在 SEQ 模式選好序列，按住 SHIFT 再按 ERASE（COPY），再按一顆空的序列 pad。之後在副本上錄，錄壞了用 ERASE 加 pad 把整段清掉，再複製一次。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Using the Sequencer》0:46、1:03；備份的用法出自 Masta Kraft《How MPC Sample Actually Works》14:18',
        lesson: 's1-02',
      },
      {
        id: 's1v-global-bpm',
        title: 'Global BPM 決定每段序列能不能有自己的速度',
        when: '切到另一段序列時速度突然變了，或你想讓前奏比較慢。',
        how: '在 SEQ 畫面上排第二格是 Global BPM。打開時所有序列共用一個速度；關掉時每段序列各自記住自己的速度。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Using the Sequencer》1:51',
        lesson: 's1-01',
      },
      {
        id: 's1v-metro-mode',
        title: '節拍器可以設成只在錄音時響',
        when: '播放時不想聽到節拍器，錄音時又需要它。',
        how: '按住 SHIFT 再按 TAP TEMPO（METRO）切換節拍器行為：關、一直響、只在錄音時響。音量在序列畫面按住 SHIFT 轉 K3。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Using the Sequencer》2:55',
        lesson: 's1-03',
      },
      {
        id: 's1v-song-to-seq',
        title: 'Song 排好之後可以合併成一段長序列',
        when: '想用一顆 pad 播完整首，或要在整首上即時加效果。',
        how: '在 Song 頁按匯出，除了存成音檔，還能選匯出成一段新序列。它會把整首排列攤平成一段長序列，放在一顆序列 pad 上。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Using the Sequencer》4:37',
        lesson: 's1-05',
      },
      {
        id: 's1v-knobfx-pads',
        title: 'Knob FX 只套在剛錄的那幾顆 pad',
        when: '只想讓拍手有殘響，鼓不要。',
        how: '進 KNOB FX 選好效果後，選要套用的 pad，只有那幾顆會進效果。也可以改回全部 pad。再用旋鈕調乾濕比。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Recording with the Built-in Microphone》2:24',
      },
      {
        id: 's1v-note-on',
        title: '貝斯用 Note On，放開 pad 聲音就停',
        when: '長音貝斯每敲一下都響到底，收不住。',
        how: '選好那顆 pad，按住 SHIFT 再按 CHOP（NOTE ON）。之後按住 pad 才發聲，放開就停。再配 16 Levels 就能彈出有長短的貝斯線。',
        status: 'official-video',
        source: 'Akai 官方影片《Getting Started with MPC Sample | Navigation and Sounds》10:42；按鍵依面板絲印 NOTE ON，Ave Mcree 影片 17:08 也同樣示範',
      },
      {
        id: 's1v-16lev-type',
        title: '16 Levels 不只排音高，也能排力度或濾波',
        when: '想讓一顆 hi-hat 在 16 顆 pad 上有 16 種輕重。',
        how: '開 16 Levels 後按住 SHIFT 再按 16 LEVELS（TYPE），在音高、力度與濾波之間切換。力度模式拿來錄 hi-hat 的輕重最方便。',
        status: 'official-video',
        source: 'Akai 官方影片《MPC Sample | Overview》6:24；《Navigation and Sounds》10:02',
      },
      {
        id: 's1v-color-comp',
        title: 'SHIFT 加 PAD 5 叫出總輸出的 Color Compressor',
        when: '整體聽起來太扁，想讓鼓更有衝勁。',
        how: '按住 SHIFT 再按 PAD 5（COMPRESSOR），打開套在整個輸出上的壓縮器。先從旁通開始，慢慢加 Amount 比較前後差別。',
        status: 'official-video',
        source: 'Akai 官方影片《MPC Sample | Overview》9:58',
      },
      {
        id: 's1v-mute-group',
        title: '把 hi-hat 設成同一個 Mute Group',
        when: '開鈸響太久，跟閉鈸疊在一起很亂。',
        how: '在 SAMPLE 模式按兩次 B2 到 Play 頁，把那幾顆 pad 的 Mute Group 設成同一個號碼。之後敲其中一顆，會把同組正在響的另一顆切掉。',
        status: 'verified',
        source: 'Akai 官方使用手冊 v1.4.0 (RevA)：B2 在 Tune 與 Play 之間循環，Play 頁 K2 為 Mute Group，同組最後彈的 pad 會停掉同組其他樣本（已與社群影片 Killa Vic《How to start a new beat from the Akai MPC SAMPLE》1:20 說法相符）',
        lesson: 's1-03',
      },
      {
        id: 's1v-tap-sample-bpm',
        title: '用 TAP TEMPO 粗估一段樣本的速度',
        when: '拿到一段不知道 BPM 的樣本，想讓序列速度跟它對上。',
        how: '播放樣本，跟著它的拍子連按幾下 TAP TEMPO，再到 SEQ 畫面看 BPM 變成多少。只是粗估，之後再用耳朵微調。',
        status: 'community',
        source: '社群做法：Ave Mcree《MPC SAMPLE - How to Make your First Beat》10:57',
      },
      {
        id: 's1v-sd-eject',
        title: 'SD Card Access 結束前，先在電腦上退出記憶卡',
        when: '用 SD Card Access 把檔案搬到電腦之後。',
        how: '傳完先在電腦上把那個磁碟安全退出，再回機器按 B1 離開 SD Card Access。',
        status: 'verified',
        source: 'Akai 官方使用手冊 v1.4.0 (RevA) Project > SD Card Access：先在電腦上安全退出，再按 B1 離開（已與社群影片 NervousCook$《MPC Sample EP-06 - Load & Save Projects》2:07 說法相符）',
        lesson: 's1-05',
      },
    ],
  },
};
