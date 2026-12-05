import type { Item, LetterItem } from "./Scene";
import type { LonLat } from "./sceneGeo";
import { Shot } from "./shots";

// Episode "buffett3": where Buffett's ~25 trillion yen goes, and how it will be used.
// One line of argument only (PLAYBOOK「寄り道をしない」): what the money is, who hands it out,
// the four foundations and what they fund, how and how fast, what the family keeps.
// Photo-led with real subjects (PLAYBOOK「話している中身の実物の写真を使う」): the house,
// the three children, the Gates Foundation, Howard in Kyiv, the Nebraska campus, Kingston.
// No speaker photo while a quote card is on screen (the voice is not theirs).
// Facts on screen come only from research/buffett/R1, R3, R5 and FACTCHECK-buffett.md.
// Every photo is used once. On-screen strings: research/buffett/script/画面の文字_第3版.md
//   node scripts/talk_stills.mjs buffett3 out/<dir> 0.5 <frames…>
//
// Colours, one per meaning for the whole video:
//   green  寄付・財団・使う         navy   バークシャーの株
//   shu    期限・打ち消し・注意     grey   まだ決まっていない
//   yellow マーカー                 brass  house accent: rules, small labels, 「番組の訳」

const GIVE_DARK = "#5DB487"; // green, a shade lighter on dark grounds and photos
const BRASS_PAPER = "#8C6A2C"; // brass label on paper
const FAINT = "rgba(251,246,236,0.72)";

type When = { cue?: string; word?: string; delay?: number };
const later = (at: When, d: number): When => ({ ...at, delay: (at.delay ?? 0) + d });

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
  size: at.size ?? 24,
  weight: 500,
  lineHeight: 1.5,
  color: at.color ?? (at.light ? "soft" : FAINT),
  cue: at.cue,
  word: at.word,
  delay: at.delay,
  until: at.until,
});

/** A small brass caption in capitals spacing, above a figure. */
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
const reader = (at: When & { light?: boolean; y?: number }): Item => ({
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
});

/** A chapter question, typed (the only typed lines besides the opening date). */
const question = (x: number, y: number, text: string, cue: string, more: { size?: number; light?: boolean; until?: string } = {}): Item => ({
  kind: "text",
  x,
  y,
  text,
  size: more.size ?? 88,
  lineHeight: 1.35,
  type: true,
  scrim: !more.light,
  cue,
  until: more.until,
});

/** A light shade along the top, so the photo credit (top right) reads on a bright sky. */
const creditShade: Item = { kind: "scrim", side: "top", strength: 0.5, size: 0.16 };

/** Three people deciding together; `vote` puts 賛成・賛成・反対 in the circles. */
const three = (x: number, y: number, d: number, at: When, names: [string, string, string], colour: string = BRASS_PAPER, dashed = false): Item[] => [
  { kind: "box", x: x + d * 0.85, y, w: d, h: d, radius: d / 2, outline: true, dashed, color: colour, text: names[0], size: 34, ...at },
  { kind: "box", x, y: y + d * 1.2, w: d, h: d, radius: d / 2, outline: true, dashed, color: colour, text: names[1], size: 34, ...later(at, 5) },
  { kind: "box", x: x + d * 1.7, y: y + d * 1.2, w: d, h: d, radius: d / 2, outline: true, dashed, color: colour, text: names[2], size: 34, ...later(at, 10) },
];

// ---------------------------------------------------------------- the letters

const THANKSGIVING: Omit<LetterItem, "cue" | "word" | "delay" | "speed" | "until"> = {
  kind: "letter",
  x: 150,
  y: 130,
  w: 1040,
  size: 46,
  head: "2026年11月16日　感謝祭のメッセージ",
  text: "All my Berkshire shares will be donated to the four foundations, …",
  underline: "the four foundations",
  sign: "ウォーレン・バフェット",
};

const KINDNESS: Omit<LetterItem, "cue" | "word" | "delay" | "speed" | "until"> = {
  kind: "letter",
  x: 150,
  y: 80,
  w: 1560,
  size: 38,
  head: "2026年11月16日　感謝祭のメッセージ",
  text: "Last Thanksgiving I wrote that kindness is costless but also priceless. A year later, I would only add that it compounds, and at a better rate than anything Charlie and I ever bought.",
  underline: "it compounds",
  sign: "ウォーレン・バフェット",
};

// ---------------------------------------------------------------- the four foundations

const FOUNDATIONS = [
  { name: "スーザン・トンプソン・\nバフェット財団", who: "スージーさん", spend: 2500, label: "約2,500億円" },
  { name: "シャーウッド財団", who: "スージーさん", spend: 490, label: "約490億円" },
  { name: "ハワード・G・\nバフェット財団", who: "ハワードさん", spend: 820, label: "約820億円" },
  { name: "ノボ財団", who: "ピーターさん・\nジェニファーさん", spend: 400, label: "約400億円" },
];

// ---------------------------------------------------------------- places

const RWANDA_KIREHE: LonLat = [30.65, -2.27];
const ABUJA: LonLat = [7.49, 9.06];
const NEW_YORK: LonLat = [-74.0, 40.71];
const COCHISE: LonLat = [-109.75, 31.88];
const OMAHA: LonLat = [-95.94, 41.26];

