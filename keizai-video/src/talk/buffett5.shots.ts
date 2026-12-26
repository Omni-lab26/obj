import type { Item, LetterItem, WebNode } from "./Scene";
import { Shot } from "./shots";

// Episode "buffett5": after Buffett, seen from wide (台本_第5版_バフェット後.md).
// One question (what changes in a world without him?) looked at from five places in turn:
// the market, the company, the votes, Japan, giving, and our own money; then the one thing
// that could not be made into a system (trust in the lender of last resort).
// The relationship map (kind "web") comes back at the start, at the turn and at the end,
// so the viewer always sees where the chapter sits.
//   node scripts/talk_stills.mjs buffett5 out/<dir> 0.5 <frames…>
//
// Colours, one per meaning for the whole video:
//   navy   バークシャー（会社・株・票）     green  寄付・財団
//   blue   選ばない投資（インデックス）     orange 日本の商社
//   shu    注意・打ち消し・まだ分からない   grey   比べる相手・決まっていない
//   brass  house accent: rules, small labels, 「番組の訳」

const BRASS_PAPER = "#8C6A2C"; // brass label on paper
const FAINT = "rgba(251,246,236,0.72)";
const NAVY_DARK = "#5079B3"; // navy, a shade lighter on dark grounds
const INDEX_DARK = "#8FC7EC"; // blue (not choosing), lighter on dark grounds
const EMPTY = "rgba(251,246,236,0.14)";

type When = { cue?: string; word?: string; delay?: number };

/** The programme's Japanese line under a quoted sentence: small brass label, then the line. */
const translation = (
  x: number,
  y: number,
  text: string,
  cue: string,
  more: { word?: string; delay?: number; until?: string; size?: number; light?: boolean } = {},
): Item[] => [
  {
    kind: "text",
    x,
    y,
    text: "番組の訳",
    font: "sans",
    size: 21,
    weight: 700,
    tracking: 0.2,
    color: more.light ? BRASS_PAPER : "brass",
    cue,
    word: more.word,
    delay: more.delay,
    until: more.until,
  },
  {
    kind: "text",
    x,
    y: y + 34,
    text,
    size: more.size ?? 38,
    weight: 800,
    lineHeight: 1.45,
    color: more.light ? "ink" : "cream",
    scrim: !more.light,
    cue,
    word: more.word,
    delay: (more.delay ?? 0) + 4,
    until: more.until,
  },
];

/** A small sans note (who counted, what is included). */
const small = (
  x: number,
  y: number,
  text: string,
  at: When & { until?: string; color?: string; size?: number; light?: boolean },
): Item => ({
  kind: "text",
  x,
  y,
  text,
  font: "sans",
  size: at.size ?? 28,
  weight: 500,
  lineHeight: 1.5,
  color: at.color ?? (at.light ? "soft" : FAINT),
  cue: at.cue,
  word: at.word,
  delay: at.delay,
  until: at.until,
});

/** A small brass caption above a figure. */
const kicker = (x: number, y: number, text: string, at: When & { until?: string; light?: boolean }): Item => ({
  kind: "text",
  x,
  y,
  text,
  font: "sans",
  size: 28,
  weight: 700,
  tracking: 0.14,
  color: at.light ? BRASS_PAPER : "brass",
  scrim: !at.light,
  cue: at.cue,
  word: at.word,
  delay: at.delay,
  until: at.until,
});

/** When the photo was taken, small, bottom left (the credit sits top right). */
const taken = (text: string, at: When & { until?: string } = {}): Item => ({
  kind: "text",
  x: 60,
  y: 1022,
  text,
  font: "sans",
  size: 22,
  weight: 500,
  color: "rgba(251,246,236,0.8)",
  scrim: true,
  fixed: true,
  ...at,
});

/** On quote cards: the narration is the programme's voice, not the speaker's. */
const reader = (at: When & { light?: boolean; y?: number; until?: string }): Item => ({
  kind: "text",
  x: 60,
  y: at.y ?? 1022,
  text: "読み上げは番組の声で、本人の声ではありません",
  font: "sans",
  size: 22,
  weight: 500,
  color: at.light ? "soft" : "rgba(251,246,236,0.8)",
  scrim: !at.light,
  fixed: true,
  cue: at.cue,
  word: at.word,
  delay: at.delay,
  until: at.until,
});

/** A chapter heading: the viewpoint on top, the chapter's question typed under it. */
const chapter = (n: string, view: string, q: string, cue: string, until?: string, light = false): Item[] => [
  { kind: "text", x: 150, y: 330, text: n, font: "sans", size: 30, weight: 700, tracking: 0.2, color: light ? BRASS_PAPER : "brass", cue, until },
  { kind: "text", x: 144, y: 380, text: view, size: 96, color: light ? "ink" : "cream", scrim: !light, cue, until },
  { kind: "rule", from: [150, 520], to: [900, 520], color: light ? BRASS_PAPER : "brass", width: 2, cue, delay: 8, until },
  { kind: "text", x: 150, y: 556, text: q, size: 52, type: true, color: light ? "ink" : "cream", scrim: !light, cue, delay: 14, until },
];

/** A big number with a small label over it. */
const figure = (
  x: number,
  y: number,
  label: string,
  value: string,
  at: When & { until?: string; color?: string; size?: number; light?: boolean },
): Item[] => [
  {
    kind: "text",
    x,
    y,
    text: label,
    font: "sans",
    size: 30,
    weight: 700,
    color: at.light ? "soft" : FAINT,
    cue: at.cue,
    word: at.word,
    delay: at.delay,
    until: at.until,
  },
  {
    kind: "text",
    x: x - 4,
    y: y + 44,
    text: value,
    size: at.size ?? 120,
    color: at.color ?? (at.light ? "ink" : "cream"),
    cue: at.cue,
    word: at.word,
    delay: (at.delay ?? 0) + 4,
    until: at.until,
  },
];

// ---------------------------------------------------------------- photos
// Existing files stand in where the media search has not delivered yet (marked 仮).
const P = {
  courthouse: "bf_courthouse_omaha.jpg",
  buffett: "bf3_buffett_2015.jpg",
  meeting: "bf3_bh_meeting_2025.jpg",
  omaha: "bf5_omaha_aerial_2026.jpg",
  nyse: "bf_nyse_facade.jpg",
  ticker: "bf_ticker_apparatus.jpg",
  kiewit: "bf4_kiewit_plaza.jpg",
  howard: "bf3_howard_2016_stage.jpg",
  abel: "bf6_iowa_wind_2016.jpg", // no licensed photo of Abel himself
  certificate: "bf4_stock_certificate.jpg",
  ford: "bf6_ford_foundation_building_2022.jpg",
  marunouchi: "bf6_mitsubishi_corp_hq_2024.jpg",
  tokyo: "bf_jp_tokyo_bluehour.jpg",
  tse: "bf_tse_exterior.jpg",
  gatesSign: "bf5_gates_fdn_sign_2012.jpg",
  ledger: "bf_ledger_blur.jpg",
  wallst: "bf_wallst_sign.jpg",
  lehman: "bf6_lehman_hq_2008.jpg",
  dusk: "bf_omaha_dusk.jpg",
};

// ---------------------------------------------------------------- the map of the whole story
// One layout, used three times: the opening tour (a13), the turn to "my view" (h02), the close (i03).
const HUB: WebNode = { id: "wb", x: 960, y: 480, label: "バフェット", sub: "1930–2026", photo: P.buffett, r: 112, color: "brass" };
const SPOKES: WebNode[] = [
  { id: "co", x: 470, y: 230, label: "会社", sub: "舵取り", color: NAVY_DARK, photo: P.meeting },
  { id: "vo", x: 1450, y: 230, label: "株の票", sub: "29.6%", color: NAVY_DARK, photo: P.certificate },
  { id: "jp", x: 380, y: 640, label: "日本の商社", sub: "5社", color: "orange", photo: P.marunouchi },
  { id: "gv", x: 1540, y: 640, label: "寄付", sub: "期限つき", color: "green", photo: P.gatesSign },
  { id: "us", x: 960, y: 790, label: "わたしたちのお金", sub: "選ばない投資", color: "blue", r: 66, photo: P.wallst },
];
const TOUR_WORDS = ["会社", "株の票", "日本", "寄付", "わたし"];
/** The hub shows on `cue`; with `tour`, each spoke and its link come in on its own word in line `tour`. */
const storyMap = (cue: string, focus: { ids: string[]; cue: string; word?: string; delay?: number }[] = [], tour?: string): Item => ({
  kind: "web",
  cue,
  nodes: [HUB, ...SPOKES.map((n, i) => (tour ? { ...n, cue: tour, word: TOUR_WORDS[i] } : { ...n, cue, delay: 6 + i * 4 }))],
  edges: SPOKES.map((n, i) => ({
    from: "wb",
    to: n.id,
    color: n.color,
    cue: tour ?? cue,
    word: tour ? TOUR_WORDS[i] : undefined,
    delay: tour ? 10 : 10 + i * 4,
  })),
  focus,
});

