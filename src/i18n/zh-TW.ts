import type { ArchId, PracticeMode, TopicId } from "@/lib/types";

const zhTW = {
  meta: {
    title: "機車筆試練習",
    description:
      "台灣機車駕照筆試練習，使用公路局 115.1 版 808 題文字題庫；完整新制題庫共 1,050 題，正式筆試 50 題含 15 題危險感知題。",
    ogDescription: "公路局 115.1 版機車筆試題庫 808 題，易錯題、錯題本與正式配比模擬。",
  },
  shell: {
    appName: "機車筆試練習",
    edition: "公路局題庫 · 115.1 版",
    nav: { hub: "學習中心", scenes: "情境", traps: "易錯", exam: "模擬考", sheet: "數字" },
    navMain: "主要",
    navMobile: "行動",
    language: "語言",
  },
  arches: {
    arch1: { numeral: "一", title: "正確觀念與態度", blurb: "交通觀念、駕駛態度與法規知識" },
    arch2: { numeral: "二", title: "主動停讓文化", blurb: "路口停讓、行人安全與大型車風險" },
    arch3: { numeral: "三", title: "安全駕駛能力", blurb: "車距、燈光、事故處置與行車安全" },
  } satisfies Record<ArchId, { numeral: string; title: string; blurb: string }>,
  topics: {
    cargo: { short: "貨物裝載", full: "貨物裝載" },
    accidents: { short: "事故預防及處理", full: "事故預防及處理" },
    prohibited: {
      short: "禁止不當行為",
      full: "禁止不當行為（酒駕、不使用手機、危險駕駛）",
    },
    inspection: { short: "行車檢查", full: "行車檢查（設備、燈光）" },
    general: {
      short: "平交道、強制險、環保駕駛、特殊天候、駕駛道德",
      full: "平交道、強制險、環保駕駛、特殊天候、駕駛道德",
    },
    intersections: { short: "路口安全", full: "路口安全（有號誌路口、無號誌路口、停讓行人）" },
    "large-vehicles": {
      short: "注意大型車行駛及轉彎",
      full: "注意大型車行駛及轉彎（內輪差、視野死角、不並行）",
    },
    turning: { short: "轉彎", full: "轉彎（左右轉、迴轉）" },
    "on-the-road": {
      short: "行駛中應注意事項",
      full: "行駛中應注意事項（保持安全車距、注意前車狀況）",
    },
    lights: { short: "正確使用燈光", full: "正確使用燈光（頭燈、霧燈、方向燈）" },
  } satisfies Record<TopicId, { short: string; full: string }>,
  home: {
    heroAlt: "停在台灣山路觀景處的深綠色街車，遠方是晨霧中的山巒",
    eyebrow: "機車筆試・公路局題庫 115.1 版",
    titleLine1: "轉油門可以很猛，",
    titleLine2: "選答案要很穩。",
    intro:
      "808 題文字題，從易錯題到正式配比模擬，一步步把考照準備好。正式筆試 50 題、30 分鐘，85 分及格。",
    ctaTraps: "從易錯 15 題開始",
    ctaExam: "文字題模擬考",
    hero: {
      scenesLabel: "道路情境",
      dragHint: "拖曳畫面可環顧四周",
      practiceScene: (n: number) => `練這個情境 ${n} 題`,
      viewOnMap: "看情境地圖",
      sceneAlt: (name: string) => `3D 道路情境：${name}`,
    },
    stats: {
      seen: "做過",
      accuracy: "正確率",
      attempts: (n: number) => `${n} 次作答`,
      notStarted: "還沒開始",
      review: "待複習",
      reviewHint: "最近一次答錯",
      best: "最佳正確率",
      bestHint: "文字題練習",
      notPracticed: "尚未練習",
    },
    hardRate: (rate: number) => `易錯題正確率 ${rate}%。數字題、否定題和圖示題值得多花時間。`,
    archesHeading: "機車文字題庫三個架構",
    archMeta: (numeral: string, from: number, to: number, share: number) =>
      `架構${numeral} · ${from}–${to} · 正式配比 ${share}%`,
    draw20: "抽 20 題",
    tools: {
      mistakes: "錯題本",
      mistakesBody: (n: number) =>
        n ? `${n} 題還沒訂正。答對一次就移出。` : "答錯的題會堆在這裡。",
      signs: "圖示題",
      signsBody: "圖示題直接附上官方題庫插圖，按圖判讀。",
      unseen: "還沒做過",
      unseenBody: "只抽這台裝置沒出現過的題。",
      sheet: "必背數字",
      sheetBody: "罰鍰、距離、速度、年限。選項故意放得很近。",
      hazard: "危險感知影片",
      hazardBody:
        "正式考試有 15 題危險感知題（30%）；808 題文字 PDF 不含此類題目。本站另提供公路局 10 支練習影片。",
      bookmarks: "收藏",
      bookmarksBody: "作答時按書籤，之後集中再看。",
    },
    searchLabel: "搜題號或關鍵字",
    searchPlaceholder: "例如 酒測、30公尺、42",
    noMatch: "沒有相符的題。",
    footer:
      "題目與答案依交通部公路局機車駕照筆試題庫（115.1 版）整理；此 PDF 是完整 1,050 題新制題庫中的 808 題文字題，圖示題已附上題庫原圖。法規如有更新，請以交通部法規查詢系統公告為準。進度只存在這台裝置。",
    links: {
      bankPdf: "開啟公路局機車題庫 PDF",
      rules: "交通部法規查詢系統",
      officialExam: "監理服務網完整新制模擬考",
    },
    transfer: {
      title: "備份與搬移進度",
      hint: "把這台裝置的進度存成檔案，再到另一台裝置匯入。（之後會有登入後自動同步。）",
      export: "匯出進度",
      import: "匯入進度",
      confirm: (file: string) => `用「${file}」取代這台裝置上的進度？`,
      replace: "取代",
      cancel: "取消",
      done: "已匯入進度。",
      error: (reason: string) => `無法匯入：${reason}`,
    },
    reset: {
      ask: "清除這台裝置上的練習紀錄？",
      confirm: "清除",
      cancel: "取消",
      button: "清除練習紀錄",
    },
  },
  hub: {
    title: "學習中心",
  },
  menu: {
    open: "選單",
    close: "關閉選單",
    practice: "練習",
    reference: "參考",
    progress: "我的進度",
  },
  landing: {
    tagline: "騎進每一題的現場",
    exam: "模擬考",
    spots: (n: number) => `${n} 個重點`,
    related: "相關題目",
    relatedTitle: (scene: string) => `${scene}的相關題目`,
    practiseSpot: (name: string, n: number) => `${name} 練 ${n} 題`,
    explore: "探索",
    done: "完成",
  },
  practice: {
    titles: {
      traps: "易錯專練",
      mistakes: "錯題本",
      signs: "圖示題練習（題目附圖）",
      unseen: "還沒做過",
      bookmarks: "收藏",
      arch: "架構練習",
      topic: "主題練習",
      spot: "情境練習",
      scene: "情境練習",
      random: "隨機練習",
      one: "單題",
    } satisfies Record<PracticeMode, string>,
    archFallback: "架構",
    topicFallback: "主題",
    count: (n: number) => `${n} 題，答完核對正確答案`,
    loading: "正在抽題。",
    emptyTitle: (title: string) => `${title}是空的`,
    empty: {
      mistakes: "目前沒有待訂正的題。答錯的題會出現在這裡，答對一次就移出。",
      bookmarks: "作答時按書籤，收藏的題會集中在這裡。",
      unseen: "這台裝置上的題都做過了。可以回頭刷易錯，或開始文字題練習。",
      other: "這個範圍沒有題目。",
    },
    goTraps: "去易錯專練",
    back: "返回",
    itemNav: "上一題與下一題",
    itemShort: (id: number) => `第 ${id} 題`,
    prevItem: "上一題",
    nextItem: "下一題",
  },
  exam: {
    loading: "正在組卷。",
    intro:
      "正式筆試為 50 題、30 分鐘、85 分及格，其中 15 題為危險感知題（30%）。此處只練 35 題文字題，按官方文字類別配比抽題，不包含影片題，也不計正式及格分數。",
    title: "文字題練習",
    subtitle: "35 題 · 文字題限時練習",
    officialLink: "前往監理服務網完整新制模擬考",
  },
  session: {
    prev: "上一題",
    next: "下一題",
    finish: "看這輪結果",
    submit: (answered: number, total: number) => `交卷 · 已答 ${answered}/${total}`,
    keyboardHint: "鍵盤 1、2、3 作答，左右方向鍵換題。",
    timeLeft: (m: number, s: number) => `剩餘 ${m} 分 ${s} 秒`,
    questionNav: "題號",
    navItem: (n: number, answered: boolean, flagged: boolean) =>
      `第 ${n} 題${answered ? "，已作答" : ""}${flagged ? "，已標記" : ""}`,
    confirmLabel: "確認交卷",
    unansweredWarn: (n: number) => `還有 ${n} 題空白。空白依錯誤計分。`,
    submitAnyway: "仍要交卷",
    keepGoing: "回去作答",
  },
  question: {
    officialNo: (id: number) => `官方題號 ${id}`,
    practised: (seen: number, right: number) => `已練習 ${seen} 次 · 答對 ${right} 次`,
    flag: "標記稍後再看",
    bookmark: "收藏這題",
    imageAlt: (id: number) => `官方題庫第 ${id} 題插圖`,
    figurePrompt: "請依上方官方題庫插圖判讀。",
    viewPdf: (id: number) => `查看官方 PDF 原題（第 ${id} 題）`,
    options: "選項",
    correct: "答對",
    incorrect: "答錯",
    memo: "個人備忘",
    memoHelp: "自動儲存於這台裝置",
    memoPlaceholder: "記下這題的重點或容易混淆的地方…",
  },
  plan: {
    title: "學習計畫",
    intro: "填上日期、選每天練幾題，看看什麼時候能把題庫刷完一輪、兩輪、三輪。",
    // The sentence is split around four date pickers.
    sentence: ["你的駕訓班課程從", "到", "。筆試在", "，路考在", "。"],
    dateLabels: {
      classStart: "駕訓班開始日",
      classEnd: "駕訓班結束日",
      writtenExam: "筆試日期",
      skillExam: "路考日期",
    },
    countdown: (label: string, days: number) =>
      days > 0 ? `距離${label} ${days} 天` : days === 0 ? `今天${label}` : `${label}已過`,
    written: "筆試",
    skill: "路考",
    writtenShort: "筆試",
    skillShort: "路考",
    paceTitle: "每天練習",
    pace: (n: number) => `每天 ${n} 題`,
    roundsTitle: "三輪進度",
    roundsNote: (bank: number) => `一輪 = 作答 ${bank} 題（重複作答也算）。`,
    roundLabel: (n: number) => `第 ${n} 輪`,
    roundDone: "已完成",
    finishOn: (date: string, days: number) =>
      days === 0 ? `今天完成（${date}）` : `${date} 完成，還有 ${days} 天`,
    beforeExam: "筆試前完成",
    afterExam: "趕不上筆試",
    suggest: (rounds: number, n: number) => `要在筆試前一天完成 ${rounds} 輪，每天要練 ${n} 題。`,
    suggestTooMany: (n: number) =>
      `要在筆試前完成 3 輪需要每天 ${n} 題，超過上限。先以 2 輪為目標：`,
    use: (n: number) => `改成每天 ${n} 題`,
    noExam: "填上筆試日期，就能看到每天建議練幾題。",
    chart: {
      title: "累積作答題數",
      actual: "實際",
      planned: "計畫",
      classPeriod: "駕訓班期間",
      aria: "累積作答題數圖：實線是實際作答，虛線是依目前速度的計畫，橫線標示三輪的目標。",
    },
  },
  admin: {
    title: "管理員",
    intro:
      "管理員登入後，練習進度會在你的每台裝置之間自動同步。訪客不需要登入，進度只存在自己的裝置。",
    notConfigured:
      "管理員登入尚未設定。請在 Vercel 專案的環境變數加上 ADMIN_PASSWORD 與 SESSION_SECRET，再重新部署。",
    username: "帳號",
    password: "密碼",
    signIn: "登入",
    signOut: "登出",
    signedIn: "已登入為管理員",
    syncing: "同步中…",
    synced: (time: string | null) => (time ? `已同步（${time}）` : "已同步"),
    syncError: "同步失敗，稍後會再試。",
    syncNow: "立即同步",
    noDatabase: "尚未連接資料庫，進度暫時只存在這台裝置。",
    syncExplained:
      "在任何裝置登入，進度都會合併同步：每題取練習次數較多的紀錄，收藏、備忘、模擬考與每日題數也會合併，不會互相覆蓋。",
    guestNote: "只有管理員需要登入。訪客直接使用即可，進度存在自己的裝置。",
    comingSoon: "題目、解說與照片的編輯功能會在下一階段加入。",
    errors: {
      invalid: "帳號或密碼不正確。",
      locked: "嘗試次數太多，請 15 分鐘後再試。",
      unconfigured: "管理員登入尚未設定。",
      network: "連線失敗，請稍後再試。",
    },
    cloudSynced: "進度已同步",
    cloudSyncing: "進度同步中",
    cloudError: "進度同步失敗",
  },
  photos: {
    title: "實際長什麼樣",
    enlarge: "放大照片",
    close: "關閉",
    credit: (author: string, license: string) =>
      `攝影：${author}（${license === "CC0" ? "CC0" : "公有領域"}）`,
  },
  result: {
    examEyebrow: "文字題練習結果",
    practiceEyebrow: "這一輪",
    percentSuffix: "% 正確率",
    outOf: (total: number) => ` / ${total}`,
    examSummary: (c: number, t: number) =>
      `答對 ${c}/${t} 題。這是文字題練習正確率；本站不含正式考試的危險感知與情境題。`,
    practiceSummary: (c: number) => `答對 ${c} 題。答錯的題會進錯題本，答對一次就移出。`,
    time: (m: number, s: number) => `用時 ${m} 分 ${s} 秒`,
    retakeExam: "再練一回",
    againTraps: "再練一輪易錯",
    reviewMistakes: "只複習錯題",
    toggleLog: (open: boolean, misses: number) =>
      `${open ? "收合" : "展開"}作答紀錄 · ${misses ? `${misses} 題需複習` : "全對"}`,
    questionNo: (id: number) => `題號 ${id}`,
    right: "答對",
    wrong: "答錯",
    hardTag: "易錯",
    figureReview: "圖示題，請依插圖判讀。",
    youPicked: (option: string) => `你選了：${option}`,
    blank: "這題空白。",
    correctAnswer: (option: string) => `正確答案：${option}。`,
  },
  scenes: {
    title: "情境地圖",
    intro: (n: number, scenes: number) =>
      `把 ${n} 題依「在哪裡會遇到」分到 ${scenes} 個道路情境。點一個重點，就練跟它有關的全部題目。`,
    practiceScene: (n: number) => `練這個情境 ${n} 題`,
    practiceSpot: (n: number) => `練 ${n} 題`,
    alsoNote: "虛線框：主要屬於別的情境，這裡也適用",
    legendTitle: "練習次數",
    legendWrong: "最近一次答錯",
    chipLabel: (id: number, seen: number, right: number, wrong: boolean) =>
      seen
        ? `第 ${id} 題 · 練習 ${seen} 次 · 答對 ${right} 次${wrong ? " · 最近一次答錯" : ""}`
        : `第 ${id} 題 · 還沒練習`,
    coverage: (done: number, total: number) => `已練 ${done} / ${total} 題`,
    coverageAria: (detail: string) => `各練習次數的題數：${detail}`,
    timesLabel: (label: string) => `練習 ${label} 次`,
    questionLink: (id: number) => `第 ${id} 題`,
  },
  sheet: {
    title: "必背數字",
    intro: (n: number) =>
      `這些題的選項只差一個數字或年限。先記正解裡的數字，再回去看整題。共 ${n} 題。`,
    placeholder: "搜 酒、公尺、罰鍰、年",
    searchLabel: "搜尋數字題",
    archHeading: (numeral: string, title: string) => `架構${numeral} · ${title}`,
    questionNo: (id: number) => `題號 ${id}`,
    dontConfuse: (decoys: string[]) => `不要記成 ${decoys.join("、")}`,
    noMatch: "沒有相符的數字題。",
  },
  hazard: {
    title: "危險感知影片",
    intro:
      "官方新制題庫共 1,050 題；公路局公布的 115.1 版 PDF 含 808 題文字題，不含危險感知題。正式筆試共 50 題、30 分鐘、85 分及格，其中 15 題為危險感知題（30%）。此頁提供公路局 10 支練習影片，並非完整危險感知題庫。考試規則及交通法規如有更新，請以交通部公告為準。觀看時留意遮蔽物、視線死角與交通參與者可能的動向。",
    video: (n: number) => `影片 ${n}`,
    fallback: "若畫面空白，改開公路局原始檔",
    officialExam: "前往監理服務網完整新制模擬考",
    rules: "查閱交通部現行交通法規",
  },
  error: {
    title: "頁面出了點問題",
    fallback: "發生未預期的錯誤。",
    retry: "重新載入",
  },
};

/** Same shape as the Chinese dictionary, with every string or function widened. */
type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => string
    ? (...args: A) => string
    : { [K in keyof T]: Widen<T[K]> };

export type Messages = Widen<typeof zhTW>;
export default zhTW satisfies Messages;