export const BUFFETT3_SHOTS: Shot[] = [
  // ================================================================ a つかみ
  // a1 Omaha at dusk, the date typed; then Buffett himself
  {
    lines: ["a01", "a02"],
    scene: {
      bg: "photo",
      photos: [
        { photo: "bf_omaha_dusk.jpg", motion: "in" },
        { photo: "bf3_buffett_2015.jpg", motion: "in", focus: "50% 30%", cue: "a02" },
      ],
      dim: 0.1,
      items: [
        { kind: "scrim", side: "top", strength: 0.6, size: 0.45, until: "a02" },
        { kind: "text", x: 140, y: 140, text: "2026年12月1日（アメリカ時間）", size: 62, type: true, scrim: true, cue: "a01", until: "a02" },
        kicker(146, 232, "ネブラスカ州オマハ", { cue: "a01", delay: 50, until: "a02" }),
        { kind: "scrim", side: "bottom", strength: 0.7, size: 0.4, cue: "a02" },
        { kind: "lower", label: "バークシャー・ハサウェイ 名誉会長", text: "ウォーレン・バフェット（96歳）", rule: 520, cue: "a02", word: "ウォーレン" },
        taken("写真は2015年", { cue: "a02" }),
      ],
    },
  },

  // a2 the announcement: a candle beside the company's words
  {
    lines: ["a03", "a04"],
    scene: {
      bg: "split",
      side: "right",
      width: 880,
      ground: "dark",
      photo: "bf_candle.jpg",
      focus: "84% 50%",
      motion: "in",
      items: [
        {
          kind: "clip",
          x: 120,
          y: 290,
          w: 800,
          kicker: "バークシャー・ハサウェイの発表　2026年12月1日",
          text: "passed away peacefully today at the age of 96",
          size: 42,
          color: "brass",
          rotate: -1,
          cue: "a03",
          word: "バークシャー",
        },
        ...translation(130, 560, "本日、96歳で安らかに亡くなった", "a03", { word: "安らか" }),
      ],
    },
  },

  // a3 the fortune, then the question of the whole film
  {
    lines: ["a05", "a06"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 250, "フォーブスの推計（亡くなった時点）", { cue: "a05", word: "フォーブス" }),
        { kind: "text", x: 140, y: 400, text: "約", size: 76, cue: "a05", word: "約25兆円" },
        { kind: "count", x: 226, y: 320, to: 25, size: 170, suffix: "兆円", cue: "a05", word: "約25兆円", dur: 30 },
        { kind: "text", x: 146, y: 560, text: "1,575億ドル", size: 40, color: FAINT, cue: "a05", word: "約25兆円", delay: 20 },
        small(148, 620, "1ドル＝159.62円で換算（2026年12月1日）", { cue: "a05", word: "約25兆円", delay: 26 }),
        { kind: "rule", from: [146, 720], to: [900, 720], color: "brass", width: 2, cue: "a06" },
        { kind: "text", x: 140, y: 760, text: "どこへ行くのか。", size: 96, type: true, cue: "a06", word: "どこへ" },
      ],
    },
  },

  // a4 two weeks before: his own sentence (quote card: no photo of him)
  {
    lines: ["a07", "a08"],
    scene: {
      bg: "photo",
      photo: "bf_writing_desk.jpg",
      motion: "in",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.55, size: 0.75 },
        { ...THANKSGIVING, cue: "a07", word: "こう書いて", speed: 1.0 },
        ...translation(160, 640, "私のバークシャー株は、すべて4つの財団に寄付される", "a08", { word: "すべて", size: 40 }),
        reader({ cue: "a08" }),
      ],
    },
  },

  // a5 who hands it out, and by when
  {
    lines: ["a09", "a10"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 150, "配る役", { cue: "a09", light: true }),
        ...three(190, 240, 190, { cue: "a09", word: "3人" }, ["スージー", "ハワード", "ピーター"]),
        { kind: "text", x: 170, y: 760, text: "3人の子どもたち", size: 64, cue: "a09", word: "子ども" },
        kicker(1080, 330, "財団へ渡す期限", { cue: "a10", word: "期限", light: true }),
        { kind: "text", x: 1074, y: 400, text: "2034年", size: 150, color: "shu", cue: "a10", word: "2034年" },
        { kind: "text", x: 1084, y: 600, text: "12月31日まで", size: 64, cue: "a10", word: "年末" },
        small(1086, 700, "出典：バフェットの発表（2026年7月14日）", { cue: "a10", light: true }),
      ],
    },
  },

  // a6 today's three questions, over the Missouri at Omaha
  {
    lines: ["a11", "a12", "a13"],
    scene: {
      bg: "photo",
      photo: "bf_missouri_bridge.jpg",
      motion: "left",
      dim: 0.25,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.8, size: 0.7 },
        kicker(146, 230, "きょうの話", { cue: "a11" }),
        { kind: "text", x: 140, y: 290, text: "25兆円の行き先と使い道", size: 76, scrim: true, cue: "a11", word: "行き先" },
        { kind: "text", x: 150, y: 470, text: "① 何でできたお金なのか", size: 54, scrim: true, cue: "a12" },
        { kind: "text", x: 150, y: 570, text: "② 誰が、どう配るのか", size: 54, scrim: true, cue: "a12", word: "誰が" },
        { kind: "text", x: 150, y: 670, text: "③ どんなことに使われるのか", size: 54, scrim: true, cue: "a13" },
      ],
    },
  },

  // ================================================================ b 25兆円の中身
  // b1 the annual meeting: nearly all of it is Berkshire stock
  {
    lines: ["b01", "b02"],
    scene: {
      chapter: "b",
      bg: "photo",
      photo: "bf3_bh_meeting_2025.jpg",
      motion: "in",
      dim: 0.25,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.6 },
        kicker(146, 640, "25兆円の中身", { cue: "b01" }),
        { kind: "text", x: 140, y: 700, text: "ほぼ全部が、バークシャーの株", size: 80, scrim: true, cue: "b02", word: "ほぼ全部" },
        taken("バークシャーの株主総会（2025年、オマハ）", { cue: "b01" }),
      ],
    },
  },

  // b2 99.5% in shares: 200 squares, one of them not
  {
    lines: ["b03", "b04"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 130, "本人の説明（2024年6月）", { cue: "b03", light: true }),
        {
          kind: "grid",
          x: 170,
          y: 210,
          cols: 20,
          rows: 10,
          cell: 34,
          gap: 6,
          color: "navy",
          cue: "b03",
          steps: [{ list: [199], color: "grey", cue: "b03", word: "99.5%", delay: 20 }],
        },
        { kind: "text", x: 1000, y: 230, text: "株が", size: 56, cue: "b03", word: "株が" },
        { kind: "text", x: 990, y: 300, text: "約99.5%", size: 150, color: "navy", cue: "b03", word: "99.5%" },
        { kind: "text", x: 170, y: 690, text: "25兆円の現金が、銀行にあるわけではない", size: 54, cue: "b04", word: "銀行" },
        { kind: "rule", from: [170, 780], to: [1220, 780], color: BRASS_PAPER, width: 2, cue: "b04", word: "ない" },
        small(172, 810, "出典：バークシャー・ハサウェイの発表（2024年6月28日）", { cue: "b03", light: true }),
      ],
    },
  },

  // b3 he hardly sold: 19 years without a trade, over an old ledger
  {
    lines: ["b05", "b06", "b07"],
    scene: {
      bg: "photo",
      photo: "bf_ledger_blur.jpg",
      motion: "right",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.7 },
        { kind: "text", x: 140, y: 230, text: "株は、ほとんど売っていない", size: 64, scrim: true, cue: "b05", word: "売って" },
        kicker(146, 380, "去年の本人の説明", { cue: "b06" }),
        { kind: "count", x: 140, y: 420, to: 19, size: 170, suffix: "年間", cue: "b06", word: "19年間", dur: 24 },
        { kind: "text", x: 146, y: 640, text: "1株も売り買いしていない", size: 56, scrim: true, cue: "b06", word: "1株" },
        { kind: "text", x: 146, y: 780, text: "減ったのは、寄付で手放した分だけ", size: 52, color: GIVE_DARK, scrim: true, cue: "b07" },
        { kind: "source", text: "バフェットの発表（2025年6月27日）", cue: "b06" },
      ],
    },
  },

  // b4 of the 2006 holding: about 6 in 10 already given, the rest is the 25 trillion
  {
    lines: ["b08", "b09"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 170, "2006年に持っていた株", { cue: "b08", word: "2006年", light: true }),
        {
          kind: "grid",
          x: 170,
          y: 250,
          cols: 10,
          rows: 1,
          cell: 140,
          gap: 14,
          color: "navy",
          cue: "b08",
          steps: [{ from: 0, n: 6, color: "green", cue: "b08", word: "約6割", stagger: 3 }],
        },
        { kind: "text", x: 170, y: 440, text: "約6割　もう寄付", size: 56, color: "green", cue: "b08", word: "約6割" },
        { kind: "text", x: 1100, y: 440, text: "残り約4割", size: 56, color: "navy", cue: "b09" },
        { kind: "text", x: 1100, y: 530, text: "＝約25兆円", size: 86, color: "navy", cue: "b09", word: "25兆円" },
        small(172, 860, "株の数で見た割合。出典：バフェットの発表（2025年6月27日、2026年11月16日）から番組が計算", { cue: "b08", light: true }),
      ],
    },
  },

  // b5 the house: bought in 1958; flowers after his death
  {
    lines: ["b10", "b11", "b12", "b13", "b14", "b15"],
    scene: {
      bg: "photo",
      photo: "bf3_house.jpg",
      motion: "in",
      focus: "50% 45%",
      dim: 0.1,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.5 },
        { kind: "lower", label: "オマハ・ダンディー地区", text: "バフェットさんの自宅とされる家", rule: 600, cue: "b10", word: "オマハ", until: "b12" },
        { kind: "text", x: 140, y: 720, text: "1958年に、3万1,500ドルで購入", size: 54, scrim: true, cue: "b11", until: "b12" },
        { kind: "text", x: 140, y: 790, text: "人生で3番目にいい投資", size: 70, scrim: true, cue: "b12", word: "3番目", until: "b14" },
        { kind: "text", x: 146, y: 900, text: "1番と2番は、結婚指輪", size: 44, color: FAINT, scrim: true, cue: "b13", until: "b14" },
        { kind: "text", x: 140, y: 790, text: "家の前に、近所の人たちが花を", size: 60, scrim: true, cue: "b14", word: "花" },
        { kind: "text", x: 146, y: 890, text: "家族は、花の代わりに、地元の慈善団体や病院への寄付を求めた", size: 42, color: FAINT, scrim: true, cue: "b15", word: "花の代わり" },
        taken("写真は2010年", { cue: "b10" }),
        { kind: "source", text: "バフェットの株主への手紙（2011年2月）", cue: "b11", until: "b14" },
      ],
      moves: [{ cue: "b14", x: 960, y: 500, s: 1.08, dur: 80 }],
    },
  },

  // ================================================================ c これまでの寄付とゲイツ財団
  // c1 the Gates Foundation in Seattle: 47 billion dollars so far
  {
    lines: ["c01", "c02", "c03", "c04", "c05"],
    scene: {
      chapter: "c",
      bg: "photo",
      photo: "bf3_gates_fdn_hq.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.92, size: 0.75 },
        { kind: "text", x: 140, y: 170, text: "これまでの寄付は、どこへ？", size: 60, scrim: true, cue: "c01" },
        { kind: "lower", label: "シアトル", text: "ゲイツ財団の本部", rule: 420, x: 140, y: 300, cue: "c02", word: "ゲイツ財団" },
        { kind: "text", x: 140, y: 440, text: "2006年　生きているうちに毎年、株を贈る約束", size: 44, scrim: true, cue: "c03" },
        kicker(146, 560, "ゲイツ財団によると、受け取った総額", { cue: "c04" }),
        { kind: "count", x: 140, y: 600, to: 470, size: 150, suffix: "億ドル超", cue: "c04", word: "470億ドル", dur: 30 },
        { kind: "text", x: 146, y: 800, text: "いまのレートで、約7.5兆円", size: 56, color: GIVE_DARK, scrim: true, cue: "c05" },
        taken("写真は2022年", { cue: "c02" }),
      ],
    },
  },

  // c2 after his death: not to the Gates Foundation
  {
    lines: ["c06", "c07", "c08", "c09", "c10"],
    scene: {
      bg: "paper",
      items: [
        { kind: "box", x: 170, y: 200, w: 460, h: 130, text: "生きているあいだ", size: 44, outline: true, color: BRASS_PAPER, cue: "c06" },
        { kind: "arrow", from: [650, 265], to: [930, 265], color: "green", cue: "c06", delay: 6 },
        { kind: "box", x: 950, y: 200, w: 560, h: 130, text: "ゲイツ財団", size: 48, color: "green", cue: "c06", delay: 10, until: "c10" },
        { kind: "box", x: 950, y: 200, w: 760, h: 130, text: "家族の4つの財団だけ", sub: "ことし7月から", size: 46, color: "green", cue: "c10", word: "家族" },
        { kind: "box", x: 170, y: 400, w: 460, h: 130, text: "亡くなったあと", size: 44, outline: true, color: BRASS_PAPER, cue: "c06", word: "亡くなった" },
        { kind: "arrow", from: [650, 465], to: [930, 465], color: "grey", dashed: true, cue: "c06", word: "亡くなった", delay: 6 },
        { kind: "box", x: 950, y: 400, w: 560, h: 130, text: "ゲイツ財団", size: 48, outline: true, color: "grey", cue: "c06", word: "亡くなった", delay: 10 },
        { kind: "rule", from: [930, 470], to: [1530, 460], color: "shu", width: 8, draw: 14, cue: "c06", word: "行きません" },
        kicker(170, 620, "2024年の本人の説明", { cue: "c07", light: true }),
        { kind: "text", x: 170, y: 670, text: "生きているあいだの約束は、死んだ時点で終わる", size: 50, cue: "c08", word: "死んだ" },
        { kind: "text", x: 170, y: 780, text: "2006年には「死後も続ける」と書いていた　→　考えを変えた", size: 38, color: "soft", cue: "c09", word: "考えを" },
      ],
    },
  },

  // c3 why the Gates Foundation first: the children were not ready (quote card: no photo of him)
  {
    lines: ["c11", "c12", "c13", "c14"],
    scene: {
      bg: "photo",
      photo: "bf_fountain_pen.jpg",
      motion: "in",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.75 },
        { kind: "text", x: 140, y: 170, text: "なぜ最初は、ゲイツ財団だったのか", size: 60, scrim: true, cue: "c11" },
        {
          kind: "clip",
          x: 120,
          y: 330,
          w: 1300,
          kicker: "バフェットの手紙　2023年11月21日",
          text: "They were not fully prepared for this awesome responsibility in 2006, but they are now.",
          size: 44,
          color: "brass",
          mark: "but they are now",
          markDelay: 60,
          cue: "c12",
          word: "手紙",
        },
        ...translation(132, 700, "（子どもたちは）2006年の時点では、この重い責任への準備が十分ではなかった。\nでも、今はできている。", "c13", { size: 40 }),
        reader({ cue: "c13" }),
      ],
    },
  },

  // ================================================================ d 配るのは3人の子ども
  // d1 the three children, one by one
  {
    lines: ["d01", "d02", "d03", "d04", "d05"],
    scene: {
      chapter: "d",
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 90, text: "残りの25兆円は、誰が配るのか", size: 56, cue: "d01" },
        { kind: "text", x: 150, y: 170, text: "3人の子どもたち", size: 44, color: BRASS_PAPER, cue: "d02" },
        { kind: "card", photo: "bf3_susie_2015.jpg", x: 130, y: 270, w: 500, h: 470, rotate: -2, caption: "長女　スージーさん（73歳）", focus: "50% 30%", cue: "d03", word: "スージー" },
        small(150, 790, "オマハで財団を率いる\n写真は2015年、海軍の艦の命名式", { cue: "d03", word: "オマハ", light: true }),
        { kind: "card", photo: "bf3_howard_2016_stage.jpg", x: 700, y: 290, w: 560, h: 450, rotate: 1.5, caption: "長男　ハワードさん（71歳）", focus: "45% 35%", cue: "d04", word: "ハワード" },
        small(720, 790, "ことし9月から、バークシャーの会長\n写真は2016年", { cue: "d04", word: "会長", light: true }),
        { kind: "card", photo: "bf3_peter_2009.jpg", x: 1330, y: 250, w: 440, h: 520, rotate: -1.5, caption: "次男　ピーターさん（68歳）", focus: "50% 30%", cue: "d05", word: "ピーター" },
        small(1350, 830, "ニューヨーク州に住む作曲家\n写真は2009年", { cue: "d05", word: "作曲家", light: true }),
      ],
    },
  },

  // d2 their two roles; all three must agree; three alternates
  {
    lines: ["d06", "d07", "d08", "d09"],
    scene: {
      bg: "paper",
      items: [
        ...three(200, 160, 180, { cue: "d06" }, ["スージー", "ハワード", "ピーター"]),
        { kind: "text", x: 830, y: 180, text: "遺言を実行する役", size: 52, cue: "d06", word: "遺言" },
        { kind: "text", x: 830, y: 260, text: "遺産を受け取る信託の管理役", size: 52, cue: "d06", word: "信託" },
        { kind: "box", x: 820, y: 380, w: 900, h: 120, text: "信託は、3人の全員一致で決める", size: 46, color: "shu", outline: true, cue: "d07", word: "全員一致" },
        ...three(200, 660, 110, { cue: "d08", word: "代わり" }, ["", "", ""], "grey", true),
        { kind: "text", x: 560, y: 690, text: "もしものときの代わりも、3人", size: 46, color: "soft", cue: "d08", word: "3人" },
        { kind: "text", x: 560, y: 780, text: "名前は非公表。子どもたちより少し若い人たち", size: 38, color: "soft", cue: "d09" },
        small(172, 960, "出典：バフェットの手紙（2023年11月21日、2024年11月25日、2025年11月10日）", { cue: "d06", light: true }),
      ],
    },
  },

  // d3 the trouble with "all must agree"
  {
    lines: ["d10", "d11"],
    scene: {
      bg: "photo",
      photo: "bf_empty_bench.jpg",
      motion: "still",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.7 },
        question(140, 300, "全員一致だと、\n何が困るのか。", "d10"),
        { kind: "text", x: 146, y: 640, text: "1人でも反対すると、何も決まらない", size: 56, color: "#F0A08E", scrim: true, cue: "d11", word: "反対" },
      ],
    },
  },

  // d4 he saw it as a strength: a "no" that ends the conversation (quote cards: no photos of them)
  {
    lines: ["d12", "d13", "d14", "d15"],
    scene: {
      bg: "photo",
      photo: "bf_paper_bundles.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.85 },
        { kind: "text", x: 140, y: 120, text: "でも、バフェットさんは強みと見ていた", size: 52, scrim: true, cue: "d12", word: "強み" },
        { kind: "text", x: 140, y: 200, text: "頼みに来た人を、その場で断れる", size: 44, color: FAINT, scrim: true, cue: "d13", word: "断れる" },
        {
          kind: "clip",
          x: 120,
          y: 320,
          w: 1600,
          kicker: "バフェットの手紙　2024年11月25日",
          text: "\"It's not something that would ever receive my brother's consent.\"",
          size: 40,
          color: "brass",
          cue: "d14",
        },
        ...translation(132, 520, "「それは、きょうだいが決して賛成しない話です」", "d14", { word: "きょうだい", size: 36 }),
        {
          kind: "clip",
          x: 120,
          y: 680,
          w: 1600,
          kicker: "スージーさん　CNBC のインタビュー（2026年1月放送）",
          text: "\"It makes it really easy to say no.\"",
          size: 40,
          color: "brass",
          cue: "d15",
        },
        ...translation(132, 880, "断るのが、とても簡単になる", "d15", { word: "簡単", size: 36 }),
        reader({ cue: "d14" }),
      ],
    },
  },

  // d5 how the children feel (quote cards: no photos of them)
  {
    lines: ["d16", "d17", "d18"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 130, "CNBC のインタビュー　2026年1月放送", { cue: "d16", word: "インタビュー" }),
        { kind: "text", x: 146, y: 420, text: "3人の気持ち", size: 84, cue: "d16", word: "気持ち", until: "d17" },
        {
          kind: "clip",
          x: 120,
          y: 210,
          w: 1100,
          kicker: "ピーターさん",
          text: "\"I did not want it.\"",
          size: 46,
          color: "brass",
          cue: "d17",
        },
        ...translation(132, 410, "私は望んでいなかった", "d17", { word: "望んで", size: 38 }),
        {
          kind: "clip",
          x: 120,
          y: 570,
          w: 1640,
          kicker: "ハワードさん",
          text: "\"It's something nobody has done, certainly not as a family.\"",
          size: 46,
          color: "brass",
          cue: "d18",
        },
        ...translation(132, 790, "誰もやったことがない。家族としてはなおさらだ", "d18", { word: "誰も", size: 38 }),
        reader({ cue: "d17" }),
      ],
    },
  },

  // d6 Peter's piece two days after the death (NYT original not read yet: Japanese only)
  {
    lines: ["d19", "d20"],
    scene: {
      bg: "photo",
      photo: "bf_nebraska_sky.jpg",
      motion: "in",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.6 },
        kicker(146, 560, "ピーターさんの新聞への寄稿（ピープル誌が伝えた内容）", { cue: "d19", word: "ピープル" }),
        { kind: "text", x: 140, y: 620, text: "亡くなった2日後", size: 48, color: FAINT, scrim: true, cue: "d19", word: "2日後" },
        { kind: "text", x: 140, y: 720, text: "父は、自分の成功は\n返すべき贈り物だと分かっていた", size: 64, lineHeight: 1.4, scrim: true, cue: "d20" },
      ],
    },
  },

  // ================================================================ e 4つの財団と使い道
  // e1 the four foundations
  {
    lines: ["e01", "e02"],
    scene: {
      chapter: "e",
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "お金が向かう4つの財団は、何をしているのか", size: 54, cue: "e01" },
        ...FOUNDATIONS.flatMap((f, i): Item[] => [
          { kind: "box", x: 150 + i * 420, y: 330, w: 380, h: 260, text: f.name, size: 30, outline: true, color: "green", cue: "e01", word: "4つ", delay: 20 + i * 8 },
          { kind: "text", x: 150 + i * 420 + 190, y: 630, text: f.who, size: 34, align: "center", color: "soft", cue: "e02", delay: i * 8 },
        ]),
      ],
    },
  },

  // e2 the first: named after his first wife, chaired by Susie, the biggest
  {
    lines: ["e03", "e04", "e05", "e06"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 150, "1つ目", { cue: "e03", light: true }),
        { kind: "text", x: 164, y: 200, text: "スーザン・トンプソン・バフェット財団", size: 70, color: "green", cue: "e03" },
        { kind: "text", x: 170, y: 340, text: "2004年に亡くなった、最初の妻の名前", size: 46, cue: "e04" },
        { kind: "text", x: 170, y: 420, text: "理事長は、長女のスージーさん", size: 46, cue: "e05" },
        kicker(170, 560, "2025年に使った額", { cue: "e06", word: "2025年", light: true }),
        { kind: "text", x: 164, y: 610, text: "約2,500億円", size: 150, color: "green", cue: "e06", word: "2,500億円" },
        { kind: "text", x: 1250, y: 680, text: "4つの中でいちばん大きい", size: 40, color: "soft", cue: "e06", word: "いちばん" },
        small(172, 860, "出典：財団の税務申告（2025年度）から番組が計算", { cue: "e06", light: true }),
      ],
    },
  },

  // e3 scholarships: the Nebraska campus
  {
    lines: ["e07", "e08"],
    scene: {
      bg: "photo",
      photo: "bf3_unl_campus.jpg",
      motion: "right",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.62 },
        kicker(146, 560, "柱の1つ　ネブラスカの大学生への奨学金", { cue: "e07" }),
        { kind: "count", x: 140, y: 610, to: 3000, size: 150, suffix: "人超", cue: "e08", word: "3,000人", dur: 30 },
        { kind: "text", x: 146, y: 810, text: "この奨学金で、州内の公立大学に通っている", size: 46, scrim: true, cue: "e08", word: "州内" },
        taken("ネブラスカ大学リンカーン校（2023年）", { cue: "e07" }),
        { kind: "source", text: "バフェット奨学金のサイト", cue: "e08" },
      ],
    },
  },

  // e4 the other pillar: pregnancy, childbirth, family planning (map: Nigeria and the US)
  {
    lines: ["e09", "e10", "e11"],
    scene: {
      bg: "map",
      map: { center: [-40, 22], scale: 330, proj: "natural" },
      items: [
        { kind: "text", x: 120, y: 64, text: "もう1つの柱　妊娠・出産・家族計画の医療", size: 50, fixed: true, cue: "e09" },
        { kind: "region", ids: [566], color: "green", cue: "e10", word: "ナイジェリア" },
        { kind: "pin", at: ABUJA, label: "ナイジェリアの保健省", sub: "約130億円（2025年）", side: "right", cue: "e10", word: "ナイジェリア" },
        { kind: "region", ids: [840], color: "green", opacity: 0.5, cue: "e11" },
        { kind: "pin", at: NEW_YORK, label: "アメリカの家族計画連盟", sub: "本部ニューヨーク　合わせて約120億円", side: "left", cue: "e11", word: "家族計画連盟" },
        { kind: "source", text: "財団の税務申告（2025年度）から番組が計算。地図：Natural Earth", cue: "e09" },
      ],
    },
  },

  // e5 the abortion hotline fund; 6 in 10 yen goes abroad
  {
    lines: ["e12", "e13"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 170, y: 170, text: "中絶の相談窓口の基金も、大きな贈り先の1つ", size: 50, cue: "e12" },
        kicker(170, 340, "助成の額を、相手の住所で分けると", { cue: "e13", light: true }),
        {
          kind: "grid",
          x: 170,
          y: 410,
          cols: 10,
          rows: 1,
          cell: 120,
          gap: 14,
          color: "grey",
          cue: "e13",
          steps: [{ from: 0, n: 6, color: "green", cue: "e13", word: "約6割", stagger: 3 }],
        },
        { kind: "text", x: 170, y: 580, text: "約6割が、海外の相手", size: 72, color: "green", cue: "e13", word: "海外" },
        small(172, 860, "2025年度。住所欄で単純に分けた番組の計算", { cue: "e13", light: true }),
      ],
    },
  },

  // e6 the second: Sherwood, mostly Nebraska; young children's education
  {
    lines: ["e14", "e15", "e16", "e17", "e18", "e19"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 110, "2つ目", { cue: "e14", light: true }),
        { kind: "text", x: 164, y: 160, text: "シャーウッド財団", size: 76, color: "green", cue: "e14" },
        { kind: "text", x: 170, y: 280, text: "会長はスージーさん　お金を出す先は、主に地元のネブラスカ", size: 36, color: "soft", cue: "e15" },
        { kind: "text", x: 170, y: 400, text: "柱の1つ　幼い子どもの教育", size: 48, cue: "e16" },
        { kind: "text", x: 190, y: 490, text: "オマハの幼児教育の基金へ　約48億円", size: 42, cue: "e17", word: "約48億円" },
        { kind: "text", x: 190, y: 570, text: "オマハ北部の競技場とYMCAの整備　約24億円", size: 42, cue: "e18", word: "約24億円" },
        kicker(170, 700, "2025年に使った額", { cue: "e19", light: true }),
        { kind: "text", x: 164, y: 740, text: "約490億円", size: 120, color: "green", cue: "e19", word: "490億円" },
        { kind: "card", photo: "bf3_omaha_preschool.jpg", x: 1240, y: 300, w: 540, h: 405, rotate: 2.5, caption: "オマハの保育施設（助成先ではない）", cue: "e16" },
        small(172, 920, "出典：財団の税務申告（2025年度）から番組が計算", { cue: "e17", light: true }),
      ],
    },
  },

  // e7 the third: Howard's foundation — food and conflict
  {
    lines: ["e20", "e21"],
    scene: {
      bg: "photo",
      photo: "bf3_howard_2016.jpg",
      motion: "in",
      focus: "70% 40%",
      dim: 0.15,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.65 },
        kicker(146, 260, "3つ目", { cue: "e20" }),
        { kind: "text", x: 140, y: 310, text: "ハワード・G・\nバフェット財団", size: 76, lineHeight: 1.3, scrim: true, cue: "e20" },
        { kind: "lower", label: "率いるのは", text: "長男のハワードさん", rule: 420, x: 140, y: 560, cue: "e20", word: "長男" },
        { kind: "text", x: 140, y: 740, text: "テーマは、食べ物と、紛争", size: 60, color: GIVE_DARK, scrim: true, cue: "e21" },
        taken("写真は2016年", { cue: "e20" }),
      ],
    },
  },

  // e8 Rwanda: solar irrigation with the government
  {
    lines: ["e22", "e23"],
    scene: {
      bg: "map",
      map: { center: [26, -4], scale: 1050 },
      items: [
        { kind: "text", x: 120, y: 64, text: "アフリカのルワンダ　太陽光を使う灌漑", size: 50, fixed: true, cue: "e22" },
        { kind: "region", ids: [646], color: "green", cue: "e22", word: "ルワンダ" },
        { kind: "pin", at: RWANDA_KIREHE, label: "ルワンダ", sub: "政府と進めた事業", side: "right", cue: "e22", word: "ルワンダ" },
        { kind: "box", x: 120, y: 760, w: 760, h: 150, text: "2,000を超える小さな農家の畑に、水", size: 44, color: "green", fixed: true, cue: "e23", word: "2,000" },
        { kind: "source", text: "ルワンダ農業省（2020年3月）。地図：Natural Earth", cue: "e22" },
      ],
    },
  },

  // e9 Ukraine: the biggest — Howard with President Zelensky in Kyiv
  {
    lines: ["e24", "e25", "e26"],
    scene: {
      bg: "photo",
      photo: "bf3_howard_zelensky.jpg",
      motion: "in",
      focus: "45% 40%",
      dim: 0.2,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.55 },
        { kind: "text", x: 140, y: 640, text: "いちばん大きいのは、ウクライナ", size: 64, scrim: true, cue: "e24", until: "e26" },
        kicker(146, 740, "フォーブス・ウクライナの推定（2026年9月まで）", { cue: "e25", until: "e26" }),
        { kind: "text", x: 140, y: 790, text: "2,000億円超", size: 120, color: GIVE_DARK, scrim: true, cue: "e25", word: "2,000億円", until: "e26" },
        { kind: "card", photo: "bf3_howard_london_2023.jpg", x: 1150, y: 170, w: 620, h: 420, rotate: 2, caption: "ロンドンのウクライナ復興会議（2023年）", cue: "e26" },
        { kind: "text", x: 140, y: 680, text: "食料の支援", size: 52, scrim: true, cue: "e26" },
        { kind: "text", x: 140, y: 770, text: "発電所を含むインフラ", size: 52, scrim: true, cue: "e26", word: "発電所" },
        { kind: "text", x: 140, y: 860, text: "地雷の除去", size: 52, scrim: true, cue: "e26", word: "地雷" },
        taken("キーウで、ゼレンスキー大統領と（2023年）", { cue: "e24", until: "e26" }),
      ],
    },
  },

  // e10 at home: a county on the Mexican border
  {
    lines: ["e27", "e28", "e29"],
    scene: {
      bg: "map",
      map: { center: [-104, 35], scale: 1500 },
      items: [
        { kind: "text", x: 120, y: 64, text: "アメリカの中では", size: 50, fixed: true, cue: "e27" },
        { kind: "region", ids: [484], color: "grey", opacity: 0.35, cue: "e27", word: "メキシコ" },
        { kind: "pin", at: COCHISE, label: "コチース郡（アリゾナ州）", sub: "メキシコと接する", side: "right", cue: "e27", word: "アリゾナ" },
        { kind: "pin", at: OMAHA, label: "オマハ", side: "right", color: "soft", cue: "e27", delay: 20 },
        { kind: "box", x: 120, y: 700, w: 820, h: 140, text: "保安官事務所に、2013年から約160億円", size: 42, color: "green", fixed: true, cue: "e28" },
        { kind: "text", x: 1180, y: 760, text: "2025年に使った額", size: 34, font: "sans", weight: 700, color: BRASS_PAPER, fixed: true, cue: "e29" },
        { kind: "text", x: 1174, y: 800, text: "約820億円", size: 100, color: "green", fixed: true, cue: "e29", word: "820億円" },
        { kind: "source", text: "コチース郡の決議（2025年11月）、財団の税務申告（2025年度）。地図：Natural Earth", cue: "e27" },
      ],
    },
  },

  // e11 the fourth: NoVo — from women and girls to Kingston
  {
    lines: ["e30", "e31", "e32"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 150, "4つ目", { cue: "e30", light: true }),
        { kind: "text", x: 164, y: 200, text: "ノボ財団", size: 90, color: "green", cue: "e30" },
        { kind: "text", x: 170, y: 340, text: "代表は、ピーターさんと妻のジェニファーさん", size: 44, cue: "e30", word: "ピーター" },
        { kind: "text", x: 170, y: 470, text: "もとは、世界の少女や女性の支援が中心", size: 50, cue: "e31" },
        { kind: "text", x: 170, y: 560, text: "2020年に方針を変えて、職員を大きく減らした", size: 50, color: "shu", cue: "e32", word: "2020年" },
        {
          kind: "timeline",
          x: 220,
          y: 820,
          w: 1400,
          from: 2010,
          to: 2026,
          ticks: [2010, 2020, 2026],
          minor: 1,
          color: "soft",
          events: [{ at: 2020, label: "方針を変える", color: "shu", cue: "e32", word: "2020年" }],
          spans: [
            { from: 2010, to: 2020, color: "grey", cue: "e31" },
            { from: 2020, to: 2026, color: "green", cue: "e32", word: "職員" },
          ],
          cue: "e31",
        },
      ],
    },
  },

  // e12 Kingston, New York
  {
    lines: ["e33", "e34", "e35"],
    scene: {
      bg: "photo",
      photo: "bf3_kingston_rondout.jpg",
      motion: "left",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.68 },
        { kind: "lower", label: "いま力を入れているのは", text: "ニューヨーク州キングストンの周り", rule: 620, x: 140, y: 200, cue: "e33", word: "キングストン" },
        { kind: "card", photo: "bf3_kingston_lighthouse.jpg", x: 1330, y: 230, w: 420, h: 560, rotate: 2, caption: "キングストンの灯台", cue: "e33", delay: 20 },
        { kind: "text", x: 140, y: 470, text: "農家を育てる農場", size: 52, scrim: true, cue: "e34", word: "農場" },
        { kind: "text", x: 140, y: 560, text: "地元の小麦をひく製粉所", size: 52, scrim: true, cue: "e34", word: "製粉所" },
        { kind: "text", x: 140, y: 700, text: "先住民の団体への支援も、増やしてきた", size: 48, color: GIVE_DARK, scrim: true, cue: "e35" },
        taken("キングストンのロンダウト地区（2021年）", { cue: "e33" }),
      ],
    },
  },

  // e13 the four, side by side: a year of spending, more than 400 billion yen
  {
    lines: ["e36", "e37"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 120, "それぞれ最新の1年に使った額", { cue: "e36", light: true }),
        ...FOUNDATIONS.flatMap((f, i): Item[] => {
          const at: When = i === 3 ? { cue: "e36", word: "400億円" } : { cue: "e36", delay: i * 6 - 30 };
          return [
            { kind: "text", x: 170, y: 214 + i * 140, text: f.name.replace("\n", ""), size: 34, font: "sans", weight: 700, color: "ink", ...at },
            { kind: "bar", x: 170, y: 262 + i * 140, w: 56, h: Math.max(60, (f.spend / 2500) * 1200), dir: "right", color: "green", value: f.label, ...at },
          ];
        }),
        { kind: "text", x: 1500, y: 640, text: "ノボ財団は2024年度", size: 30, font: "sans", color: "soft", cue: "e36", word: "2024年度" },
        { kind: "rule", from: [170, 800], to: [1750, 800], color: BRASS_PAPER, width: 2, cue: "e37" },
        { kind: "text", x: 170, y: 830, text: "合わせて", size: 50, cue: "e37", word: "合わせる" },
        { kind: "text", x: 400, y: 800, text: "4,000億円超", size: 110, color: "green", cue: "e37", word: "4,000億円" },
        small(1180, 880, "3財団は2025年度、ノボ財団は2024年度。\n各財団の税務申告から番組が計算", { cue: "e37", light: true }),
      ],
    },
  },

  // ================================================================ f 分け方と道すじ
  // f1 how the 25 trillion is split: not yet clear; a little faster to the first wife's foundation
  {
    lines: ["f01", "f02", "f03", "f04", "f05"],
    scene: {
      chapter: "f",
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 90, text: "25兆円は、4つの財団にどう分けられるのか", size: 52, cue: "f01" },
        { kind: "box", x: 150, y: 420, w: 320, h: 200, text: "約25兆円", sub: "バークシャーの株", size: 52, color: "navy", cue: "f01", word: "25兆円" },
        ...FOUNDATIONS.map((f, i): Item => ({ kind: "box", x: 1150, y: 200 + i * 175, w: 600, h: 140, text: f.name.replace("\n", ""), size: 30, outline: true, color: "green", cue: "f01", word: "4つ", delay: 10 + i * 6 })),
        ...FOUNDATIONS.map((_, i): Item => ({ kind: "arrow", from: [490, 520], to: [1130, 270 + i * 175], color: "grey", dashed: true, bow: 0, label: i === 1 ? "？" : undefined, cue: "f02", delay: i * 5 })),
        { kind: "text", x: 150, y: 700, text: "まだ、はっきりしない", size: 56, color: "shu", cue: "f02", word: "はっきり" },
        { kind: "text", x: 150, y: 790, text: "本人の目標：毎年の寄付を増やしていく", size: 40, cue: "f03", word: "目標" },
        { kind: "arrow", from: [490, 500], to: [1130, 270], color: "green", width: 12, bow: 0, cue: "f04", word: "少し速く" },
        { kind: "text", x: 150, y: 870, text: "7月の発表：最初の妻の名前の財団への寄付を、少し速く増やす", size: 34, color: "soft", cue: "f04", word: "少し速く" },
        { kind: "text", x: 150, y: 940, text: "ことし7月と11月の寄付で、いちばん多かったのも この財団", size: 34, color: "soft", cue: "f05" },
      ],
    },
  },

  // f2 the route: through the children's trust, or straight to the foundations?
  {
    lines: ["f06", "f07", "f08", "f09"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "道すじも、細かいところはまだわからない", size: 52, cue: "f06" },
        { kind: "box", x: 150, y: 430, w: 320, h: 180, text: "株", size: 64, color: "navy", cue: "f06" },
        { kind: "box", x: 1350, y: 430, w: 420, h: 180, text: "4つの財団", size: 52, color: "green", cue: "f06", delay: 10 },
        { kind: "box", x: 700, y: 230, w: 460, h: 160, text: "子どもたちが管理する信託", size: 34, outline: true, dashed: true, color: "grey", cue: "f07", word: "信託" },
        { kind: "arrow", from: [480, 470], to: [690, 330], color: "grey", dashed: true, bow: 0, cue: "f07", word: "信託" },
        { kind: "arrow", from: [1170, 330], to: [1340, 470], color: "grey", dashed: true, bow: 0, cue: "f07", word: "通る" },
        { kind: "arrow", from: [480, 560], to: [1340, 560], color: "grey", dashed: true, bow: -0.15, label: "直接？", cue: "f08", word: "直接" },
        { kind: "text", x: 150, y: 820, text: "アメリカの報道でも、はっきりしない", size: 46, color: "shu", cue: "f09", word: "はっきり" },
      ],
    },
  },

  // f3 the clue: the will, made public at death
  {
    lines: ["f10", "f11", "f12"],
    scene: {
      bg: "photo",
      photo: "bf3_courthouse.jpg",
      motion: "up",
      dim: 0.25,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.7 },
        { kind: "text", x: 140, y: 330, text: "手がかりは、遺言", size: 70, scrim: true, cue: "f10" },
        {
          kind: "clip",
          x: 120,
          y: 470,
          w: 1400,
          kicker: "バフェットの発表　2024年6月28日・2025年6月27日",
          text: "My then-current will becomes public upon my death.",
          size: 44,
          color: "brass",
          mark: "becomes public upon my death",
          markDelay: 30,
          cue: "f11",
        },
        ...translation(132, 690, "その時点の遺言は、私の死去とともに公開される", "f11", { word: "公開" }),
        { kind: "text", x: 140, y: 830, text: "12月4日の時点で、公開されたという報道は見つかっていない", size: 44, color: "#F0A08E", scrim: true, cue: "f12" },
        taken("オマハのダグラス郡裁判所（2018年）", { cue: "f10" }),
        reader({ cue: "f11", y: 986 }),
      ],
    },
  },

  // ================================================================ g いつまでに、どれくらいの速さで
  // g1 2034 is the deadline to hand over, not to spend
  {
    lines: ["g01", "g02", "g03"],
    scene: {
      chapter: "g",
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "財団に渡ったお金は、いつまでに使われるのか", size: 52, cue: "g01" },
        {
          kind: "timeline",
          x: 220,
          y: 560,
          w: 1460,
          from: 2026,
          to: 2046,
          ticks: [2026, 2034, 2046],
          minor: 1,
          color: "soft",
          events: [
            { at: 2026.9, label: "亡くなる", sub: "2026年12月", cue: "g01", below: true },
            { at: 2034.99, label: "財団へ「渡す」期限", sub: "2034年の年末", color: "shu", cue: "g02", word: "渡す" },
          ],
          spans: [
            { from: 2026.9, to: 2034.99, color: "green", label: "財団へ渡す", cue: "g02", word: "渡す" },
            { from: 2034.99, to: 2046, color: "grey", hatch: true, label: "使い切る期限は？", cue: "g03" },
          ],
          cue: "g01",
        },
        { kind: "text", x: 150, y: 820, text: "財団が使い切る期限は、ことしの発表には書かれていない", size: 42, color: "soft", cue: "g03", word: "書かれて" },
      ],
    },
  },

  // g2 what he wrote in 2010 (quote card)
  {
    lines: ["g04"],
    scene: {
      bg: "photo",
      photo: "bf_hourglass.jpg",
      motion: "in",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.85 },
        {
          kind: "clip",
          x: 120,
          y: 250,
          w: 1300,
          kicker: "ギビング・プレッジへのバフェットの手紙　2010年",
          text: "At the latest, the proceeds from all of my Berkshire shares will be expended for philanthropic purposes by 10 years after my estate is settled.",
          size: 40,
          color: "brass",
          mark: "by 10 years after my estate is settled",
          markDelay: 50,
          cue: "g04",
        },
        ...translation(132, 640, "遅くとも、遺産の整理が終わってから10年までに、\n私のバークシャー株から得たお金はすべて慈善に使われる", "g04", { word: "10年以内", size: 38 }),
        reader({ cue: "g04" }),
      ],
    },
  },

  // g3 the size: a year of spending now vs what is coming — about 60 years' worth, in 8 years
  {
    lines: ["g05", "g06", "g07", "g08", "g09"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "量を比べてみる", size: 52, cue: "g05" },
        {
          kind: "grid",
          x: 160,
          y: 250,
          cols: 15,
          rows: 4,
          cell: 64,
          gap: 12,
          color: "navy",
          cue: "g07",
          slots: false,
          steps: [{ list: [0], color: "green", cue: "g07", delay: 30 }],
        },
        { kind: "box", x: 160, y: 250, w: 64, h: 64, color: "green", cue: "g06", until: "g07" },
        { kind: "text", x: 260, y: 250, text: "4つの財団の1年分　4,000億円あまり", size: 40, color: "green", cue: "g06", until: "g07" },
        { kind: "text", x: 1330, y: 250, text: "これから受け取る株", size: 36, color: "navy", cue: "g07" },
        { kind: "text", x: 1330, y: 300, text: "約25兆円分", size: 64, color: "navy", cue: "g07", word: "25兆円" },
        { kind: "text", x: 160, y: 620, text: "1マス＝いまの1年分", size: 30, font: "sans", color: "soft", cue: "g07", delay: 20 },
        { kind: "text", x: 160, y: 700, text: "約60年分", size: 130, color: "navy", cue: "g08", word: "60年分" },
        { kind: "text", x: 800, y: 760, text: "それを、8年ほどで受け取る", size: 60, color: "shu", cue: "g09", word: "8年" },
        small(162, 920, "1年分は、3財団の2025年度とノボ財団の2024年度の合計。番組の計算", { cue: "g06", light: true }),
      ],
    },
  },

  // g4 no "spend within a year" rule for the family foundations
  {
    lines: ["g10", "g11", "g12", "g13"],
    scene: {
      bg: "photo",
      photo: "bf_wax_seal.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.85 },
        kicker(146, 150, "生きているあいだの寄付の条件", { cue: "g10" }),
        { kind: "text", x: 140, y: 210, text: "家族の財団：1年以内に使う条件は、なし", size: 52, scrim: true, cue: "g10", word: "1年以内" },
        { kind: "text", x: 140, y: 300, text: "その条件があったのは、ゲイツ財団だけ（2006年の約束）", size: 40, color: FAINT, scrim: true, cue: "g11", word: "ゲイツ財団" },
        kicker(146, 480, "子どもの財団あての手紙から", { cue: "g12" }),
        { kind: "text", x: 140, y: 540, text: "その年に使い切らなくてもいい", size: 58, scrim: true, cue: "g12", word: "使い切らなくても" },
        { kind: "text", x: 140, y: 640, text: "ただ、大きな蓄えを作る必要もない", size: 58, scrim: true, cue: "g13" },
      ],
    },
  },

  // g5 the law: 5% a year, or a 30% tax; the four already spend 5 times that
  {
    lines: ["g14", "g15", "g16", "g17"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 120, "法律の決まり　アメリカの民間の財団", { cue: "g14", light: true }),
        { kind: "text", x: 164, y: 180, text: "毎年、運用している資産の", size: 52, cue: "g15", word: "運用" },
        { kind: "text", x: 164, y: 250, text: "5%以上を使う", size: 110, color: "green", cue: "g15", word: "5%" },
        { kind: "text", x: 170, y: 420, text: "守らないと、配らなかった分に30%の税金", size: 44, color: "shu", cue: "g16", word: "30%" },
        { kind: "bar", x: 470, y: 560, w: 70, h: 220, dir: "right", color: "grey", label: "最低ライン", cue: "g17" },
        { kind: "bar", x: 470, y: 680, w: 70, h: 1120, dir: "right", color: "green", label: "4つの財団", value: "5倍以上", cue: "g17", word: "5倍以上" },
        small(172, 880, "出典：アメリカ国税庁の説明書（990-PF）、各財団の税務申告から番組が計算", { cue: "g15", light: true }),
      ],
    },
  },

  // g6 a worry from a scholar of philanthropy (quote card: no photo of her)
  {
    lines: ["g18", "g19", "g20"],
    scene: {
      bg: "photo",
      photo: "bf_card_catalog.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.9 },
        { kind: "text", x: 140, y: 150, text: "それでも、心配する声はある", size: 56, scrim: true, cue: "g18" },
        { kind: "lower", label: "ボストン・カレッジ「慈善と公共の利益フォーラム」共同創設者・ディレクター", text: "レイ・マドフ", rule: 900, x: 140, y: 270, cue: "g19", word: "レイ" },
        {
          kind: "clip",
          x: 120,
          y: 470,
          w: 1640,
          kicker: "Chronicle of Philanthropy　2026年7月15日",
          text: "I'm concerned about how much of this money will actually get spent",
          size: 42,
          color: "brass",
          cue: "g20",
        },
        ...translation(132, 700, "このお金のうち、実際にどれだけが使われるのか、心配している", "g20", { word: "心配" }),
        reader({ cue: "g20" }),
      ],
    },
  },

  // g7 Howard: the hardest part (quote card: no photo of him)
  {
    lines: ["g21", "g22", "g23"],
    scene: {
      bg: "photo",
      photo: "bf_clock_face.jpg",
      motion: "in",
      dim: 0.55,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.9 },
        {
          kind: "clip",
          x: 120,
          y: 220,
          w: 1300,
          kicker: "ハワードさん　CNBC のインタビュー（2026年1月放送）",
          text: "\"The biggest challenge will be balancing the fact that he wants to see this money spent in 10 years, more or less.\"",
          size: 42,
          color: "brass",
          mark: "spent in 10 years, more or less",
          markDelay: 60,
          cue: "g21",
        },
        ...translation(132, 600, "いちばん難しいのは、父の望みとの兼ね合いだ。\nこのお金を、10年くらいで使ってほしい、という望みだ", "g22", { size: 40 }),
        small(134, 860, "Al Jazeera（2026年12月2日）の引用から", { cue: "g21" }),
        reader({ cue: "g21" }),
      ],
    },
  },

  // ================================================================ h 株はどうお金になるか
  // h1 the foundations sell, then give the cash; Howard's foundation sold in 2 days
  {
    lines: ["h01", "h02", "h03", "h04", "h05"],
    scene: {
      chapter: "h",
      bg: "photo",
      photo: "bf_nyse_facade.jpg",
      motion: "up",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.85 },
        { kind: "text", x: 140, y: 140, text: "受け取った株は、どうお金になるのか", size: 56, scrim: true, cue: "h01" },
        { kind: "box", x: 140, y: 290, w: 260, h: 120, text: "株", size: 48, color: "navy", cue: "h02" },
        { kind: "arrow", from: [410, 350], to: [560, 350], color: "cream", label: "売る", cue: "h02", word: "売って" },
        { kind: "box", x: 570, y: 290, w: 260, h: 120, text: "お金", size: 48, color: "green", cue: "h02", word: "お金" },
        { kind: "arrow", from: [840, 350], to: [990, 350], color: "cream", label: "配る", cue: "h02", word: "配ります" },
        { kind: "text", x: 140, y: 500, text: "最近は、数日から数週間で売った例がある", size: 46, scrim: true, cue: "h03", word: "数日" },
        kicker(146, 640, "たとえば、ハワード・G・バフェット財団", { cue: "h04" }),
        { kind: "text", x: 140, y: 700, text: "去年11月10日　40万株を受け取る", size: 50, scrim: true, cue: "h05", word: "40万株" },
        { kind: "text", x: 140, y: 790, text: "→ 2日後に売る", size: 64, color: GIVE_DARK, scrim: true, cue: "h05", word: "2日後" },
        small(146, 900, "出典：財団の税務申告（2025年度）の売却明細", { cue: "h05" }),
      ],
    },
  },

  // h2 voting power: his shares held about 3 in 10 votes, and the block shrinks
  {
    lines: ["h06", "h07", "h08", "h09"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "株を売ると、もう1つ変わること", size: 52, cue: "h06" },
        kicker(170, 230, "バークシャーの議決権", { cue: "h07", word: "議決権", light: true }),
        {
          kind: "grid",
          x: 170,
          y: 290,
          cols: 10,
          rows: 1,
          cell: 110,
          gap: 12,
          color: "grey",
          cue: "h07",
          steps: [
            { from: 0, n: 3, color: "navy", cue: "h07", word: "約3割", stagger: 4 },
            { list: [2], out: [0, 60], cue: "h08", word: "売る", delay: 10 },
            { list: [1], out: [0, 60], cue: "h08", word: "小さく", delay: 6 },
          ],
        },
        { kind: "text", x: 170, y: 440, text: "バフェットさんの株　約3割", size: 56, color: "navy", cue: "h07", word: "約3割" },
        { kind: "text", x: 170, y: 540, text: "財団が売るたびに、この塊は小さくなる", size: 44, cue: "h08" },
        {
          kind: "clip",
          x: 150,
          y: 660,
          w: 1640,
          kicker: "ハワードさん　CNBC のインタビュー（2026年1月放送）",
          text: "\"And then balancing that with how you lose control over Berkshire voting shares.\"",
          size: 34,
          color: "brass",
          cue: "h09",
        },
        ...translation(162, 850, "それと、バークシャーの議決権をどう手放していくか、との兼ね合いだ", "h09", { word: "兼ね合い", size: 34, light: true }),
        small(172, 640, "出典：バフェットの届け出（2026年11月17日、米証券取引委員会）", { cue: "h07", word: "約3割", light: true, size: 20 }),
        reader({ cue: "h09", light: true }),
      ],
    },
  },

  // ================================================================ i 家族には何が残るか
  // i1 not public yet: the other 0.5%
  {
    lines: ["i01", "i02", "i03", "i04"],
    scene: {
      chapter: "i",
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "家族には、何が残るのか", size: 60, cue: "i01" },
        { kind: "text", x: 150, y: 210, text: "まだ公表されていない", size: 52, color: "shu", cue: "i02", word: "公表" },
        {
          kind: "grid",
          x: 170,
          y: 340,
          cols: 20,
          rows: 10,
          cell: 30,
          gap: 6,
          color: "green",
          cue: "i03",
          steps: [{ list: [199], color: "grey", cue: "i03", word: "約0.5%" }],
        },
        { kind: "text", x: 940, y: 360, text: "慈善に回らない", size: 44, cue: "i03", word: "回らない" },
        { kind: "text", x: 934, y: 420, text: "残り約0.5%", size: 100, color: "soft", cue: "i03", word: "約0.5%" },
        { kind: "text", x: 940, y: 560, text: "行き先は、本人も明かしていない", size: 40, cue: "i03", word: "明かして" },
        { kind: "text", x: 940, y: 650, text: "ただ、手がかりはある", size: 48, color: BRASS_PAPER, cue: "i04" },
        small(172, 760, "出典：バフェットの発表（2025年6月27日）、Fortune（2026年12月1日）", { cue: "i03", light: true }),
      ],
    },
  },

  // i2 the 2014 letter: cash for his wife (quote card)
  {
    lines: ["i05", "i06"],
    scene: {
      bg: "photo",
      photo: "bf_vault_door.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.9 },
        {
          kind: "clip",
          x: 120,
          y: 200,
          w: 1260,
          kicker: "株主への手紙　2014年2月",
          text: "One bequest provides that cash will be delivered to a trustee for my wife's benefit.",
          size: 42,
          color: "brass",
          mark: "cash",
          markDelay: 40,
          cue: "i05",
        },
        ...translation(132, 470, "遺贈の1つで、妻のために、現金を管理人に渡すと定めている", "i05", { word: "現金", size: 38 }),
        { kind: "text", x: 140, y: 700, text: "株は全部、慈善へ", size: 54, color: GIVE_DARK, scrim: true, cue: "i06" },
        { kind: "text", x: 140, y: 790, text: "個人に残すのは、現金だけ", size: 54, scrim: true, cue: "i06", word: "現金だけ" },
        reader({ cue: "i05" }),
      ],
    },
  },

  // i3 what the children already received
  {
    lines: ["i07", "i08"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 200, "子どもたちが受け取ってきたもの（1人あたり）", { cue: "i07", light: true }),
        { kind: "box", x: 170, y: 290, w: 720, h: 260, text: "約9万ドル分の株", sub: "若いころに", size: 54, outline: true, color: "navy", cue: "i07" },
        { kind: "box", x: 1000, y: 290, w: 720, h: 260, text: "1,000万ドル", sub: "母親の遺産から", size: 60, outline: true, color: "navy", cue: "i08", word: "1,000万ドル" },
        small(172, 640, "出典：CNBC・Fortune（2026年12月）、バフェットの手紙（2024年11月25日）", { cue: "i07", light: true }),
      ],
    },
  },

  // i4 the rule for children (quote card)
  {
    lines: ["i09", "i10", "i11"],
    scene: {
      bg: "photo",
      photo: "bf_pen_blank_paper.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.9 },
        {
          kind: "clip",
          x: 120,
          y: 200,
          w: 1300,
          kicker: "バフェットの手紙　2024年11月25日",
          text: "hugely wealthy parents should leave their children enough so they can do anything but not enough that they can do nothing",
          size: 42,
          color: "brass",
          cue: "i09",
          word: "手紙",
        },
        ...translation(132, 520, "莫大な富を持つ親は、子どもに、\n何でもできるだけのお金は、残すべきだ。", "i10", { size: 44 }),
        { kind: "text", x: 132, y: 682, text: "でも、何もしなくていいほどは、残すべきではない。", size: 44, scrim: true, cue: "i11" },
        reader({ cue: "i10" }),
      ],
    },
  },

  // ================================================================ j 見立て
  // j1 my view: where it goes is decided; how and how fast is left to the three
  {
    lines: ["j01", "j02", "j03", "j04"],
    scene: {
      chapter: "j",
      bg: "photo",
      photo: "bf_omaha_lake.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.8 },
        kicker(146, 200, "ここから先は、僕の見方", { cue: "j01" }),
        { kind: "text", x: 140, y: 290, text: "行き先は、もう決まっている", size: 64, scrim: true, cue: "j02" },
        { kind: "text", x: 140, y: 420, text: "決まっていないのは、", size: 52, color: FAINT, scrim: true, cue: "j03" },
        { kind: "text", x: 140, y: 500, text: "何に、どれくらいの速さで使うか", size: 72, scrim: true, cue: "j03", word: "何に" },
        { kind: "text", x: 140, y: 680, text: "そこは、3人の子どもに任された", size: 56, color: GIVE_DARK, scrim: true, cue: "j04" },
      ],
    },
  },

  // j2 three things to watch; the second matters most
  {
    lines: ["j05", "j06", "j07", "j08", "j09", "j10"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "これから見るところ", size: 60, cue: "j05" },
        { kind: "text", x: 170, y: 260, text: "① 遺言の公開", size: 60, cue: "j06" },
        { kind: "text", x: 600, y: 278, text: "家族に残る分や、分け方がわかるかもしれない", size: 36, color: "soft", cue: "j06", word: "家族" },
        { kind: "text", x: 170, y: 410, text: "② 財団の毎年の報告", size: 60, cue: "j07" },
        { kind: "text", x: 860, y: 428, text: "使うペースが、本当に上がるか", size: 36, color: "soft", cue: "j07", word: "使う" },
        { kind: "text", x: 170, y: 560, text: "③ 3人が何を選ぶか", size: 60, cue: "j08" },
        { kind: "ring", x: 470, y: 448, w: 720, h: 140, color: "shu", cue: "j09", word: "2つ目" },
        { kind: "text", x: 170, y: 760, text: "受け取る速さに、使う速さが追いつくか", size: 60, color: "green", cue: "j10" },
      ],
    },
  },

  // ================================================================ k 締め
  // k1 back to the first question
  {
    lines: ["k01", "k02", "k03", "k04", "k05"],
    scene: {
      chapter: "k",
      bg: "paper",
      items: [
        kicker(170, 110, "最初の問い", { cue: "k01", light: true }),
        { kind: "text", x: 164, y: 160, text: "約25兆円は、どこへ行くのか", size: 64, cue: "k02" },
        { kind: "rule", from: [170, 280], to: [1750, 280], color: BRASS_PAPER, width: 2, cue: "k03" },
        { kind: "text", x: 170, y: 330, text: "行き先", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "k03" },
        { kind: "text", x: 420, y: 316, text: "4つの家族の財団", size: 60, color: "green", cue: "k03", word: "4つ" },
        { kind: "text", x: 170, y: 480, text: "配る人", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "k04" },
        { kind: "text", x: 420, y: 466, text: "3人の子ども（信託は全員一致）", size: 60, cue: "k04" },
        { kind: "text", x: 170, y: 630, text: "期限", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "k05" },
        { kind: "text", x: 420, y: 616, text: "2034年の年末（財団へ渡す）", size: 60, color: "shu", cue: "k05" },
      ],
    },
  },

  // k2 what it pays for, foundation by foundation
  {
    lines: ["k06", "k07", "k08"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "使い道", size: 60, cue: "k06" },
        ...FOUNDATIONS.map((f, i): Item => ({ kind: "box", x: 150 + i * 420, y: 240, w: 380, h: 200, text: f.name, size: 30, color: "green", cue: "k06", delay: i * 6 })),
        { kind: "text", x: 340, y: 500, text: "大学の奨学金\n妊娠や出産の医療", size: 36, lineHeight: 1.6, align: "center", cue: "k06", word: "奨学金" },
        { kind: "text", x: 760, y: 500, text: "幼い子どもの教育", size: 36, lineHeight: 1.6, align: "center", cue: "k07" },
        { kind: "text", x: 1180, y: 500, text: "食べ物や紛争の支援", size: 36, lineHeight: 1.6, align: "center", cue: "k07", word: "食べ物" },
        { kind: "text", x: 1600, y: 500, text: "地元の農業\n先住民の支援", size: 36, lineHeight: 1.6, align: "center", cue: "k08" },
      ],
    },
  },

  // k3 the last Thanksgiving message: kindness compounds (quote card: no photo of him)
  {
    lines: ["k09", "k10", "k11", "k12", "k13"],
    scene: {
      bg: "photo",
      photo: "bf_calm_water.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.6, size: 0.9 },
        { ...KINDNESS, cue: "k09", speed: 1.1 },
        small(170, 600, "バークシャーCEO グレッグ・エイベルさんは、追悼文（2026年12月1日）で「最後の感謝祭のメッセージ」と呼んだ", { cue: "k10", word: "最後" }),
        reader({ cue: "k12" }),
        ...translation(170, 680, "去年の感謝祭に、親切はただだが、値がつけられないと書いた。\n1年たって付け加えるなら、親切は複利で増える。\nチャーリーと私が買ったどんなものより、高い利回りで。", "k12", { size: 38 }),
      ],
    },
  },

  // k4 the question to you (still)
  {
    lines: ["k14"],
    scene: {
      bg: "photo",
      photo: "bf_dusk_sky.jpg",
      motion: "still",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.62 },
        question(140, 660, "あなたなら、この25兆円、\n何に使ってほしいですか。", "k14", { size: 76 }),
      ],
    },
  },

  // k5 the end card
  {
    lines: ["k15"],
    overlay: { kind: "end" },
    scene: {
      bg: "dark",
      items: [],
    },
  },
];

// At a cut the old picture fades out while the new one fades in (20 frames). So that two
// text-heavy pictures never sit on top of each other, every item without its own `until`
// fades as the next shot's first line starts (scrims and veils stay with their photo).
BUFFETT3_SHOTS.forEach((shot, i) => {
  const next = BUFFETT3_SHOTS[i + 1];
  if (!shot.scene || !next) return;
  for (const it of shot.scene.items) {
    if (it.until === undefined && it.kind !== "scrim" && it.kind !== "veil") it.until = next.lines[0];
  }
});