const LETTER_2014 = "My advice to the trustee could not be more simple: Put 10% of the cash in short-term government bonds and 90% in a very low-cost S&P 500 index fund.";

const ABEL_2026: Omit<LetterItem, "cue" | "word" | "delay" | "speed" | "until"> = {
  kind: "letter",
  x: 150,
  y: 140,
  w: 1500,
  size: 40,
  head: "2026年2月　株主への手紙（グレッグ・エイベル）",
  text: "invest when others are tentative or fearful, and stand firm when financial storms roll through",
  underline: "stand firm",
  sign: "グレッグ・エイベル",
};

export const BUFFETT5_SHOTS: Shot[] = [
  // ================================================================ a つかみ
  // a1 the courthouse, the date typed, a 26-page filing
  {
    lines: ["a01", "a02"],
    scene: {
      bg: "photo",
      photos: [
        { photo: P.courthouse, motion: "in" },
        { photo: P.buffett, motion: "in", focus: "50% 30%", cue: "a02" },
      ],
      dim: 0.15,
      items: [
        { kind: "scrim", side: "top", strength: 0.6, size: 0.45, until: "a02" },
        { kind: "text", x: 140, y: 140, text: "2026年12月11日", size: 66, type: true, scrim: true, cue: "a01", until: "a02" },
        kicker(146, 236, "ネブラスカ州オマハの裁判所", { cue: "a01", delay: 40, until: "a02" }),
        { kind: "text", x: 140, y: 290, text: "26ページの書類", size: 54, scrim: true, cue: "a01", word: "26ページ", until: "a02" },
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.42, cue: "a02" },
        { kind: "lower", label: "12月1日に96歳で死去", text: "ウォーレン・バフェットの遺言", rule: 560, cue: "a02" },
        taken("写真は2015年", { cue: "a02" }),
      ],
    },
  },

  // a2 who he was: the company, what it owns
  {
    lines: ["a03", "a04"],
    scene: {
      bg: "photo",
      photo: "bf_mof2011_standing_crop.mp4",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.92, size: 0.62 },
        kicker(170, 560, "バークシャー・ハサウェイ", { cue: "a03" }),
        { kind: "text", x: 164, y: 604, text: "60年にわたって率いた会社", size: 56, scrim: true, cue: "a03", word: "60年" },
        { kind: "box", x: 170, y: 720, w: 400, h: 120, text: "保険", size: 54, color: "navy", cue: "a04", word: "保険" },
        { kind: "box", x: 620, y: 720, w: 400, h: 120, text: "鉄道", size: 54, color: "navy", cue: "a04", word: "鉄道" },
        { kind: "box", x: 1070, y: 720, w: 400, h: 120, text: "電力", size: 54, color: "navy", cue: "a04", word: "電力" },
        { kind: "text", x: 170, y: 870, text: "などの会社を、まるごと持つ", size: 44, scrim: true, cue: "a04", word: "まるごと" },
        taken("資料映像　2011年2月、大統領自由勲章の授与式（ホワイトハウス）", { cue: "a03" }),
      ],
    },
  },

  // a3 Article 9: the will, opened at one clause
  {
    lines: ["a05", "a06", "a07"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 120, "遺言　第9条", { cue: "a05", light: true }),
        { kind: "text", x: 144, y: 168, text: "奥さんのための信託", size: 56, cue: "a05" },
        { kind: "text", x: 680, y: 168, text: "1億ドル（約160億円）", size: 56, cue: "a06", word: "1億ドル" },
        small(152, 252, "奥さん：アストリッドさん。1ドル＝159.62円で換算（2026年12月1日）", { cue: "a06", word: "1億ドル", light: true }),
        // the split, as a 10×10 grid: 90 blue, 10 grey
        {
          kind: "grid",
          x: 160,
          y: 340,
          cols: 20,
          rows: 5,
          cell: 52,
          gap: 8,
          color: "blue",
          cue: "a07",
          steps: [{ from: 90, n: 10, color: "grey", cue: "a07", word: "残り" }],
        },
        { kind: "text", x: 160, y: 670, text: "約90%　S&P500の、手数料の安いインデックスファンド", size: 44, color: "blue", cue: "a07", word: "90%" },
        { kind: "text", x: 160, y: 750, text: "約10%　満期2年以内の国債", size: 44, color: "soft", cue: "a07", word: "残り" },
        small(162, 880, "遺言は「勧める」形。指示ではない", { cue: "a07", word: "国債", light: true }),
        { kind: "source", text: "バフェットの遺言 第9条（2024年7月署名、2026年12月11日提出）", cue: "a05" },
      ],
    },
  },

  // a4 what an index fund is: 500 companies, not picked, all bought
  {
    lines: ["a08", "a09"],
    scene: {
      bg: "dark",
      items: [
        kicker(150, 120, "S&P500", { cue: "a08" }),
        { kind: "text", x: 144, y: 164, text: "アメリカの代表的な500社の株価を、まとめた指数", size: 48, cue: "a08" },
        { kind: "grid", x: 150, y: 270, cols: 50, rows: 10, cell: 22, gap: 6, color: "blue", stagger: 0.12, cue: "a08", word: "500社" },
        { kind: "text", x: 150, y: 590, text: "インデックスファンド：会社を選ばず、まるごと持つ", size: 44, color: INDEX_DARK, cue: "a08", word: "インデックス" },
        { kind: "rule", from: [150, 700], to: [1770, 700], color: "brass", width: 2, cue: "a09" },
        { kind: "text", x: 150, y: 740, text: "「株を選ぶ人」が、", size: 72, cue: "a09" },
        { kind: "text", x: 150, y: 850, text: "奥さんには、選ばない投資を", size: 72, color: INDEX_DARK, cue: "a09", word: "選ばない" },
      ],
    },
  },

  // a5 the clue, then the map of the whole story
  {
    lines: ["a11", "a12", "a13", "a14", "a15"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 960, y: 960, text: "自分がいなくても回る仕組み", size: 58, align: "center", color: "brass", scrim: true, cue: "a12", until: "a14" },
        { kind: "text", x: 960, y: 960, text: "ここに、いちばん大事な手がかり", size: 58, align: "center", scrim: true, cue: "a11", until: "a12" },
        storyMap("a11", [], "a13"),
        { kind: "text", x: 960, y: 960, text: "それは、本当に回るのか", size: 58, align: "center", scrim: true, cue: "a14", word: "本当に", until: "a15" },
        { kind: "text", x: 960, y: 960, text: "そして、仕組みにできなかったもの", size: 58, align: "center", color: "shu", scrim: true, cue: "a15" },
      ],
    },
  },

  // ================================================================ b 市場
  {
    lines: ["b01", "b02"],
    scene: {
      bg: "photo",
      photo: P.nyse,
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.7 },
        ...chapter("まず", "市場から", "株価は、どう動いたか", "b01"),
        { kind: "text", x: 150, y: 700, text: "大きく下がる？", size: 64, color: "shu", scrim: true, cue: "b02", word: "大きく" },
        taken("ニューヨーク証券取引所", { cue: "b01" }),
      ],
    },
  },

  // b2 two bars: BRK −3.4%, S&P −6.9%
  {
    lines: ["b03", "b04", "b05"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 120, "2026年12月1日→12月15日", { cue: "b03", light: true }),
        { kind: "text", x: 144, y: 166, text: "2週間の値動き", size: 64, cue: "b03" },
        { kind: "rule", from: [150, 330], to: [1770, 330], color: "soft", width: 2, cue: "b03" },
        { kind: "text", x: 150, y: 290, text: "0%", font: "sans", size: 26, weight: 700, color: "soft", cue: "b03" },
        // falls drawn downwards as bars hanging from the zero line
        { kind: "box", x: 420, y: 330, w: 280, h: 3.4 * 70, color: "navy", cue: "b03" },
        { kind: "text", x: 560, y: 330 + 3.4 * 70 + 20, text: "−3.4%", size: 72, align: "center", color: "navy", cue: "b03", word: "3.4%" },
        { kind: "text", x: 560, y: 260, text: "バークシャー", font: "sans", size: 32, weight: 700, align: "center", color: "navy", cue: "b03" },
        { kind: "box", x: 1100, y: 330, w: 280, h: 6.9 * 70, color: "grey", cue: "b04", word: "6.9%" },
        { kind: "text", x: 1240, y: 330 + 6.9 * 70 + 20, text: "−6.9%", size: 72, align: "center", color: "soft", cue: "b04", word: "6.9%" },
        { kind: "text", x: 1240, y: 260, text: "S&P500（アメリカの株全体）", font: "sans", size: 32, weight: 700, align: "center", color: "soft", cue: "b04" },
        { kind: "text", x: 150, y: 700, text: "下げは、市場全体より\n小さかった", size: 56, color: "navy", lineHeight: 1.3, cue: "b05" },
        small(152, 960, "バークシャーはB株の終値。S&P500は指数の終値", { cue: "b03", light: true }),
        { kind: "source", text: "株価：StockAnalysis、Yahoo Finance（終値から番組が計算）", cue: "b03" },
      ],
    },
  },

  // b3 the "Buffett premium" headline, and why it is not proven
  {
    lines: ["b06", "b06b", "b07", "b08"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 140,
          y: 160,
          w: 1240,
          kicker: "CNBC　2026年12月2日",
          text: "The 'Buffett premium' is gone",
          size: 56,
          color: "brass",
          rotate: -0.4,
          cue: "b06",
        },
        ...translation(150, 420, "「バフェットの割増し」は消えた", "b06", { word: "割増し", size: 46 }),
        { kind: "text", x: 150, y: 560, text: "本人がいるから、少し高く買われていた分", size: 42, color: FAINT, cue: "b06b" },
        { kind: "text", x: 150, y: 660, text: "どれくらいだったかの数字は、見当たらない", size: 48, color: "shu", cue: "b07", word: "数字" },
        { kind: "text", x: 150, y: 780, text: "この時期は、市場全体が下げていた。2週間では言い切れない", size: 40, cue: "b08" },
        small(152, 860, "利上げや物価高への不安など", { cue: "b08", word: "利上げ" }),
      ],
    },
  },

  // b4 why it held: the helm had already passed
  {
    lines: ["b09", "b10", "b11"],
    scene: {
      bg: "photo",
      photo: P.meeting,
      dim: 0.3,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.6 },
        { kind: "text", x: 150, y: 560, text: "大きく崩れなかった理由（番組の見方）", size: 60, scrim: true, cue: "b09" },
        { kind: "text", x: 150, y: 680, text: "舵取りは、亡くなる前に、もう別の人へ", size: 52, color: "brass", scrim: true, cue: "b10", word: "別の人" },
        { kind: "text", x: 150, y: 800, text: "いま、誰が動かしているのか", size: 58, type: true, scrim: true, cue: "b11" },
        taken("バークシャーの株主総会（2025年5月）", { cue: "b09" }),
      ],
    },
  },

  // ================================================================ c 会社
  {
    lines: ["c01", "c02", "c03"],
    scene: {
      bg: "split",
      photo: P.abel,
      side: "right",
      width: 820,
      ground: "dark",
      items: [
        ...chapter("1つ目の視点", "会社から", "舵を持つのは、誰か", "c01", "c02"),
        kicker(150, 160, "社長（CEO）　2026年1月1日から", { cue: "c02" }),
        { kind: "text", x: 144, y: 210, text: "グレッグ・エイベル", size: 88, cue: "c02" },
        { kind: "text", x: 150, y: 360, text: "電力・エネルギー会社のトップを務めた", size: 44, cue: "c03" },
        { kind: "text", x: 150, y: 440, text: "バフェットさんの隣で27年", size: 44, color: "brass", cue: "c03", word: "27年" },
        taken("アイオワ州の風力発電所（写真は2016年）", { cue: "c02" }),
      ],
    },
  },

  // c2 the chairman, and what a board is
  {
    lines: ["c04", "c04b"],
    scene: {
      bg: "split",
      photo: P.howard,
      side: "right",
      width: 820,
      focus: "45% 35%",
      ground: "dark",
      items: [
        kicker(150, 160, "取締役会の会長　2026年9月18日から", { cue: "c04" }),
        { kind: "text", x: 144, y: 210, text: "ハワード・バフェット", size: 88, cue: "c04" },
        { kind: "text", x: 150, y: 340, text: "長男", size: 44, color: "brass", cue: "c04", word: "長男" },
        { kind: "rule", from: [150, 470], to: [960, 470], color: "brass", width: 2, cue: "c04b" },
        { kind: "text", x: 150, y: 500, text: "取締役会", size: 52, cue: "c04b" },
        { kind: "text", x: 150, y: 580, text: "会社の大きな方針を決めて、\n社長の仕事を見張る会議", size: 42, lineHeight: 1.45, color: FAINT, cue: "c04b", word: "方針" },
        taken("写真は2016年", { cue: "c04" }),
      ],
    },
  },

  // c3 the split of roles, and the insurance line
  {
    lines: ["c05", "c06", "c07", "c08", "c09"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 110, "2026年9月18日　バフェットの手紙", { cue: "c05", light: true }),
        { kind: "box", x: 150, y: 200, w: 760, h: 200, text: "グレッグ", sub: "会社を動かす", size: 64, color: "navy", cue: "c05" },
        { kind: "box", x: 1010, y: 200, w: 760, h: 200, text: "ハワード", sub: "文化と価値観を守る", size: 64, color: "navy", outline: true, cue: "c05", delay: 10 },
        {
          kind: "clip",
          x: 150,
          y: 470,
          w: 1500,
          kicker: "保険のたとえ",
          text: "Think of Howard as a policy the shareholders own and hope never to claim against.",
          size: 38,
          color: "navy",
          rotate: -0.3,
          cue: "c08",
        },
        ...translation(160, 700, "ハワードは、株主が持っていて、使わずに済むことを願う保険だと思ってほしい", "c08", { size: 34, light: true, delay: 10 }),
        { kind: "text", x: 160, y: 850, text: "ふだんは出番なし。道を外れそうなときに、止める役", size: 44, color: "navy", cue: "c09" },
        small(162, 920, "番組の受け取り方", { cue: "c09", word: "僕", light: true }),
        reader({ cue: "c08", light: true }),
      ],
    },
  },

  // c4 the cash: 56兆円 against Japan's budget
  {
    lines: ["c10", "c11", "c12"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 150, y: 130, text: "エイベルさんの手元には？", size: 60, type: true, cue: "c10" },
        ...figure(150, 260, "現金と、満期の短い国債（2026年9月末）", "3,523億ドル", { cue: "c11", size: 120 }),
        { kind: "text", x: 900, y: 320, text: "＝ 約56兆円", size: 110, color: "brass", cue: "c11", word: "約56兆円" },
        small(152, 500, "会社の発表の数え方。1ドル＝159.62円で換算（2026年12月1日）", { cue: "c11" }),
        { kind: "bar", x: 400, y: 620, w: 90, h: 1180, dir: "right", color: "grey", label: "日本の国の予算", value: "約122兆円", cue: "c12" },
        { kind: "bar", x: 400, y: 760, w: 90, h: 1180 * (56 / 122), dir: "right", color: NAVY_DARK, label: "バークシャーの手元", value: "約56兆円", cue: "c12", word: "半分" },
        small(152, 900, "日本の予算は2026年度の一般会計の当初予算（約122兆円）", { cue: "c12" }),
        { kind: "source", text: "バークシャーの四半期報告（2026年9月末）、財務省（2026年度予算）", cue: "c11" },
      ],
    },
  },

  // c5 buybacks: what they are and who decides
  {
    lines: ["c13", "c13b", "c14", "c15"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 110, "2026年1〜9月", { cue: "c13", light: true }),
        { kind: "text", x: 144, y: 150, text: "自分の会社の株を買い戻し　144億ドル", size: 58, color: "navy", cue: "c13" },
        // before / after: 10 shares among 10 owners → 8 shares, each owner's slice bigger
        { kind: "grid", x: 160, y: 330, cols: 10, rows: 1, cell: 90, gap: 14, color: "navy", cue: "c13b", steps: [{ from: 8, n: 2, out: [0, -80], cue: "c13b", word: "減って" }] },
        { kind: "text", x: 160, y: 460, text: "出回る株が減ると、1株あたりの取り分が増える", size: 42, cue: "c13b", word: "取り分" },
        { kind: "box", x: 160, y: 590, w: 760, h: 180, text: "いつ買う？", sub: "株が本当の価値より安いと思うとき", size: 48, color: "navy", outline: true, cue: "c14" },
        { kind: "box", x: 1000, y: 590, w: 760, h: 180, text: "誰が決める？", sub: "社長が、会長と相談して", size: 48, color: "navy", outline: true, cue: "c14", word: "社長" },
        { kind: "text", x: 160, y: 840, text: "2人で回す形は、もうできている", size: 56, color: "navy", cue: "c15" },
        { kind: "source", text: "バークシャーの四半期報告（2026年9月末）", cue: "c13" },
      ],
    },
  },

  // c6 the bridge: the last word is the shareholders' votes
  {
    lines: ["c17"],
    scene: {
      bg: "photo",
      photo: "bf6_wh_buffett_interview.mp4",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.9, size: 0.55 },
        { kind: "text", x: 150, y: 640, text: "最後に決めるのは、株主の票", size: 64, scrim: true, cue: "c17" },
        { kind: "text", x: 150, y: 760, text: "その3割近くを、1人で持っていた", size: 64, color: "brass", scrim: true, cue: "c17", word: "3割" },
        taken("資料映像　2011年2月、ホワイトハウスが公開した大統領自由勲章の受章者紹介", { cue: "c17" }),
      ],
    },
  },

  // ================================================================ d 株の票
  {
    lines: ["d01", "d02", "d02b", "d02c", "d03", "d04"],
    scene: {
      bg: "paper",
      items: [
        ...chapter("2つ目の視点", "株の票から", "3割の票は、どこへ行くのか", "d01", "d02", true),
        { kind: "box", x: 150, y: 160, w: 620, h: 260, text: "A株", sub: "1株 約1億3,000万円", size: 96, color: "navy", cue: "d02" },
        { kind: "box", x: 1150, y: 160, w: 620, h: 260, text: "B株", sub: "A株の1,500分の1の値段", size: 96, color: "navy", outline: true, cue: "d02", word: "B株" },
        small(152, 436, "A株の値段は2026年12月15日の終値から番組が換算", { cue: "d02b", light: true }),
        small(1152, 436, "1996年、手数料の高い「まね」の投資信託に\n対抗して作られた（当時はA株の30分の1）", { cue: "d02c", light: true }),
        { kind: "arrow", from: [790, 290], to: [1130, 290], color: "navy", label: "1株 → 1,500株", cue: "d03" },
        { kind: "text", x: 960, y: 520, text: "お金の価値は同じ", size: 50, align: "center", color: "navy", cue: "d03", word: "同じ" },
        // votes: 100 → 15
        { kind: "bar", x: 420, y: 660, w: 80, h: 1200, dir: "right", color: "navy", label: "A株1株の票", value: "100%", cue: "d04" },
        { kind: "bar", x: 420, y: 790, w: 80, h: 180, dir: "right", color: "shu", label: "B株1,500株にすると", value: "15%", cue: "d04", word: "15%" },
        { kind: "text", x: 150, y: 920, text: "票は、もとの15%に", size: 56, color: "shu", cue: "d04", word: "15%" },
        { kind: "source", text: "バークシャーの資料（A株とB株の権利）、1995年分の株主への手紙（1996年3月）、株価は終値（StockAnalysis、Yahoo Finance）", cue: "d02" },
      ],
    },
  },

  // d2 his stake: 29.6% of votes, 12.9% of money
  {
    lines: ["d05", "d06"],
    scene: {
      bg: "dark",
      items: [
        kicker(150, 130, "バフェットさんの持ち分", { cue: "d05" }),
        { kind: "text", x: 144, y: 176, text: "A株　18万株あまり", size: 72, cue: "d05" },
        { kind: "grid", x: 150, y: 330, cols: 20, rows: 5, cell: 40, gap: 8, color: EMPTY, cue: "d06", steps: [{ from: 0, n: 30, color: NAVY_DARK, cue: "d06", word: "29.6%" }] },
        { kind: "text", x: 1170, y: 330, text: "票", font: "sans", size: 34, weight: 700, color: FAINT, cue: "d06" },
        { kind: "text", x: 1170, y: 380, text: "29.6%", size: 100, color: INDEX_DARK, cue: "d06", word: "29.6%" },
        { kind: "grid", x: 150, y: 640, cols: 20, rows: 5, cell: 40, gap: 8, color: EMPTY, cue: "d06", word: "お金", steps: [{ from: 0, n: 13, color: "brass", cue: "d06", word: "12.9%" }] },
        { kind: "text", x: 1170, y: 640, text: "お金", font: "sans", size: 34, weight: 700, color: FAINT, cue: "d06", word: "お金" },
        { kind: "text", x: 1170, y: 690, text: "12.9%", size: 100, color: "brass", cue: "d06", word: "12.9%" },
        small(152, 940, "1マス＝1%（四捨五入）。出典：米証券取引委員会への届け出（2026年11月17日）", { cue: "d06" }),
      ],
    },
  },

  // d3 the will: a new family foundation, run by the three, how they decide
  {
    lines: ["d07", "d08", "d09", "d09b"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "web",
          cue: "d07",
          nodes: [
            { id: "st", x: 330, y: 330, label: "遺産", sub: "A株 18万株あまり", color: NAVY_DARK, r: 90 },
            { id: "bff", x: 960, y: 330, label: "バフェット家族財団", sub: "新しく作る", color: "green", r: 110, cue: "d07", word: "バフェット家族財団" },
            { id: "su", x: 640, y: 720, label: "スージーさん", sub: "長女", photo: "bf5_susie_2015_face.jpg", r: 78, cue: "d08" },
            { id: "ho", x: 960, y: 760, label: "ハワードさん", sub: "長男", photo: "bf3_howard_2016.jpg", r: 78, cue: "d08", delay: 6 },
            { id: "pe", x: 1280, y: 720, label: "ピーターさん", sub: "次男", photo: "bf3_peter_2009_face.jpg", r: 78, cue: "d08", delay: 12 },
          ],
          edges: [
            { from: "st", to: "bff", label: "整理が終わったら、残った株を", head: true, color: NAVY_DARK, cue: "d07", word: "バフェット家族財団", delay: 10 },
            { from: "su", to: "bff", color: "green", cue: "d08", delay: 14 },
            { from: "ho", to: "bff", color: "green", cue: "d08", delay: 18 },
            { from: "pe", to: "bff", color: "green", cue: "d08", delay: 22 },
          ],
        },
        { kind: "box", x: 1440, y: 220, w: 400, h: 120, text: "票の使い方", sub: "多数決", size: 40, color: "navy", cue: "d09", word: "多数決" },
        { kind: "box", x: 1440, y: 370, w: 400, h: 120, text: "それ以外", sub: "全員一致", size: 40, color: "grey", outline: true, cue: "d09", word: "全員一致" },
        { kind: "text", x: 960, y: 990, text: "1人が反対しても、投票では動けなくならない（番組の読み方）", size: 40, align: "center", cue: "d09b" },
        { kind: "source", text: "バフェットの遺言 第12条", cue: "d07" },
      ],
    },
  },

  // d4 for now, a watcher: hold A shares long, ask for 2 seats
  {
    lines: ["d10", "d11", "d12"],
    scene: {
      bg: "photo",
      photo: P.kiewit,
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.9, size: 0.7 },
        kicker(150, 200, "遺言が勧めていること", { cue: "d10" }),
        { kind: "text", x: 144, y: 250, text: "B株に換えるのは遅らせ、A株で持つ", size: 56, scrim: true, cue: "d10" },
        { kind: "text", x: 144, y: 350, text: "票が意味を持つあいだは、取締役の席を2つ", size: 56, scrim: true, cue: "d10", word: "2つ" },
        { kind: "text", x: 150, y: 520, text: "しばらくは、家族が見張り役", size: 56, color: "brass", scrim: true, cue: "d11" },
        { kind: "text", x: 150, y: 680, text: "でも、ずっとは持てない", size: 72, color: "shu", scrim: true, cue: "d12" },
        taken("2010年当時、バークシャーの本社が入っていたビル（オマハ）", { cue: "d10" }),
      ],
    },
  },

  // d5 the tax rule: 20%, 5+5 years; the Gates trust sold in 2018
  {
    lines: ["d13", "d14", "d15", "d15b"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 110, "アメリカの税の決まり（内国歳入法 4943条）", { cue: "d13", light: true }),
        { kind: "text", x: 144, y: 150, text: "民間の財団は、1つの会社の票を", size: 52, cue: "d13" },
        { kind: "text", x: 144, y: 230, text: "原則20%まで", size: 96, color: "shu", cue: "d13", word: "20%" },
        small(152, 360, "関係する人の分と合わせて数える。超えると重い税", { cue: "d13", word: "重い", light: true }),
        {
          kind: "timeline",
          x: 220,
          y: 560,
          w: 1400,
          from: 0,
          to: 10,
          ticks: [0, 5, 10],
          color: "soft",
          cue: "d14",
          spans: [
            { from: 0, to: 5, label: "5年のうちに減らす", color: "navy", cue: "d14" },
            { from: 5, to: 10, label: "さらに5年延ばせることも", color: "navy", hatch: true, cue: "d14", word: "さらに" },
          ],
        },
        small(222, 640, "遺言で受け取った日から数える年数", { cue: "d14", light: true }),
        { kind: "rule", from: [150, 730], to: [1770, 730], color: BRASS_PAPER, width: 2, cue: "d15" },
        { kind: "text", x: 150, y: 760, text: "2018年　ゲイツ財団の信託が、この決まりのためにバークシャー株を売却", size: 40, color: "green", cue: "d15" },
        { kind: "text", x: 150, y: 840, text: "バフェットさんが毎年、株を贈っていた財団", size: 36, color: "soft", cue: "d15b" },
        { kind: "source", text: "ゲイツ財団の信託の届け出（2018年）", cue: "d15" },
      ],
    },
  },

  // d6 converting as he went: 29.6% → about 6%
  {
    lines: ["d16", "d16b", "d17"],
    scene: {
      bg: "dark",
      items: [
        kicker(150, 120, "これまでの寄付も、A株→B株に換えてから", { cue: "d16" }),
        { kind: "grid", x: 150, y: 220, cols: 20, rows: 5, cell: 52, gap: 10, color: EMPTY, cue: "d16", steps: [
          { from: 0, n: 30, color: NAVY_DARK, cue: "d16" },
          { from: 6, n: 24, color: EMPTY, cue: "d16b", word: "約6%", stagger: 0.8 },
        ] },
        { kind: "text", x: 150, y: 570, text: "29.6%", size: 88, color: INDEX_DARK, cue: "d16", until: "d17" },
        { kind: "arrow", from: [470, 620], to: [700, 620], color: "cream", cue: "d16b", word: "約6%", until: "d17" },
        { kind: "text", x: 720, y: 570, text: "約6%", size: 88, color: "shu", cue: "d16b", word: "約6%" },
        small(152, 690, "残ったA株を全部B株に換えた場合の、番組の計算", { cue: "d16b" }),
        { kind: "source", text: "バークシャーの発表（2026年11月）、米証券取引委員会への届け出（2026年11月17日）", cue: "d16" },
        { kind: "text", x: 150, y: 800, text: "配るたびに、票は軽くなって、市場に散っていく", size: 52, cue: "d17" },
        small(152, 880, "番組の見方", { cue: "d17", word: "僕" }),
      ],
    },
  },

  // d7 two paths 70 years apart: Ford sold, Novo keeps, Buffett in between
  {
    lines: ["d18", "d19", "d20", "d21"],
    scene: {
      bg: "photo",
      photo: P.ford,
      dim: 0.5,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.92, size: 0.65 },
        { kind: "text", x: 144, y: 410, text: "70年前にも、同じような道", size: 60, color: "brass", scrim: true, cue: "d18" },
        { kind: "text", x: 144, y: 520, text: "1956年1月　フォード財団", size: 72, scrim: true, cue: "d19" },
        { kind: "text", x: 150, y: 630, text: "フォード・モーターの株を1,020万株売り出し", size: 48, scrim: true, cue: "d19", word: "1,020万株" },
        { kind: "text", x: 150, y: 720, text: "当時のアメリカで、いちばん大きな株の売り出し", size: 42, color: "brass", scrim: true, cue: "d20" },
        { kind: "text", x: 150, y: 810, text: "持っていたのは88%。でも、票のない株", size: 42, scrim: true, cue: "d21" },
        { kind: "text", x: 150, y: 890, text: "理由：投資先を分けるため", size: 42, color: "brass", scrim: true, cue: "d21", word: "分ける" },
        taken("ニューヨークのフォード財団の建物（写真は2022年）", { cue: "d18" }),
        { kind: "source", text: "TIME（1955年11月、1956年1月）、ヘンリー・フォード博物館", cue: "d19" },
      ],
    },
  },

  {
    lines: ["d22", "d23", "d24"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 110, "財団と会社の株　3つの道", { cue: "d22", light: true }),
        { kind: "box", x: 150, y: 200, w: 500, h: 300, text: "手放す", sub: "フォード財団（1956年）", size: 64, color: "#6E675C", outline: true, cue: "d22" },
        { kind: "box", x: 1270, y: 200, w: 500, h: 300, text: "持ち続ける", sub: "ノボ・ノルディスク財団", size: 64, color: "green", cue: "d22", word: "ノボ" },
        small(1272, 520, "製薬会社の票の約77%\n過半数を持つことが、財団の決まり", { cue: "d23", light: true }),
        { kind: "box", x: 710, y: 200, w: 500, h: 300, text: "そのあいだ", sub: "バフェットさん", size: 64, color: "navy", cue: "d24" },
        { kind: "text", x: 960, y: 620, text: "しばらくは家族が見守り、そのあとは手放す", size: 48, align: "center", color: "navy", cue: "d24", word: "しばらく" },
        { kind: "source", text: "ノボ・ノルディスク財団の資料（2025年末）", cue: "d23" },
      ],
    },
  },

  // d8 who owns it after: Vanguard, the not-choosing investor
  {
    lines: ["d25", "d26", "d27", "d28", "d28b"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 150, y: 120, text: "票が散ったあと、持ち主は？", size: 60, type: true, cue: "d25" },
        kicker(150, 240, "大株主の割合　お金で数えて", { cue: "d26" }),
        { kind: "bar", x: 520, y: 330, w: 80, h: 13.7 * 80, dir: "right", color: NAVY_DARK, label: "バフェットさん", value: "13.7%", cue: "d26" },
        { kind: "bar", x: 520, y: 450, w: 80, h: 7.3 * 80, dir: "right", color: INDEX_DARK, label: "バンガード", value: "約7.3%", cue: "d26", word: "バンガード" },
        { kind: "text", x: 150, y: 620, text: "インデックスファンドを広めた、投資信託の会社", size: 42, color: INDEX_DARK, cue: "d27" },
        { kind: "text", x: 150, y: 720, text: "選ばない投資が、大きな持ち主に", size: 58, color: INDEX_DARK, cue: "d28" },
        { kind: "text", x: 150, y: 840, text: "家族のあと、誰が見張り役に？　まだ決まっていない", size: 46, color: "shu", cue: "d28b" },
        small(152, 960, "出典：バークシャーの2026年の委任状説明書（バフェットさんは26年3月4日、バンガードは25年末）", { cue: "d26" }),
      ],
    },
  },

  // ================================================================ e 日本
  {
    lines: ["e01", "e02"],
    scene: {
      bg: "paper",
      items: [
        ...chapter("3つ目の視点", "日本から", "商社の株は、どうなるのか", "e01", "e02", true),
        kicker(150, 140, "2019年7月から買ってきた5社　本社", { cue: "e02", light: true }),
        ...([
          ["三菱商事", "bf6_mitsubishi_corp_hq_2024.jpg", "三菱"],
          ["三井物産", "bf6_mitsui_co_hq_2024.jpg", "三井"],
          ["伊藤忠商事", "bf6_itochu_hq_2007.jpg", "伊藤"],
          ["住友商事", "bf6_sumitomo_corp_hq_2023.jpg", "住友"],
          ["丸紅", "bf6_marubeni_hq_2024.jpg", "丸紅"],
        ] as const).map(
          ([name, photo], i): Item => ({ kind: "card", photo, x: 110 + i * 345, y: 230 + (i % 2) * 40, w: 320, h: 520, rotate: [-2, 1.5, -1, 2, -1.5][i], caption: name, cue: "e02", delay: 6 + i * 8 }),
        ),
        small(152, 900, "写真は各社の本社ビル（東京）。住友商事だけは、本社がある大手町プレイスの西側の棟（本社は東側の棟）", { cue: "e02", light: true }),
      ],
    },
  },

  {
    lines: ["e04", "e05", "e06", "e06b"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 110, "5社の株　買った額と、2025年末の値打ち", { cue: "e04", light: true }),
        { kind: "bar", x: 300, y: 820, w: 220, h: 154 * 1.6, dir: "up", color: "grey", label: "買った額", value: "154億ドル", cue: "e04" },
        { kind: "bar", x: 640, y: 820, w: 220, h: 354 * 1.6, dir: "up", color: "orange", label: "2025年末", value: "354億ドル", cue: "e04", word: "354億ドル" },
        { kind: "text", x: 300, y: 900, text: "約2.5兆円 → 約5.7兆円", size: 44, color: "ink", cue: "e05" },
        small(302, 970, "1ドル＝159.62円で換算（2026年12月1日）", { cue: "e05", light: true }),
        { kind: "text", x: 1060, y: 250, text: "最初の約束", font: "sans", size: 30, weight: 700, color: "soft", cue: "e06" },
        { kind: "text", x: 1060, y: 296, text: "どの会社も10%未満", size: 56, cue: "e06", word: "10%" },
        { kind: "rule", from: [1060, 330], to: [1560, 330], color: "shu", width: 5, cue: "e06b" },
        { kind: "text", x: 1060, y: 420, text: "5社が上限をゆるめることに同意", size: 40, color: "orange", cue: "e06b", word: "同意" },
        { kind: "text", x: 1060, y: 500, text: "2026年までに\n5社すべてで10%超", size: 56, lineHeight: 1.3, color: "orange", cue: "e06b", word: "すべて" },
        { kind: "source", text: "バークシャーの株主への手紙（2025年2月、2026年2月）、大量保有の変更報告書の報道・CNBC（2026年）", cue: "e04" },
      ],
    },
  },

  // e3 borrowed in yen: the two sides cancel
  {
    lines: ["e07", "e08", "e09", "e09b"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 150, y: 120, text: "買った額と、ほぼ同じだけを、円で借りている", size: 52, cue: "e07" },
        { kind: "text", x: 150, y: 220, text: "円建ての社債　いちばん新しいのは2026年11月の1,823億円", size: 40, color: "brass", cue: "e08" },
        small(152, 290, "社債：会社がお金を借りるための借用証書", { cue: "e08" }),
        // the balance: yen shares on one side, yen debt on the other
        { kind: "box", x: 260, y: 420, w: 560, h: 200, text: "円の株", sub: "持っているもの", size: 60, color: "orange", cue: "e09" },
        { kind: "box", x: 1100, y: 420, w: 560, h: 200, text: "円の借金", sub: "返すもの", size: 60, color: "grey", outline: true, cue: "e09" },
        { kind: "rule", from: [260, 680], to: [1660, 680], color: "brass", width: 4, cue: "e09" },
        { kind: "text", x: 960, y: 720, text: "円が上がっても下がっても、損得が打ち消し合いやすい", size: 44, align: "center", cue: "e09", word: "打ち消し" },
        { kind: "text", x: 960, y: 830, text: "為替の先は読まない", size: 56, align: "center", color: "brass", cue: "e09b" },
        small(820, 900, "バフェットの株主への手紙（2025年2月）", { cue: "e09b" }),
        { kind: "source", text: "バークシャーの株主への手紙（2025年2月、2026年2月）、社債の発行の届け出（2026年11月）", cue: "e07" },
      ],
    },
  },

  // e4 the promise to hold, his and Abel's
  {
    lines: ["e10", "e11", "e12", "e13"],
    scene: {
      bg: "photo",
      photo: P.tokyo,
      dim: 0.45,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.92, size: 0.7 },
        kicker(150, 380, "2025年2月　バフェットの手紙", { cue: "e10" }),
        { kind: "text", x: 144, y: 424, text: "グレッグと後継者が、何十年も持ち続けるだろう", size: 48, scrim: true, cue: "e10" },
        kicker(150, 540, "2026年9月　エイベルさん（CNBC）", { cue: "e11" }),
        { kind: "text", x: 144, y: 584, text: "何十年も持つつもり", size: 56, color: "brass", scrim: true, cue: "e11", word: "何十年" },
        { kind: "text", x: 150, y: 720, text: "亡くなった翌朝、5社の株は小さく動いただけ", size: 44, scrim: true, cue: "e12" },
        { kind: "text", x: 150, y: 800, text: "5社のトップは、そろって追悼の言葉", size: 40, color: FAINT, scrim: true, cue: "e12", word: "トップ" },
        { kind: "text", x: 150, y: 900, text: "1人の人ではなく、何十年も持つという会社の考えの上に（僕の見方）", size: 52, color: "#F0A868", scrim: true, cue: "e13" },
        taken("東京", { cue: "e10" }),
      ],
    },
  },

  // ================================================================ f 寄付
  {
    lines: ["f01", "f02", "f03", "f03b"],
    scene: {
      bg: "photo",
      photo: P.gatesSign,
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.9, size: 0.72 },
        ...chapter("4つ目の視点", "寄付の世界から", "期限という仕組み", "f01", "f02"),
        kicker(150, 160, "2006年から", { cue: "f02" }),
        { kind: "text", x: 144, y: 204, text: "ゲイツ財団へ　合わせて479億ドル", size: 60, color: "#7FCBA0", scrim: true, cue: "f02" },
        { kind: "text", x: 150, y: 420, text: "2026年7月の寄付から、もう止まっていた", size: 52, color: "shu", scrim: true, cue: "f03", word: "止まって" },
        { kind: "text", x: 150, y: 540, text: "2024年の本人の言葉：この約束は、自分が死んだら終わる", size: 40, scrim: true, cue: "f03b" },
        taken("ゲイツ財団（シアトル、写真は2012年）", { cue: "f01" }),
        { kind: "source", text: "ゲイツ財団のファクトシート、AP通信（2026年7月）、バークシャーの発表（2024年6月）", cue: "f02" },
      ],
    },
  },

  {
    lines: ["f04", "f05", "f06"],
    scene: {
      bg: "paper",
      items: [
        {
          kind: "timeline",
          x: 200,
          y: 330,
          w: 1520,
          from: 2000,
          to: 2050,
          ticks: [2000, 2010, 2045],
          minor: 5,
          color: "soft",
          cue: "f04",
          events: [
            { at: 2010, label: "ギビング・プレッジ", sub: "財産の半分以上を寄付すると約束", color: "green", cue: "f05" },
            { at: 2045, label: "ゲイツ財団が閉じる", sub: "年末", color: "shu", cue: "f04", word: "2045年" },
          ],
          spans: [{ from: 2025, to: 2045, label: "2025〜45年　2,000億ドル超", color: "green", hatch: true, cue: "f04", word: "2,000億ドル" }],
        },
        { kind: "text", x: 200, y: 620, text: "ギビング・プレッジ：お金持ちが、財産の半分以上を寄付すると約束する運動", size: 36, color: "green", cue: "f05" },
        small(202, 680, "2010年、ゲイツさん夫妻とバフェットさんが始めた", { cue: "f05", light: true }),
        ...figure(200, 750, "署名した人", "250人超", { cue: "f06", light: true, color: "green", size: 110 }),
        { kind: "source", text: "ゲイツ財団の発表、givingpledge.org", cue: "f04" },
      ],
    },
  },

  // f3 the hard view: 8 of 22
  {
    lines: ["f07", "f08", "f09"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 150, y: 120, text: "厳しい見方も", size: 84, color: "shu", cue: "f07" },
        kicker(150, 230, "IPS（アメリカの研究所。格差の問題を訴えてきた）", { cue: "f08" }),
        { kind: "text", x: 144, y: 280, text: "亡くなった署名者22人のうち", size: 48, cue: "f08" },
        { kind: "grid", x: 150, y: 380, cols: 22, rows: 1, cell: 64, gap: 10, color: "grey", cue: "f08", steps: [{ from: 0, n: 8, color: "green", cue: "f08", word: "8人" }] },
        { kind: "text", x: 150, y: 490, text: "約束を果たしたのは8人", size: 72, color: "#7FCBA0", cue: "f08", word: "8人" },
        small(152, 600, "IPSの数え方による", { cue: "f08", word: "8人" }),
        { kind: "text", x: 150, y: 760, text: "約束だけでは、お金は動かないことがある", size: 58, cue: "f09" },
      ],
    },
  },

  // f4 deadlines: 20 years in the will, 2034 in July, "such as 12 years" for the residue
  {
    lines: ["f10", "f11", "f12", "f12b", "f13", "f14"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "だから、期限を付けたのだと思う（番組の見方）", size: 56, color: "green", cue: "f10" },
        { kind: "text", x: 200, y: 220, text: "遺言（2024年7月署名）：亡くなってから20年のうちに配り終えるのが望み", size: 36, color: "green", cue: "f11" },
        {
          kind: "timeline",
          x: 200,
          y: 310,
          w: 1500,
          from: 2026,
          to: 2047,
          ticks: [2026, 2034, 2046],
          minor: 1,
          color: "soft",
          cue: "f11",
          spans: [{ from: 2026.9, to: 2046.9, color: "green", hatch: true, cue: "f11", word: "20年" }],
        },
        { kind: "text", x: 200, y: 400, text: "2026年7月の発表：2034年の年末までに、4つの財団へ", size: 36, color: "green", cue: "f12" },
        {
          kind: "timeline",
          x: 200,
          y: 490,
          w: 1500,
          from: 2026,
          to: 2047,
          ticks: [2026, 2034, 2046],
          minor: 1,
          color: "soft",
          cue: "f12",
          spans: [{ from: 2026.9, to: 2034.99, color: "green", cue: "f12", word: "2034年" }],
        },
        { kind: "text", x: 200, y: 590, text: "家族財団と4つの財団のつながり：まだ発表なし", size: 40, color: "shu", cue: "f12b" },
        { kind: "text", x: 200, y: 670, text: "遺産の残り → スーザン・トンプソン・バフェット財団", size: 40, color: "green", cue: "f13" },
        small(202, 730, "最初の奥さんの名前がついた財団。「たとえば12年以内」といった期間で使い切るよう頼んでいる", { cue: "f13", word: "12年", light: true }),
        { kind: "text", x: 200, y: 840, text: "期限そのものが、本人がいなくても働く仕組み", size: 56, color: "green", cue: "f14", word: "期限" },
      ],
    },
  },

  // ================================================================ g わたしたちのお金
  {
    lines: ["g01", "g02", "g03"],
    scene: {
      bg: "photo",
      photo: P.wallst,
      dim: 0.6,
      items: [
        { kind: "scrim", side: "left", strength: 0.97, size: 0.85 },
        ...chapter("5つ目の視点", "わたしたちのお金から", "なぜ「選ばない」のか", "g01", "g03"),
        { kind: "text", x: 150, y: 720, text: "冒頭の、奥さんのお金の話へ", size: 44, color: "brass", scrim: true, cue: "g02", until: "g03" },
        kicker(150, 300, "2014年2月　株主への手紙", { cue: "g03" }),
        { kind: "text", x: 144, y: 350, text: "ほとんど同じことを、もう書いていた", size: 60, scrim: true, cue: "g03" },
        taken("ニューヨーク・ウォール街", { cue: "g01" }),
      ],
    },
  },

  {
    lines: ["g04", "g05", "g05b"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 150, y: 100, text: "株主への手紙（2014年2月）", font: "sans", size: 30, weight: 700, color: "brass", cue: "g04" },
        { kind: "letter", x: 150, y: 160, w: 1560, size: 40, head: "奥さんのお金について", text: LETTER_2014, underline: "very low-cost S&P 500 index fund", sign: "ウォーレン・バフェット", cue: "g04", speed: 1.2 },
        ...translation(160, 640, "受託者への助言は、これ以上ないほど単純だ。\n現金の10%を短期の国債に、90%を、とても手数料の安いS&P500のインデックスファンドに。", "g05", { size: 36, delay: 40 }),
        { kind: "text", x: 160, y: 860, text: "受託者：奥さんのためにお金を預かって、管理する人", size: 36, color: "brass", cue: "g05b" },
        reader({ cue: "g05" }),
      ],
    },
  },

  // g3 the 10-year bet, per year
  {
    lines: ["g06", "g07", "g08"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "賭けで確かめた　2008年から10年", size: 56, cue: "g06" },
        { kind: "text", x: 960, y: 420, text: "なぜ、選ばないほうがいいのか", size: 72, align: "center", cue: "g06", until: "g07" },
        { kind: "box", x: 150, y: 340, w: 760, h: 220, text: "プロの5本", sub: "プロが選んだファンド", size: 60, color: "#6E675C", outline: true, cue: "g07", until: "g08" },
        { kind: "box", x: 1010, y: 340, w: 760, h: 220, text: "S&P500", sub: "インデックスファンド", size: 60, color: "blue", cue: "g07", word: "S&P500", until: "g08" },
        kicker(150, 200, "1年あたりの成績", { cue: "g08", light: true }),
        { kind: "bar", x: 640, y: 300, w: 90, h: 8.5 * 120, dir: "right", color: "blue", label: "S&P500のファンド", value: "8.5%", cue: "g08", word: "8.5%" },
        { kind: "bar", x: 640, y: 450, w: 90, h: 6.5 * 120, dir: "right", color: "grey", label: "プロの5本で、いちばん良い", value: "6.5%", cue: "g08", word: "プロ" },
        { kind: "bar", x: 640, y: 600, w: 90, h: 0.3 * 120, dir: "right", color: "grey", label: "プロの5本で、いちばん悪い", value: "0.3%", cue: "g08", word: "プロ", delay: 8 },
        { kind: "source", text: "バフェットの株主への手紙（2018年2月）", cue: "g08" },
      ],
    },
  },

  {
    lines: ["g09", "g10"],
    scene: {
      bg: "dark",
      items: [
        kicker(150, 130, "理由の1つ：手数料", { cue: "g09" }),
        { kind: "text", x: 144, y: 180, text: "成績は良いときも悪いときもある。", size: 56, cue: "g09" },
        { kind: "text", x: 144, y: 270, text: "手数料は、決して止まらない。", size: 64, color: "shu", cue: "g09", word: "決して" },
        small(152, 370, "バフェットの株主への手紙（2018年2月）の趣旨", { cue: "g09" }),
        { kind: "rule", from: [150, 480], to: [1770, 480], color: "brass", width: 2, cue: "g10" },
        kicker(150, 530, "バンガードの創業者　ジョン・ボーグルさん（2017年2月の手紙）", { cue: "g10" }),
        { kind: "text", x: 144, y: 580, text: "「私の英雄だ」", size: 96, color: INDEX_DARK, cue: "g10", word: "英雄" },
        small(152, 720, "インデックスファンドを広めた人。「私の英雄だ」は番組の訳", { cue: "g10" }),
      ],
    },
  },

  {
    lines: ["g11", "g12", "g13"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 130, text: "番組なりにまとめると、バフェットさんの答えは", size: 44, color: "soft", cue: "g11" },
        { kind: "text", x: 150, y: 220, text: "ふつうの人は、腕のいい選び手を探さなくていい", size: 60, cue: "g11", delay: 20 },
        { kind: "text", x: 150, y: 360, text: "1人の腕に頼らず、仕組みに任せればいい", size: 64, color: "blue", cue: "g12" },
        { kind: "rule", from: [150, 520], to: [1770, 520], color: BRASS_PAPER, width: 2, cue: "g13" },
        { kind: "text", x: 150, y: 570, text: "世界一の選び手が、最後に勧めたのは", size: 52, cue: "g13" },
        { kind: "text", x: 150, y: 660, text: "自分がいなくても成り立つ投資", size: 84, color: "blue", cue: "g13", word: "自分がいなくても" },
        small(152, 880, "番組のまとめ", { cue: "g11", light: true }),
      ],
    },
  },

  // ================================================================ h 僕の見方
  {
    lines: ["h01", "h02", "h03", "h04"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 960, y: 960, text: "ここから先は、僕の見方です", size: 52, align: "center", color: "brass", scrim: true, cue: "h01", until: "h03" },
        storyMap("h01", [
          { ids: ["wb", "co", "vo", "jp", "gv", "us"], cue: "h02" },
          { ids: ["wb"], cue: "h03" },
        ]),
        { kind: "text", x: 960, y: 40, text: "仕組みにしきれないもの", size: 44, align: "center", font: "sans", weight: 700, color: "shu", scrim: true, cue: "h03" },
        { kind: "text", x: 960, y: 990, text: "危ないときに、お金を出す人への信用", size: 52, align: "center", color: "cream", scrim: true, cue: "h04" },
      ],
    },
  },

  // h2 2008 and 2011
  {
    lines: ["h05", "h06", "h07"],
    scene: {
      bg: "photo",
      photo: P.lehman,
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.92, size: 0.75 },
        kicker(150, 130, "危機のとき、バークシャーが出したお金", { cue: "h05" }),
        { kind: "bar", x: 560, y: 220, w: 80, h: 5 * 160, dir: "right", color: NAVY_DARK, label: "ゴールドマン・サックス（2008年）", value: "50億ドル", cue: "h05" },
        { kind: "bar", x: 560, y: 340, w: 80, h: 3 * 160, dir: "right", color: NAVY_DARK, label: "GE（2008年）", value: "30億ドル", cue: "h05", word: "GE" },
        { kind: "bar", x: 560, y: 460, w: 80, h: 5 * 160, dir: "right", color: NAVY_DARK, label: "バンク・オブ・アメリカ（2011年）", value: "50億ドル", cue: "h06" },
        { kind: "text", x: 150, y: 640, text: "AP通信（2008年9月）：ゴールドマンへの出資は「大きな信任票」", size: 48, color: "brass", scrim: true, cue: "h07" },
        { kind: "text", x: 150, y: 740, text: "バフェットさんが出すなら大丈夫だ、という合図（番組の見方）", size: 44, scrim: true, cue: "h07", word: "合図" },
        taken("2008年9月15日、破綻した日のリーマン・ブラザーズ本社前（ニューヨーク）", { cue: "h05" }),
        { kind: "source", text: "各社の米証券取引委員会への届け出、AP通信（2008年9月）", cue: "h05" },
      ],
    },
  },

  // h3 Reuters doubt vs Abel's own letter
  {
    lines: ["h08", "h09", "h10"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 140,
          y: 110,
          w: 1500,
          kicker: "ロイター通信　2026年12月2日",
          text: "It remains unclear whether Abel can prove to be a lender of last resort.",
          size: 40,
          color: "shu",
          rotate: -0.3,
          cue: "h08",
        },
        ...translation(150, 330, "エイベルさんが、最後の貸し手になれるかは、まだ分からない", "h08", { size: 38, until: "h09" }),
        { ...ABEL_2026, y: 330, cue: "h09", speed: 1.4 },
        ...translation(160, 680, "ほかの人がためらい、恐れているときに投資し、\n金融の嵐の中でも、踏みとどまる", "h10", { size: 40 }),
        reader({ cue: "h09" }),
      ],
    },
  },

  {
    lines: ["h11", "h12", "h13"],
    scene: {
      bg: "dark",
      items: [
        ...figure(150, 200, "支えるのは、さっきの", "約56兆円", { cue: "h11", size: 150 }),
        { kind: "text", x: 150, y: 520, text: "お金は、もう用意されている", size: 56, cue: "h12" },
        { kind: "text", x: 150, y: 620, text: "次の危機で、市場がエイベルさんを信じるか", size: 56, color: "brass", cue: "h12", word: "次の" },
        { kind: "text", x: 150, y: 780, text: "次の嵐が来てみないと、分からない", size: 72, color: "shu", cue: "h13" },
        { kind: "source", text: "バークシャーの四半期報告（2026年9月末）", cue: "h11" },
      ],
    },
  },

  // ================================================================ i 締め
  {
    lines: ["i01", "i02", "i03"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 960, y: 960, text: "バフェットがいない世界で、何が変わるのか", size: 52, align: "center", scrim: true, cue: "i01", until: "i02" },
        storyMap("i01", [{ ids: ["co", "vo", "jp", "gv"], cue: "i03" }]),
        { kind: "text", x: 960, y: 960, text: "僕の答え：多くのものは、変わらないように作ってあった", size: 52, align: "center", color: "brass", scrim: true, cue: "i02" },
      ],
    },
  },

  {
    lines: ["i04", "i05", "i06", "i06b", "i06c", "i07", "i07b"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "それでも、変わること", size: 64, cue: "i04" },
        { kind: "box", x: 150, y: 230, w: 120, h: 120, text: "1", size: 64, color: "navy", cue: "i05" },
        { kind: "text", x: 310, y: 236, text: "危機のとき、お金を出すのがエイベルさんに", size: 48, cue: "i05" },
        { kind: "box", x: 150, y: 400, w: 120, h: 120, text: "2", size: 64, color: "blue", cue: "i06" },
        { kind: "text", x: 310, y: 406, text: "持ち主の顔ぶれ：選ばない投資の割合が大きく", size: 48, cue: "i06" },
        small(312, 480, "S&P500のファンドを持つ人も、少しだけバークシャーの持ち主（500社に入っているため）", { cue: "i06b", light: true }),
        { kind: "box", x: 150, y: 600, w: 120, h: 120, text: "3", size: 64, color: "brass", cue: "i07" },
        { kind: "text", x: 310, y: 606, text: "わたしたちが、何を信じるか", size: 48, cue: "i07" },
        { kind: "text", x: 310, y: 760, text: "1人の人を信じる時代から、仕組みを信じる時代へ", size: 52, color: "blue", cue: "i07b" },
      ],
    },
  },

  {
    lines: ["i08", "i09", "i09b", "i10"],
    overlay: { kind: "end" },
    scene: {
      bg: "photo",
      photos: [
        { photo: P.dusk, motion: "left" },
        { photo: P.omaha, motion: "out", cue: "i09b" },
      ],
      dim: 0.25,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.6 },
        { kind: "text", x: 960, y: 520, text: "最後に選んだのは、選ばないこと", size: 80, align: "center", scrim: true, cue: "i08", until: "i09b" },
        { kind: "text", x: 960, y: 700, text: "人を信じますか。仕組みを信じますか。", size: 58, align: "center", color: "brass", scrim: true, cue: "i09", until: "i09b" },
        taken("オマハ", { cue: "i08", until: "i10" }),
      ],
    },
  },
];
