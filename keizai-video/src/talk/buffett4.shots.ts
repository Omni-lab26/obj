import type { Item, LetterItem } from "./Scene";
import type { LonLat } from "./sceneGeo";
import { Shot } from "./shots";

// Episode "buffett4": the same money as buffett3, told as one wave (台本_第4版_波.md).
// Callbacks (19 years vs 2 days; flowers vs "kindness compounds"), one running metaphor
// (frozen food, a freezer with three keys, four kitchens), and photos of mixed kinds
// (people, places, documents, the work on the ground, old pictures, maps, figures, a quiz).
// No speaker photo while a quote card is on screen (the voice is not theirs). Every photo once.
//   node scripts/talk_stills.mjs buffett4 out/<dir> 0.5 <frames…>
//
// Colours, one per meaning for the whole video:
//   green  寄付・財団・使う         navy   バークシャーの株
//   shu    期限・打ち消し・注意     grey   まだ決まっていない
//   yellow マーカー                 brass  house accent: rules, small labels, 「番組の訳」

const GIVE_DARK = "#5DB487"; // green, a shade lighter on dark grounds and photos
const BRASS_PAPER = "#8C6A2C"; // brass label on paper
const FAINT = "rgba(251,246,236,0.72)";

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
  { name: "スーザン・トンプソン・\nバフェット財団", who: "スージーさん", field: "妊娠・出産の医療、奨学金", spend: 2500, label: "約2,500億円" },
  { name: "シャーウッド財団", who: "スージーさん", field: "幼い子どもの教育", spend: 490, label: "約490億円" },
  { name: "ハワード・G・\nバフェット財団", who: "ハワードさん", field: "食べ物と紛争", spend: 820, label: "約820億円" },
  { name: "ノボ財団", who: "ピーターさん・\nジェニファーさん", field: "地元の農業と食", spend: 400, label: "約400億円" },
];

// ---------------------------------------------------------------- places

const ABUJA: LonLat = [7.49, 9.06];
const NEW_YORK: LonLat = [-74.0, 40.71];

// ---------------------------------------------------------------- photos new in this version
// (bf4_*: copied in from the candidate lists; credits in src/line/credits.json)
const P = {
  kiewit: "bf4_kiewit_plaza.jpg",
  yearbook: "bf4_buffett_1947.jpg",
  buffett2010: "bf5_buffett_2010_white_house.jpg",
  freezer: "bf4_freezer.jpg",
  keys: "bf5_padlock_three_keys_2021.jpg",
  courthouse: "bf3_courthouse.jpg",
  nigeria: "bf5_nigeria_health_ministry_abuja_2026.jpg",
  rwanda: "bf5_rwanda_terraced_hills_2016.jpg",
  trucks: "bf5_hgbf_fire_trucks_odesa_2023.jpg",
  omaha: "bf5_omaha_aerial_2026.jpg",
  venue: "bf5_meeting_venue_2013.jpg",
  gatesSign: "bf5_gates_fdn_sign_2012.jpg",
  form990: "bf4_form990pf.jpg",
  kitchen: "bf4_kitchen.jpg",
  meeting: "bf3_bh_meeting_2025.jpg",
  munger: "bf4_munger.jpg",
};

const LETTER_2024_TRUST = "I know the three well and trust them completely. Future generations are another matter.";
const LETTER_2024_LONGER = "... the massive wealth I've collected may take longer to deploy than my children live.";
const LETTER_2024_HOPE = "... three potential successor trustees have been designated. ... I hope Susie, Howie and Peter themselves disburse all of my assets.";
const LETTER_2023 = "They were not fully prepared for this awesome responsibility in 2006, but they are now.";

export const BUFFETT4_SHOTS: Shot[] = [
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

  // a1b who he was: the company he ran for 60 years, and what it owns
  {
    lines: ["a02b", "a02c"],
    scene: {
      bg: "photo",
      photo: "bf_mof2011_standing.mp4",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.92, size: 0.62 },
        kicker(170, 560, "バークシャー・ハサウェイ", { cue: "a02b" }),
        { kind: "text", x: 164, y: 604, text: "1965年から60年、バフェットさんが率いた会社", size: 54, scrim: true, cue: "a02b" },
        { kind: "box", x: 170, y: 720, w: 400, h: 120, text: "保険", size: 54, color: "navy", cue: "a02c", word: "保険" },
        { kind: "box", x: 620, y: 720, w: 400, h: 120, text: "鉄道", size: 54, color: "navy", cue: "a02c", word: "鉄道" },
        { kind: "box", x: 1070, y: 720, w: 400, h: 120, text: "電力", size: 54, color: "navy", cue: "a02c", word: "電力" },
        { kind: "text", x: 170, y: 870, text: "などの会社を、まるごと持つ、アメリカの大きな会社", size: 44, scrim: true, cue: "a02c", word: "まるごと" },
        small(172, 950, "例：保険のガイコ、鉄道の BNSF、電力のバークシャー・ハサウェイ・エナジー", { cue: "a02c", word: "まるごと" }),
        taken("資料映像　2011年2月、大統領自由勲章の授与式（ホワイトハウス）", { cue: "a02b" }),
      ],
    },
  },

  // a2 the announcement, as a clipping on a dark ground
  {
    lines: ["a03"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 140,
          y: 300,
          w: 1300,
          kicker: "バークシャー・ハサウェイの発表　2026年12月1日",
          text: "passed away peacefully today at the age of 96",
          size: 50,
          color: "brass",
          rotate: -0.3,
          cue: "a03",
        },
        ...translation(150, 600, "本日、96歳で安らかに亡くなった", "a03", { word: "安らか", size: 44 }),
      ],
    },
  },

  // a3 the fortune, and the question everyone asks first
  {
    lines: ["a05", "a06"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 190, "フォーブスの推計", { cue: "a05" }),
        { kind: "text", x: 144, y: 232, text: "亡くなった時点の財産", size: 52, cue: "a05" },
        { kind: "text", x: 140, y: 400, text: "約", size: 76, cue: "a05", word: "約25兆円" },
        { kind: "count", x: 226, y: 320, from: 25, to: 25, size: 170, suffix: "兆円", cue: "a05", word: "約25兆円", dur: 30 },
        { kind: "text", x: 146, y: 560, text: "1,575億ドル", size: 40, color: FAINT, cue: "a05", word: "約25兆円", delay: 20 },
        small(148, 620, "1ドル＝159.62円で換算（2026年12月1日）", { cue: "a05", word: "約25兆円", delay: 26 }),
        { kind: "rule", from: [146, 720], to: [1100, 720], color: "brass", width: 2, cue: "a06" },
        { kind: "text", x: 140, y: 760, text: "子どもは、いくら受け取る？", size: 84, type: true, cue: "a06", word: "子ども" },
      ],
    },
  },

  // a4 two weeks before: his own sentence, on a dark ground (quote card: no photo of him; the stand-in table photo was dropped 2026-12-11)
  {
    lines: ["a07", "a08", "a09"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 140, y: 200, text: "行き先は、本人がもう書いていた", size: 60, scrim: true, cue: "a07", until: "a08" },
        { ...THANKSGIVING, cue: "a08", speed: 1.0 },
        ...translation(160, 640, "私のバークシャー株は、すべて4つの財団に寄付される", "a09", { size: 40 }),
        reader({ cue: "a09" }),
      ],
    },
  },

  // a5 the answer: the family's four foundations
  {
    lines: ["a10", "a10b", "a10c", "a10d"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 140, "答え", { cue: "a10", light: true }),
        { kind: "text", x: 144, y: 190, text: "家族の4つの財団", size: 96, color: "green", cue: "a10", word: "4つ" },
        { kind: "text", x: 150, y: 350, text: "財団：まとまったお金を持ち、学校や医療、困っている人の支援などに配る団体", size: 34, color: BRASS_PAPER, cue: "a10b", word: "財団" },
        ...FOUNDATIONS.flatMap((f, i): Item[] => [
          { kind: "box", x: 150 + i * 420, y: 440, w: 380, h: 230, text: f.name, size: 30, outline: true, color: "green", cue: "a10", delay: 16 + i * 6 },
          { kind: "text", x: 150 + i * 420 + 190, y: 700, text: "率いる人：" + f.who, size: 30, align: "center", color: "soft", cue: "a10c", word: "3人", delay: i * 6 },
          { kind: "text", x: 150 + i * 420 + 190, y: 830, text: f.field, size: 30, align: "center", color: "green", cue: "a10d", word: "何に", delay: i * 6 },
        ]),
        small(150, 940, "力を入れる分野は、財団の資料や報道から番組がまとめたもの", { cue: "a10d", word: "何に", light: true }),
      ],
    },
  },

  // a6 the catch: a man who hardly sold — his office building, and the young man in 1947
  {
    lines: ["a11", "a12", "a13"],
    scene: {
      bg: "photo",
      photo: P.kiewit,
      focus: "60% 45%",
      motion: "up",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.75 },
        { kind: "text", x: 140, y: 170, text: "ひとつ、引っかかること", size: 52, color: "brass", scrim: true, cue: "a11" },
        { kind: "text", x: 140, y: 280, text: "株を、ほとんど売らない人", size: 72, scrim: true, cue: "a12", word: "売らない" },
        { kind: "card", photo: P.yearbook, x: 1380, y: 220, w: 360, h: 460, rotate: 2, caption: "卒業アルバム（1947年）", cue: "a12", delay: 10 },
        { kind: "box", x: 140, y: 520, w: 260, h: 110, text: "株", size: 46, color: "navy", cue: "a13" },
        { kind: "arrow", from: [410, 575], to: [600, 575], color: "cream", label: "売る", cue: "a13", word: "売られて" },
        { kind: "box", x: 610, y: 520, w: 300, h: 110, text: "財団が使う", size: 40, color: "green", cue: "a13", word: "使われて" },
        taken("バークシャーの本社が入るビル（オマハ、写真は2010年）", { cue: "a11" }),
      ],
    },
  },

  // a7 today's real question, over the Missouri at Omaha
  {
    lines: ["a13b", "a13c", "a14", "a15"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 170, "本人の考え", { cue: "a13b", until: "a14" }),
        {
          kind: "clip",
          x: 140,
          y: 220,
          w: 1150,
          kicker: "ギビング・プレッジへのバフェットの手紙　2010年",
          text: "Nothing will go to endowments; I want the money spent on current needs.",
          size: 38,
          color: "brass",
          cue: "a13b",
          until: "a14",
        },
        ...translation(150, 430, "基金にはしない。お金は、いまの必要のために使ってほしい", "a13b", { word: "いま必要", size: 36, until: "a14" }),
        reader({ cue: "a13b", until: "a14" }),
        { kind: "text", x: 140, y: 600, text: "でも25兆円は、いまの4つの財団が使う額の", size: 44, scrim: true, cue: "a13c", until: "a14" },
        { kind: "text", x: 140, y: 680, text: "何十年分", size: 110, color: GIVE_DARK, scrim: true, cue: "a13c", word: "何十年分", until: "a14" },
        kicker(146, 230, "だから、きょういちばん話したいこと", { cue: "a14" }),
        { kind: "text", x: 140, y: 300, text: "「どこへ」より、", size: 64, color: FAINT, scrim: true, cue: "a14" },
        { kind: "text", x: 140, y: 400, text: "いつまでに、使い切れるか", size: 88, scrim: true, cue: "a14", word: "いつまでに" },
        { kind: "text", x: 146, y: 640, text: "本人　→　3人の子ども　→　4つの財団　→　売られる株", size: 40, color: GIVE_DARK, scrim: true, cue: "a15", word: "順に" },
      ],
    },
  },

  // ================================================================ b 本人
  // b1 a bank vault: you'd think it is cash
  {
    lines: ["b01", "b02"],
    scene: {
      chapter: "b",
      bg: "photo",
      photo: "bf_vault_door.jpg",
      motion: "in",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.75 },
        kicker(146, 260, "まずは、本人から", { cue: "b01" }),
        question(140, 330, "25兆円の現金が、\n銀行に？", "b02", { size: 80 }),
      ],
    },
  },

  // b2 99.5% in shares: 200 squares, one of them not
  {
    lines: ["b03", "b04"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 170, y: 110, text: "実際は、ほぼ全部が、バークシャーの株", size: 52, cue: "b03" },
        {
          kind: "grid",
          x: 170,
          y: 250,
          cols: 20,
          rows: 10,
          cell: 34,
          gap: 6,
          color: "navy",
          cue: "b04",
          steps: [{ list: [199], color: "grey", cue: "b04", word: "99.5%", delay: 20 }],
        },
        kicker(1000, 260, "本人の説明（2024年6月）", { cue: "b04", light: true }),
        { kind: "text", x: 1000, y: 310, text: "株が", size: 56, cue: "b04", word: "株が" },
        { kind: "text", x: 990, y: 380, text: "約99.5%", size: 150, color: "navy", cue: "b04", word: "99.5%" },
        small(172, 860, "出典：バークシャー・ハサウェイの発表（2024年6月28日）", { cue: "b04", light: true }),
      ],
    },
  },

  // b3 he hardly sold: 19 years without a trade, over an old share certificate
  {
    lines: ["b05", "b06", "b07"],
    scene: {
      bg: "photo",
      photo: "bf_mof2011_medal.mp4",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.9, size: 0.6 },
        { kind: "scrim", side: "left", strength: 0.6, size: 0.5 },
        taken("資料映像　2011年2月、大統領自由勲章を受けるバフェットさん（ホワイトハウス）", { cue: "b05" }),
        { kind: "text", x: 140, y: 470, text: "しかも、ほとんど売っていない", size: 58, scrim: true, cue: "b05" },
        kicker(146, 580, "去年の本人の説明", { cue: "b06" }),
        { kind: "count", x: 140, y: 610, from: 19, to: 19, size: 140, suffix: "年間", cue: "b06", word: "19年間", dur: 24 },
        { kind: "text", x: 146, y: 790, text: "1株も売り買いしていない", size: 50, scrim: true, cue: "b06", word: "1株" },
        { kind: "box", x: 140, y: 870, w: 640, h: 92, text: "あとで大事になる", size: 42, outline: true, color: "yellow", cue: "b07" },
        { kind: "source", text: "バフェットの発表（2025年6月27日）", cue: "b06" },
      ],
    },
  },

  // b4 the house: bought in 1958
  {
    lines: ["b08", "b09", "b10"],
    scene: {
      bg: "photo",
      photo: "bf3_house.jpg",
      motion: "in",
      focus: "50% 45%",
      dim: 0.1,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.5 },
        { kind: "lower", label: "オマハ・ダンディー地区", text: "バフェットさんの自宅とされる家", rule: 600, cue: "b08" },
        { kind: "text", x: 140, y: 600, text: "1958年に、3万1,500ドルで購入", size: 60, scrim: true, cue: "b09", word: "1958年", until: "b10" },
        { kind: "text", x: 140, y: 600, text: "家の前に、近所の人たちが花を", size: 60, scrim: true, cue: "b10" },
        taken("写真は2010年", { cue: "b08" }),
        { kind: "source", text: "バフェットの株主への手紙（2011年2月）", cue: "b09", until: "b10" },
        { kind: "source", text: "KETV、WOWT（12月2日）", cue: "b10" },
      ],
    },
  },

  // b5 after his death: a small burial, and "donate instead" — plain dark card (the house is not shown twice)
  {
    lines: ["b11b", "b11", "b11c"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 200, "12月3日", { cue: "b11b" }),
        { kind: "text", x: 140, y: 250, text: "3人の子どもと妹が立ち会い、小さな式で埋葬", size: 52, cue: "b11b" },
        { kind: "text", x: 140, y: 440, text: "家族は、花の代わりに", size: 60, cue: "b11", word: "花の代わり" },
        { kind: "text", x: 140, y: 540, text: "地元の慈善団体や病院への寄付をお願いした", size: 60, color: GIVE_DARK, cue: "b11", word: "寄付" },
        { kind: "text", x: 146, y: 730, text: "ただ、寄付に回る25兆円は、いまはまだ株のまま", size: 46, color: FAINT, cue: "b11c", word: "株のまま" },
        { kind: "source", text: "AP（12月5日）、WOWT（12月2日）", cue: "b11b" },
      ],
    },
  },

  // b6 the metaphor: shares are frozen food
  {
    lines: ["b11d", "b12", "b13"],
    scene: {
      bg: "photo",
      photo: P.freezer,
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.75 },
        { kind: "text", x: 140, y: 200, text: "株を、台所の食材にたとえると", size: 46, color: FAINT, scrim: true, cue: "b11d" },
        { kind: "text", x: 140, y: 290, text: "株は、凍った食材", size: 90, scrim: true, cue: "b12", word: "凍った" },
        { kind: "text", x: 146, y: 440, text: "売って解かすまで、配るお金にはならない", size: 46, color: FAINT, scrim: true, cue: "b12", word: "解かす" },
        { kind: "text", x: 140, y: 640, text: "凍ったままの25兆円を、", size: 56, scrim: true, cue: "b13" },
        { kind: "text", x: 140, y: 730, text: "誰が動かすのか。", size: 80, type: true, scrim: true, cue: "b13", word: "誰が" },
      ],
    },
  },

  // c1 who moves it: the three children; the opening question comes back and is answered at once (g, moved here 2026-12-11)
  {
    lines: ["c01", "c02"],
    scene: {
      chapter: "c",
      bg: "dark",
      items: [
        kicker(152, 330, "凍ったままの25兆円を", { cue: "c01" }),
        { kind: "text", x: 144, y: 380, text: "動かすのは、3人の子どもたち", size: 84, cue: "c01" },
        { kind: "rule", from: [150, 560], to: [900, 560], color: FAINT, width: 2, cue: "c02" },
        kicker(152, 600, "冒頭の問い", { cue: "c02" }),
        { kind: "text", x: 144, y: 650, text: "子どもは、いくら受け取る？", size: 68, cue: "c02", word: "いくら" },
      ],
    },
  },

  // ================================================================ g 家族
  // g1 not public yet: the other 0.5%
  {
    lines: ["g01", "g01b", "g01c", "g01d"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "株は、すべて財団へ", size: 60, cue: "g01" },
        { kind: "text", x: 150, y: 250, text: "ここで、税金はどうなるのか", size: 52, color: BRASS_PAPER, cue: "g01b" },
        kicker(156, 390, "アメリカの遺産税（日本の相続税にあたる）", { cue: "g01c", light: true }),
        { kind: "text", x: 150, y: 430, text: "税率は最高40%", size: 110, color: "navy", cue: "g01c", word: "税率" },
        { kind: "text", x: 150, y: 640, text: "慈善のために遺した分には、かからない", size: 64, color: "green", cue: "g01d" },
        { kind: "text", x: 1330, y: 668, text: "（アメリカの税の決まり）", size: 32, font: "sans", color: "soft", cue: "g01d" },
        { kind: "text", x: 156, y: 750, text: "財団へ行く株の分は、対象にならない", size: 42, color: "soft", cue: "g01d", word: "財団" },
        small(156, 880, "出典：アメリカ内国歳入庁（IRS）の遺産税の説明", { cue: "g01c", light: true }),
      ],
    },
  },

  // g1 not public yet: the other 0.5%
  {
    lines: ["g02", "g03", "g04"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "株は、すべて財団へ", size: 60 },
        { kind: "text", x: 150, y: 210, text: "家族にいくら残るかは、まだ公表されていない", size: 52, color: "shu", cue: "g02", word: "公表" },
        {
          kind: "grid",
          x: 170,
          y: 340,
          cols: 20,
          rows: 10,
          cell: 30,
          gap: 6,
          color: "green",
          cue: "g03",
          steps: [{ list: [199], color: "grey", cue: "g03", word: "約0.5%" }],
        },
        { kind: "text", x: 940, y: 360, text: "慈善に回らない", size: 44, cue: "g03", word: "回らない" },
        { kind: "text", x: 934, y: 420, text: "残り約0.5%", size: 100, color: "soft", cue: "g03", word: "約0.5%" },
        { kind: "text", x: 940, y: 560, text: "行き先は、本人も明かしていない", size: 40, cue: "g03", word: "明かして" },
        { kind: "text", x: 940, y: 650, text: "ただ、手がかりはある", size: 48, color: BRASS_PAPER, cue: "g04" },
        small(172, 760, "出典：バフェットの発表（2025年6月27日）、Fortune（2026年12月1日）", { cue: "g03", light: true }),
      ],
    },
  },
  // g2 the 2014 letter: cash for his wife (quote card)
  {
    lines: ["g05", "g06"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 120,
          y: 200,
          w: 1400,
          kicker: "バフェットの株主への手紙　2014年2月",
          text: "One bequest provides that cash will be delivered to a trustee for my wife's benefit.",
          size: 44,
          color: "brass",
          mark: "cash",
          markDelay: 40,
          cue: "g05",
        },
        ...translation(132, 470, "遺贈の1つで、（再婚した）妻のために、現金を管理人に渡すと定めている", "g05", { word: "現金", size: 38 }),
        { kind: "text", x: 140, y: 700, text: "株は全部、慈善へ", size: 54, color: GIVE_DARK, cue: "g06" },
        { kind: "text", x: 140, y: 790, text: "個人に残すのは、現金だけ", size: 54, cue: "g06", word: "現金だけ" },
        reader({ cue: "g05" }),
      ],
    },
  },
  // g3 what the children received from their mother, and the rule (quote card)
  {
    lines: ["g06b", "g07", "g08", "g09"],
    scene: {
      bg: "paper",
      items: [
        { kind: "box", x: 170, y: 110, w: 820, h: 150, text: "1人1,000万ドル", sub: "2004年に亡くなった母親の遺産から", size: 56, outline: true, color: "navy", cue: "g06b" },
        {
          kind: "clip",
          x: 140,
          y: 330,
          w: 1500,
          kicker: "バフェットの手紙　2024年11月25日",
          text: "hugely wealthy parents should leave their children enough so they can do anything but not enough that they can do nothing",
          size: 40,
          color: "brass",
          cue: "g07",
          word: "手紙",
        },
        ...translation(152, 600, "莫大な富を持つ親は、子どもに、\n何でもできるだけのお金は、残すべきだ。", "g08", { size: 42, light: true }),
        { kind: "text", x: 152, y: 760, text: "でも、何もしなくていいほどは、残すべきではない。", size: 42, cue: "g09" },
        reader({ cue: "g08", light: true }),
      ],
    },
  },
  // ================================================================ c 3人
  // c1 the three children, one by one
  {
    lines: ["c03", "c04", "c05", "c05b", "c05c", "c06", "c06b", "c07", "c07b"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 90, text: "3人のいちばんの役目は", size: 44, cue: "c03" },
        { kind: "text", x: 150, y: 150, text: "受け取るより、配ること", size: 60, color: "green", cue: "c03", word: "配る" },
        { kind: "card", photo: "bf5_susie_2015.jpg", x: 130, y: 270, w: 500, h: 470, rotate: -2, caption: "長女　スージーさん（73歳）", focus: "50% 50%", cue: "c04", word: "スージー" },
        small(150, 790, "オマハで2つの財団を率いる\n写真は2015年、海軍の艦の命名式", { cue: "c04", word: "オマハ", light: true }),
        { kind: "card", photo: "bf3_howard_2016_stage.jpg", x: 700, y: 290, w: 560, h: 450, rotate: 1.5, caption: "長男　ハワードさん（12月16日で72歳）", focus: "45% 35%", cue: "c05", word: "ハワード" },
        small(720, 790, "ことし9月から、バークシャーの会長\n写真は2016年", { cue: "c05", word: "会長", light: true }),
        { kind: "card", photo: "bf3_peter_2009.jpg", x: 1330, y: 250, w: 440, h: 520, rotate: -1.5, caption: "次男　ピーターさん（68歳）", focus: "50% 30%", cue: "c06", word: "ピーター" },
        small(1350, 830, "ニューヨーク州に住む作曲家\n写真は2009年", { cue: "c06", word: "作曲家", light: true }),
        { kind: "text", x: 150, y: 930, text: "12月9日　ハワードさんは、コカ・コーラの取締役にも再び", size: 38, color: BRASS_PAPER, cue: "c05b", until: "c05c" },
        { kind: "text", x: 150, y: 930, text: "コカ・コーラ：いちばん大きな株主は、バークシャー", size: 38, color: BRASS_PAPER, cue: "c05c", until: "c06" },
        { kind: "text", x: 150, y: 930, text: "ハワードさんも、ピーターさんも、それぞれ自分の財団を率いる", size: 38, color: BRASS_PAPER, cue: "c06b", until: "c07" },
        { kind: "text", x: 150, y: 930, text: "3人は、遺言を実行する役で、遺産を受け取る信託の管理役", size: 38, color: BRASS_PAPER, cue: "c07", word: "遺言", until: "c07b" },
        { kind: "text", x: 150, y: 930, text: "信託：財産を預かって、決められた目的のために管理する仕組み", size: 38, color: BRASS_PAPER, cue: "c07b", word: "財産" },
      ],
    },
  },

  // c3 not the children at first: the Gates Foundation while he lived, not after
  {
    lines: ["c08", "c09", "c09b", "c10"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "最初から、子どもに任せるつもりではなかった", size: 50, cue: "c08" },
        { kind: "box", x: 170, y: 240, w: 460, h: 130, text: "生きているあいだ", size: 44, outline: true, color: BRASS_PAPER, cue: "c09" },
        { kind: "arrow", from: [650, 305], to: [930, 305], color: "green", cue: "c09", delay: 6 },
        { kind: "box", x: 950, y: 240, w: 560, h: 130, text: "ゲイツ財団", size: 48, color: "green", cue: "c09", word: "ゲイツ財団" },
        { kind: "text", x: 950, y: 388, text: "マイクロソフトを作った、ビル・ゲイツさんの財団", size: 32, color: "green", cue: "c09b" },
        { kind: "text", x: 950, y: 438, text: "2006年　生きているうちに毎年、株を贈る約束", size: 34, color: "soft", cue: "c10" },
        { kind: "card", photo: P.gatesSign, x: 950, y: 520, w: 560, h: 390, rotate: -1.5, caption: "ゲイツ財団の本部の入口（2012年）", cue: "c09", delay: 20 },
        small(960, 945, "壁の文字は当時の名前", { cue: "c09", delay: 20, light: true }),
      ],
    },
  },

  // c3b how much the Gates Foundation received each year
  {
    lines: ["c10b", "c10e", "c10c", "c10d"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 140, "ゲイツ財団が受け取った株", { cue: "c10b", light: true }),
        { kind: "text", x: 164, y: 190, text: "取り分けた株の残りの5%を、毎年", size: 54, cue: "c10b" },
        { kind: "text", x: 170, y: 280, text: "だから株の数は、年ごとに少しずつ減る", size: 40, color: "soft", cue: "c10e", word: "減って" },
        kicker(170, 400, "最後になった去年（2025年）", { cue: "c10c", light: true }),
        { kind: "text", x: 164, y: 440, text: "約943万株", size: 110, color: "green", cue: "c10c", word: "943万株" },
        kicker(170, 630, "2006〜2025年の20年で、合わせて", { cue: "c10d", light: true }),
        { kind: "text", x: 164, y: 670, text: "479億ドル", size: 110, color: "green", cue: "c10d", word: "479億ドル" },
        { kind: "text", x: 760, y: 720, text: "約7.6兆円", size: 64, color: "soft", cue: "c10d", word: "7.6兆円" },
        small(172, 900, "出典：バフェットの手紙（2006年6月26日）、バークシャー・ハサウェイの発表（2025年6月）、ゲイツ財団の資料。円は1ドル159.62円で番組が計算", { cue: "c10b", light: true, size: 20 }),
      ],
    },
  },

  // c3c not after his death
  {
    lines: ["c11", "c12", "c12b"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "亡くなったあとの分は、どうなるのか", size: 50, cue: "c11" },
        { kind: "box", x: 170, y: 240, w: 460, h: 130, text: "生きているあいだ", size: 44, outline: true, color: BRASS_PAPER, cue: "c11" },
        { kind: "arrow", from: [650, 305], to: [930, 305], color: "green", cue: "c11" },
        { kind: "box", x: 950, y: 240, w: 560, h: 130, text: "ゲイツ財団", size: 48, color: "green", cue: "c11" },
        { kind: "text", x: 950, y: 395, text: "2006〜2025年　毎年、株を贈った", size: 34, color: "soft", cue: "c11" },
        { kind: "box", x: 170, y: 500, w: 460, h: 130, text: "亡くなったあと", size: 44, outline: true, color: BRASS_PAPER, cue: "c11", word: "亡くなった" },
        { kind: "arrow", from: [650, 565], to: [930, 565], color: "grey", dashed: true, cue: "c11", word: "亡くなった", delay: 6 },
        { kind: "box", x: 950, y: 500, w: 560, h: 130, text: "ゲイツ財団", size: 48, outline: true, color: "grey", cue: "c11", word: "亡くなった", delay: 10 },
        { kind: "rule", from: [930, 570], to: [1530, 560], color: "shu", width: 8, draw: 14, cue: "c11", word: "行きません" },
        kicker(170, 700, "2024年の本人の説明：亡くなったあとの分は、ゲイツ財団へ行かない", { cue: "c12", light: true }),
        { kind: "text", x: 170, y: 750, text: "2006年には「死後も続ける」と書いていた　→　途中で考えを変えたことになる", size: 40, cue: "c12b", word: "考えを" },
        small(172, 880, "出典：バフェットの手紙（2006年6月26日）、バークシャー・ハサウェイの発表（2024年6月28日）", { cue: "c12", light: true }),
      ],
    },
  },

  // c4 the clue: the 2023 letter (quote card: no photo of him)
  {
    lines: ["c13", "c14", "c15", "c16"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 150, y: 120, text: "なぜ、子どもたちに任せたのか", size: 52, color: "brass", cue: "c13" },
        {
          kind: "clip",
          x: 140,
          y: 260,
          w: 1500,
          kicker: "バフェットの手紙　2023年11月21日",
          text: LETTER_2023,
          size: 46,
          color: "brass",
          mark: "but they are now",
          markDelay: 60,
          cue: "c14",
          word: "手紙",
        },
        ...translation(152, 600, "（子どもたちは）2006年の時点では、この重い責任への準備が十分ではなかった。\nでも、今はできている。", "c15", { size: 40 }),
        reader({ cue: "c15" }),
      ],
    },
  },

  // c5 one rule: all three must agree — a lock that needs three keys
  {
    lines: ["c17", "c18", "c18b", "c19"],
    scene: {
      bg: "photo",
      photo: P.keys,
      motion: "in",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.66 },
        { kind: "text", x: 140, y: 200, text: "3人には、1つ決まりがある", size: 46, color: FAINT, scrim: true, cue: "c17" },
        kicker(146, 470, "さっきの台所で言えば", { cue: "c19", word: "台所" }),
        { kind: "text", x: 140, y: 290, text: "信託は、全員一致でないと決められない", size: 56, scrim: true, cue: "c18", word: "全員一致" },
        { kind: "text", x: 144, y: 384, text: "全員一致が要るのは、遺産を受け取る信託を動かすとき", size: 38, color: FAINT, scrim: true, cue: "c18b" },
        { kind: "text", x: 140, y: 520, text: "鍵が3本そろわないと", size: 70, scrim: true, cue: "c19", word: "鍵" },
        { kind: "text", x: 140, y: 620, text: "開かない冷凍庫", size: 90, color: "#9CC9E8", scrim: true, cue: "c19", word: "冷凍庫" },
        small(146, 780, "出典：バフェットの手紙（2023年11月21日）", { cue: "c18" }),
      ],
    },
  },

  // c6 the trouble with "all must agree" — and why he saw a strength (quote card: no photo of him)
  {
    lines: ["c20", "c21", "c22", "c23", "c24", "c25"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "全員一致の、困るところ", size: 54, cue: "c20" },
        { kind: "text", x: 150, y: 190, text: "1人が反対するだけで、話が止まる", size: 46, color: "shu", cue: "c21", word: "首を" },
        { kind: "text", x: 150, y: 310, text: "でも本人は、強みと見ていた　頼みに来た人を、その場で断れる", size: 40, color: "green", cue: "c22", word: "強み" },
        {
          kind: "clip",
          x: 140,
          y: 420,
          w: 1600,
          kicker: "バフェットの手紙　2024年11月25日",
          text: "\"It's not something that would ever receive my brother's consent.\"",
          size: 40,
          color: "brass",
          cue: "c24",
        },
        ...translation(152, 620, "「それは、きょうだいが決して賛成しない話です」", "c24", { word: "きょうだい", size: 38, light: true }),
        { kind: "rule", from: [150, 780], to: [1750, 780], color: BRASS_PAPER, width: 2, cue: "c25" },
        kicker(150, 810, "僕の見方", { cue: "c25", light: true }),
        { kind: "text", x: 150, y: 860, text: "うまくいくかは、人柄より仕組みで決まる", size: 50, cue: "c25", word: "仕組み" },
        reader({ cue: "c24", light: true }),
      ],
    },
  },

  // c7 how the children feel (quote cards: no photos of them), and Peter's piece after the death
  {
    lines: ["c26", "c27", "c27b", "c28", "c28b", "c28c", "c28d"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 110, "CNBC のインタビュー　2026年1月放送", { cue: "c26", until: "c28b" }),
        { kind: "text", x: 140, y: 420, text: "子どもたちの言葉", size: 84, cue: "c26", until: "c27" },
        {
          kind: "clip",
          x: 120,
          y: 160,
          w: 1100,
          kicker: "ピーターさん",
          text: "\"I did not want it.\"",
          size: 44,
          color: "brass",
          cue: "c27",
          until: "c28b",
        },
        ...translation(1250, 196, "私は望んでいなかった", "c27", { size: 36, until: "c28b" }),
        {
          kind: "clip",
          x: 120,
          y: 340,
          w: 1100,
          kicker: "ピーターさん",
          text: "\"It obviously puts an enormous amount of pressure on us.\"",
          size: 36,
          color: "brass",
          cue: "c27b",
          until: "c28b",
        },
        ...translation(1250, 376, "私たちには、明らかに\n大変な重圧だ", "c27b", { size: 36, until: "c28b" }),
        {
          kind: "clip",
          x: 120,
          y: 600,
          w: 1640,
          kicker: "ハワードさん",
          text: "\"It's something nobody has done, certainly not as a family.\"",
          size: 44,
          color: "brass",
          cue: "c28",
          until: "c28b",
        },
        ...translation(132, 800, "誰もやったことがない。家族としてはなおさらだ", "c28", { size: 38, until: "c28b" }),
        reader({ cue: "c27", until: "c28b" } as When & { until?: string }),
        kicker(146, 110, "亡くなったあと　ピーターさんの新聞への寄稿（2026年12月3日）", { cue: "c28b" }),
        {
          kind: "clip",
          x: 120,
          y: 180,
          w: 1640,
          kicker: "ピーターさん　ニューヨーク・タイムズへの寄稿",
          text: "Now, nearly all of my father's estate will be returned to the society that allowed him to do what he loved.",
          size: 40,
          color: "brass",
          mark: "returned to the society",
          markDelay: 220,
          cue: "c28b",
        },
        ...translation(132, 420, "父の遺産のほぼ全部が、\n父に好きなことをさせてくれた社会へ返される", "c28c", { size: 40 }),
        {
          kind: "clip",
          x: 120,
          y: 620,
          w: 1640,
          kicker: "同じ寄稿から",
          text: "How that gets distributed is a task that, frankly, I'm not looking forward to …",
          size: 40,
          color: "brass",
          cue: "c28d",
        },
        ...translation(132, 790, "どう配るかは、正直、気が進まない仕事だ", "c28d", { size: 40 }),
        small(146, 950, "寄稿の転載（GV Wire、12月3日）から。読み上げは番組の声で、本人の声ではありません", { cue: "c28c" }),
      ],
    },
  },

  // ================================================================ d 4つの財団
  // d1 four kitchens, each cooking something different
  {
    lines: ["d01", "d02", "d03", "d04", "d07"],
    scene: {
      chapter: "d",
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "3人は、この株をどこへ運ぶのか", size: 54, cue: "d01" },
        ...FOUNDATIONS.flatMap((f, i): Item[] => [
          { kind: "box", x: 150 + i * 420, y: 330, w: 380, h: 260, text: f.name, size: 30, color: "green", cue: "d02", word: "4つ", delay: 10 + i * 8 },
          { kind: "text", x: 150 + i * 420 + 190, y: 630, text: f.who, size: 34, align: "center", color: "soft", cue: "d02", delay: 20 + i * 8 },
        ]),
        { kind: "text", x: 150, y: 760, text: "それぞれ、力を入れる分野が違う", size: 50, color: BRASS_PAPER, cue: "d03", word: "分野" },
        { kind: "text", x: 150, y: 870, text: "財団へ渡す期限", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "d04" },
        { kind: "text", x: 470, y: 850, text: "2034年の年末", size: 60, color: "shu", cue: "d04", word: "2034年" },
        small(152, 960, "出典：バフェットの発表（2026年7月14日）", { cue: "d04", light: true, size: 20 }),
      ],
    },
  },


  // d3 the first: named after his first wife, chaired by Susie, the biggest
  {
    lines: ["d08", "d09", "d10"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 160, "1つ目", { cue: "d08", light: true }),
        { kind: "text", x: 164, y: 210, text: "スーザン・トンプソン・バフェット財団", size: 70, color: "green", cue: "d08" },
        { kind: "text", x: 170, y: 360, text: "2004年に亡くなった、最初の妻の名前がついた財団", size: 46, cue: "d09" },
        { kind: "text", x: 170, y: 450, text: "率いるのは、長女のスージーさん", size: 46, cue: "d10", word: "スージー" },
        kicker(170, 580, "2025年に使った額", { cue: "d10", word: "いちばん", light: true }),
        { kind: "text", x: 164, y: 630, text: "約2,500億円", size: 150, color: "green", cue: "d10", word: "いちばん" },
        { kind: "text", x: 1250, y: 700, text: "4つの中でいちばん大きい", size: 40, color: "soft", cue: "d10", word: "大きな" },
        small(172, 880, "出典：財団の税務申告（2025年度）から番組が計算", { cue: "d10", light: true }),
      ],
    },
  },

  // d4 scholarships: students
  {
    lines: ["d11", "d12"],
    scene: {
      bg: "photo",
      photo: "bf3_unl_campus.jpg",
      motion: "right",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.62 },
        kicker(146, 480, "柱の1つ", { cue: "d11" }),
        { kind: "text", x: 140, y: 525, text: "ネブラスカの大学生への奨学金", size: 56, scrim: true, cue: "d11" },
        { kind: "count", x: 140, y: 610, from: 3000, to: 3000, size: 150, suffix: "人超", cue: "d12", word: "3,000人", dur: 30 },
        { kind: "text", x: 146, y: 810, text: "この奨学金で、州内の公立大学に通っている", size: 46, scrim: true, cue: "d12", word: "州内" },
        taken("ネブラスカ大学リンカーン校（2023年）", { cue: "d11" }),
        { kind: "source", text: "バフェット奨学金のサイト", cue: "d12" },
      ],
    },
  },

  // d5 the other pillar: pregnancy, childbirth, family planning (map, then a clinic)
  {
    lines: ["d13", "d14", "d14b", "d14c", "d15"],
    scene: {
      bg: "map",
      map: { center: [-40, 22], scale: 330, proj: "natural" },
      items: [
        { kind: "text", x: 120, y: 64, text: "もう1つの柱　妊娠・出産・家族計画の医療", size: 50, fixed: true, cue: "d13" },
        { kind: "region", ids: [566], color: "green", cue: "d14", word: "ナイジェリア" },
        { kind: "pin", at: ABUJA, label: "ナイジェリアの保健省", sub: "約130億円（2025年）", side: "right", cue: "d14", word: "ナイジェリア" },
        { kind: "card", photo: P.nigeria, x: 130, y: 560, w: 500, h: 330, rotate: -2, caption: "ナイジェリアの保健省（2026年）", fixed: true, cue: "d14", delay: 30 },
        { kind: "region", ids: [854, 231, 646, 694, 768], color: "green", opacity: 0.6, cue: "d14b", word: "アフリカ" },
        { kind: "text", x: 1010, y: 800, text: "アフリカの国の保健省へ、直接", size: 40, fixed: true, cue: "d14b", word: "直接" },
        { kind: "text", x: 1010, y: 860, text: "政府あて上位6件　約440億円", size: 48, color: "green", fixed: true, cue: "d14c", word: "約440億円" },
        { kind: "text", x: 1012, y: 930, text: "2025年。業界紙 Chronicle of Philanthropy（2026年12月8日）", size: 20, font: "sans", weight: 500, color: "soft", fixed: true, cue: "d14b" },
        { kind: "region", ids: [840], color: "green", opacity: 0.5, cue: "d15" },
        { kind: "pin", at: NEW_YORK, label: "アメリカの家族計画連盟", sub: "本部ニューヨーク　合わせて約120億円", side: "left", cue: "d15", word: "家族計画連盟" },
        { kind: "source", text: "財団の税務申告（2025年度）から番組が計算。地図：Natural Earth", cue: "d13" },
      ],
    },
  },

  // d6 the second: Sherwood — young children's education in Omaha
  {
    lines: ["d16", "d17", "d18"],
    scene: {
      bg: "photo",
      photo: P.omaha,
      motion: "in",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.88, size: 0.75 },
        kicker(146, 180, "2つ目", { cue: "d16" }),
        { kind: "text", x: 140, y: 230, text: "シャーウッド財団", size: 84, color: GIVE_DARK, scrim: true, cue: "d16", word: "シャーウッド" },
        { kind: "text", x: 146, y: 370, text: "こちらも、スージーさんが率いる財団", size: 44, scrim: true, cue: "d16", word: "率いる" },
        { kind: "text", x: 146, y: 470, text: "地元ネブラスカの、幼い子どもの教育", size: 50, scrim: true, cue: "d17", word: "幼い" },
        kicker(146, 610, "オマハの幼児教育の基金へ（2025年）", { cue: "d18" }),
        { kind: "text", x: 140, y: 660, text: "約48億円", size: 130, color: GIVE_DARK, scrim: true, cue: "d18", word: "約48億円" },
        taken("オマハの中心部（2026年11月）", { cue: "d16" }),
        { kind: "source", text: "財団の税務申告（2025年度）", cue: "d18" },
      ],
    },
  },

  // d7 the third: Howard — food and conflict; Rwanda's fields
  {
    lines: ["d19", "d19b", "d20", "d21"],
    scene: {
      bg: "photo",
      photo: P.rwanda,
      motion: "left",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.75 },
        kicker(146, 170, "3つ目", { cue: "d19" }),
        { kind: "text", x: 140, y: 215, text: "ハワード・G・バフェット財団", size: 64, color: GIVE_DARK, scrim: true, cue: "d19", word: "ハワード" },
        { kind: "text", x: 146, y: 320, text: "長男のハワードさんが率いる、食べ物と紛争の財団", size: 42, scrim: true, cue: "d19b", word: "食べ物" },
        { kind: "text", x: 146, y: 400, text: "アフリカのルワンダ　太陽光を使う灌漑を、政府と", size: 44, scrim: true, cue: "d20", word: "ルワンダ" },
        { kind: "count", x: 140, y: 500, from: 2000, to: 2000, size: 140, suffix: "人超", cue: "d21", word: "2,000", dur: 26 },
        { kind: "text", x: 146, y: 690, text: "小さな農家の畑に、水が届いた", size: 50, color: GIVE_DARK, scrim: true, cue: "d21", word: "水" },
        taken("ルワンダの段々畑（2016年。事業の現場ではない）", { cue: "d20" }),
        { kind: "source", text: "ルワンダ農業省（2020年3月）", cue: "d20" },
      ],
    },
  },

  // d8 Ukraine: the biggest — Howard with President Zelensky, then the harvest
  {
    lines: ["d22", "d23", "d23b"],
    scene: {
      bg: "photo",
      photo: "bf3_howard_zelensky.jpg",
      motion: "in",
      focus: "45% 40%",
      dim: 0.2,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.55 },
        { kind: "text", x: 140, y: 620, text: "いちばん大きいのは、ウクライナ", size: 64, scrim: true, cue: "d22" },
        kicker(146, 748, "フォーブス・ウクライナの推定（2026年9月まで）", { cue: "d23" }),
        { kind: "text", x: 140, y: 790, text: "2,000億円超", size: 120, color: GIVE_DARK, scrim: true, cue: "d23", word: "2,000億円" },
        { kind: "card", photo: P.trucks, x: 1300, y: 150, w: 500, h: 330, rotate: 2, caption: "オデーサに贈った消防車（2023年）", cue: "d23", delay: 20 },
        kicker(1206, 640, "ゼレンスキー大統領の投稿（2026年12月2日）", { cue: "d23b" }),
        { kind: "text", x: 1200, y: 690, text: "ハワードさんに、\n心から感謝している", size: 50, scrim: true, cue: "d23b", word: "感謝" },
        small(1206, 850, "Interfax-Ukraine、WOWT（12月2日）から。番組の訳", { cue: "d23b" }),
        taken("キーウで、ゼレンスキー大統領と（2023年）", { cue: "d22" }),
      ],
    },
  },

  // d9 the fourth: NoVo — Kingston's farms and a mill
  {
    lines: ["d24", "d24b", "d25", "d26"],
    scene: {
      bg: "photo",
      photo: "bf3_kingston_rondout.jpg",
      motion: "left",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.68 },
        kicker(146, 150, "4つ目", { cue: "d24" }),
        { kind: "text", x: 140, y: 200, text: "ノボ財団", size: 84, color: GIVE_DARK, scrim: true, cue: "d24" },
        { kind: "text", x: 146, y: 330, text: "次男のピーターさんが、妻のジェニファーさんと率いる財団", size: 40, scrim: true, cue: "d24b", word: "ピーター" },
        { kind: "lower", label: "いま力を入れているのは", text: "ニューヨーク州キングストンの周り", rule: 620, x: 140, y: 430, cue: "d25", word: "キングストン" },
        { kind: "text", x: 140, y: 640, text: "農家を育てる農場", size: 52, scrim: true, cue: "d26", word: "農場" },
        { kind: "text", x: 140, y: 730, text: "地元の小麦をひく製粉所", size: 52, scrim: true, cue: "d26", word: "製粉所" },
        taken("キングストンのロンダウト地区（2021年）", { cue: "d25" }),
      ],
    },
  },

  // d7 how the 25 trillion is split: not announced; the will not public (the courthouse where it would be filed)
  {
    lines: ["d26b", "d05", "d06", "d06b"],
    scene: {
      bg: "photo",
      photo: P.courthouse,
      motion: "up",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.88, size: 0.78 },
        kicker(146, 170, "25兆円は", { cue: "d26b" }),
        { kind: "text", x: 140, y: 220, text: "4つに、どう分かれるのか", size: 84, scrim: true, cue: "d26b" },
        { kind: "text", x: 146, y: 420, text: "分け方は、まだはっきりしない", size: 46, scrim: true, cue: "d05", word: "はっきり" },
        { kind: "text", x: 146, y: 520, text: "遺言：12月11日の時点で、公開の報道なし", size: 46, scrim: true, cue: "d06", word: "遺言" },
        { kind: "text", x: 146, y: 610, text: "バークシャーからも、手続きの発表はまだ", size: 46, scrim: true, cue: "d06b", word: "発表" },
        taken("オマハのダグラス郡裁判所（2018年）", { cue: "d26b" }),
        { kind: "source", text: "バークシャー・ハサウェイのニュース一覧、SEC EDGAR（12月11日に確認）", cue: "d06" },
      ],
    },
  },

  // d8 the one clue: this year's two gifts, and what the same share of the estate would be (our arithmetic)
  {
    lines: ["d26c", "d26d", "d26e", "d26f", "d26g", "d26h", "d26i"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 80, text: "手がかりは、ことし発表された2回の寄付", size: 54, cue: "d26c" },
        kicker(170, 190, "スーザン・トンプソン・バフェット財団の取り分", { cue: "d26d", light: true }),
        ...([
          { label: "7月", n: 15, value: "75%", cue: "d26d" },
          { label: "11月", n: 8, value: "40%", cue: "d26e" },
          { label: "合わせて", n: 12, value: "約6割", cue: "d26f" },
        ] as const).flatMap((r, i): Item[] => [
          { kind: "text", x: 170, y: 244 + i * 96, text: r.label, size: 40, cue: r.cue },
          { kind: "grid", x: 400, y: 240 + i * 96, cols: 20, rows: 1, cell: 46, gap: 6, color: "grey", cue: r.cue, steps: [{ from: 0, n: r.n, color: "green", cue: r.cue, stagger: 1 }] },
          { kind: "text", x: 1470, y: 232 + i * 96, text: r.value, size: 60, color: "green", cue: r.cue, delay: 12 },
        ]),
        { kind: "rule", from: [170, 560], to: [1750, 560], color: BRASS_PAPER, width: 2, cue: "d26g" },
        kicker(170, 600, "もし遺産も同じ割合なら、この財団だけで", { cue: "d26g", light: true }),
        { kind: "text", x: 164, y: 640, text: "約15兆円", size: 120, color: "green", cue: "d26g", word: "約15兆円" },
        { kind: "text", x: 800, y: 690, text: "いま1年に使う額の、約60倍", size: 54, color: "navy", cue: "d26h", word: "約60倍" },
        small(806, 770, "11月の割合なら約10兆円、7月の割合なら約19兆円", { cue: "d26g", light: true }),
        { kind: "text", x: 170, y: 850, text: "番組の計算。実際の分け方は、まだ分からない", size: 44, color: "shu", cue: "d26i" },
        small(172, 950, "出典：バークシャー・ハサウェイの発表（2026年7月14日、11月16日）の株数から番組が計算。株は12月1日の時価、1ドル159.62円", { cue: "d26d", light: true, size: 20 }),
      ],
    },
  },

  // d10 the four, side by side: a year of spending, more than 400 billion yen
  {
    lines: ["d27", "d28"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 120, "それぞれ最新の1年に使った額", { cue: "d27", light: true }),
        ...FOUNDATIONS.flatMap((f, i): Item[] => {
          const at: When = { cue: "d27", delay: i * 6 };
          return [
            { kind: "text", x: 170, y: 214 + i * 140, text: f.name.replace("\n", ""), size: 34, font: "sans", weight: 700, color: "ink", ...at },
            { kind: "bar", x: 170, y: 262 + i * 140, w: 56, h: Math.max(60, (f.spend / 2500) * 1200), dir: "right", color: "green", value: f.label, ...at },
          ];
        }),
        { kind: "rule", from: [170, 800], to: [1750, 800], color: BRASS_PAPER, width: 2, cue: "d27", word: "4,000億円" },
        { kind: "text", x: 170, y: 830, text: "合わせて", size: 50, cue: "d27", word: "4,000億円" },
        { kind: "text", x: 400, y: 800, text: "4,000億円超", size: 110, color: "green", cue: "d27", word: "4,000億円" },
        { kind: "text", x: 1180, y: 830, text: "でも、25兆円と比べると？", size: 50, color: "navy", cue: "d28" },
        small(172, 960, "3財団は2025年度、ノボ財団は2024年度。各財団の税務申告から番組が計算", { cue: "d27", light: true, size: 20 }),
      ],
    },
  },

  // ================================================================ e 速さ
  // e1 the quiz
  {
    lines: ["e01", "e02"],
    scene: {
      chapter: "e",
      bg: "dark",
      items: [
        kicker(146, 190, "使い切る速さ", { cue: "e01" }),
        { kind: "text", x: 140, y: 240, text: "日割りで比べる", size: 84, cue: "e01" },
        { kind: "text", x: 140, y: 440, text: "25兆円を、10年で使い切るなら", size: 64, color: FAINT, cue: "e02" },
        { kind: "text", x: 140, y: 560, text: "1日あたり、いくら？", size: 120, color: "brass", type: true, cue: "e02", word: "1日あたり" },
      ],
    },
  },

  // e2 the answer: every day 69 billion yen, against 12 billion now
  {
    lines: ["e03", "e04", "e05"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 120, "番組の計算", { cue: "e03", light: true }),
        { kind: "text", x: 164, y: 170, text: "約69億円", size: 170, color: "navy", cue: "e03", word: "約69億円" },
        { kind: "text", x: 900, y: 290, text: "毎日", size: 80, color: "shu", cue: "e03", word: "毎日" },
        { kind: "bar", x: 520, y: 500, w: 80, h: 1000, dir: "right", color: "navy", label: "10年で使い切る", value: "1日 約69億円", cue: "e03", word: "毎日" },
        { kind: "bar", x: 520, y: 640, w: 80, h: 174, dir: "right", color: "green", label: "いまの4つの財団", value: "1日 約12億円", cue: "e04", word: "約12億円" },
        { kind: "text", x: 170, y: 780, text: "いまの約6倍のペースが要る", size: 64, color: "shu", cue: "e05", word: "6倍" },
        small(172, 900, "25兆円÷10年÷365日。いまの額は、4財団の最新の1年分÷365日", { cue: "e03", light: true }),
      ],
    },
  },

  // e3 the size: about 60 years' worth, in 8 years
  {
    lines: ["e06", "e07"],
    scene: {
      bg: "paper",
      items: [
        {
          kind: "grid",
          x: 160,
          y: 200,
          cols: 15,
          rows: 4,
          cell: 64,
          gap: 12,
          color: "navy",
          cue: "e06",
          slots: false,
          steps: [{ list: [0], color: "green", cue: "e06", delay: 20 }],
        },
        { kind: "text", x: 1330, y: 200, text: "1マス＝いまの1年分", size: 32, font: "sans", color: "soft", cue: "e06" },
        { kind: "text", x: 160, y: 560, text: "約60年分", size: 140, color: "navy", cue: "e06", word: "60年分" },
        { kind: "text", x: 900, y: 620, text: "それを、8年ほどで受け取る", size: 60, color: "shu", cue: "e07", word: "8年" },
        small(162, 880, "運用益は入れていない、量の比べ。番組の計算", { cue: "e06", light: true }),
      ],
    },
  },

  // e3b why not slowly? two reasons (footage of him, muted; no quote card yet)
  {
    lines: ["e07b", "e07c", "e07d", "e07e"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 140, y: 150, text: "ゆっくり使っては、いけないのか", size: 72, scrim: true, cue: "e07b" },
        { kind: "text", x: 144, y: 300, text: "バフェットさんは、それを望んでいなかった", size: 48, color: FAINT, scrim: true, cue: "e07c" },
        kicker(150, 440, "理由 1", { cue: "e07d" }),
        { kind: "text", x: 144, y: 480, text: "ため込まず、いま必要なことに使ってほしい", size: 56, scrim: true, cue: "e07d" },
        kicker(150, 640, "理由 2", { cue: "e07e" }),
        { kind: "text", x: 144, y: 680, text: "配る3人の年齢", size: 56, scrim: true, cue: "e07e" },
      ],
    },
  },

  // e3c the 2024 letter: he trusts these three; the next generation is another matter (quote card: no footage)
  {
    lines: ["e07f", "e07g", "e07h"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 140,
          y: 150,
          w: 1560,
          kicker: "バフェットの手紙　2024年11月25日",
          text: LETTER_2024_TRUST,
          size: 44,
          color: "brass",
          mark: "Future generations are another matter.",
          markDelay: 90,
          cue: "e07f",
        },
        ...translation(152, 470, "3人のことはよく知っていて、完全に信頼している。\nその先の世代は、話が別だ。", "e07f", { word: "3人", size: 40 }),
        kicker(150, 690, "その3人は、いま", { cue: "e07h" }),
        { kind: "text", x: 140, y: 730, text: "68歳〜73歳", size: 120, color: "#9DB6E0", cue: "e07h" },
        { kind: "text", x: 860, y: 790, text: "スージーさん73歳　ハワードさん12月16日で72歳　ピーターさん68歳", size: 28, font: "sans", color: FAINT, cue: "e07h", delay: 10 },
        reader({ cue: "e07f" }),
      ],
    },
  },

  // e3d the same letter: it may take longer than they live; successors named, but he hopes the three finish it
  {
    lines: ["e07i", "e07j", "e07k"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 140,
          y: 120,
          w: 1560,
          kicker: "バフェットの手紙　2024年11月25日",
          text: LETTER_2024_LONGER,
          size: 38,
          color: "brass",
          cue: "e07i",
        },
        ...translation(152, 356, "私が集めた巨額の富を配り終えるには、子どもたちの寿命より長くかかるかもしれない。", "e07i", { word: "配り終える", size: 36 }),
        {
          kind: "clip",
          x: 140,
          y: 500,
          w: 1560,
          kicker: "同じ手紙",
          text: LETTER_2024_HOPE,
          size: 38,
          color: "brass",
          cue: "e07j",
        },
        ...translation(152, 730, "後継の受託者の候補を3人指名した。……\nスージー、ハウイー、ピーターが、自分たちで私の資産をすべて配り終えてほしい。", "e07j", { size: 34 }),
        { kind: "text", x: 140, y: 900, text: "60年かかるペースのままだと、3人の手では配り終えられない", size: 46, color: GIVE_DARK, cue: "e07k" },
        reader({ cue: "e07i" }),
      ],
    },
  },

  // e3e nor is going fast easy: staff of 102 against more than 2,200
  {
    lines: ["e07l", "e07m", "e07n"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "かといって、急いで配るのも簡単ではない", size: 54, cue: "e07l" },
        kicker(170, 250, "職員の数", { cue: "e07m", light: true }),
        { kind: "bar", x: 620, y: 300, w: 70, h: 46, dir: "right", color: "green", label: "4つの中でいちばん大きい財団", value: "102人", cue: "e07m" },
        { kind: "bar", x: 620, y: 420, w: 70, h: 990, dir: "right", color: "grey", label: "ゲイツ財団", value: "2,200人超", cue: "e07m", word: "2,200人" },
        { kind: "text", x: 150, y: 590, text: "少ない人数で、配る先を選んで、10年で使い切るなら毎日69億円", size: 52, color: "navy", cue: "e07n" },
        { kind: "text", x: 150, y: 720, text: "ペースが問題になるのは、このため", size: 72, color: "shu", cue: "e07n", word: "ペース" },
        small(172, 900, "出典：Chronicle of Philanthropy（2026年7月15日）。69億円は番組の計算", { cue: "e07m", light: true }),
      ],
    },
  },

  // e4 2034 is the deadline to hand over; what he wrote in 2010
  {
    lines: ["e08", "e09", "e10", "e11"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "いつまでに、使い切らないといけないのか", size: 52, cue: "e08" },
        {
          kind: "timeline",
          x: 220,
          y: 380,
          w: 1460,
          from: 2026,
          to: 2046,
          ticks: [2026, 2034],
          minor: 1,
          color: "soft",
          events: [{ at: 2034.99, label: "財団へ「渡す」期限", sub: "2034年の年末", color: "shu", cue: "e09", word: "渡す" }],
          spans: [
            { from: 2026.9, to: 2034.99, color: "green", label: "財団へ渡す", cue: "e09", word: "渡す" },
            { from: 2034.99, to: 2046, color: "grey", hatch: true, label: "使い切る期限は？", cue: "e10" },
          ],
          cue: "e08",
        },
        {
          kind: "clip",
          x: 150,
          y: 600,
          w: 1640,
          kicker: "ギビング・プレッジへのバフェットの手紙　2010年",
          text: "… will be expended for philanthropic purposes by 10 years after my estate is settled.",
          size: 36,
          color: "brass",
          mark: "by 10 years",
          markDelay: 40,
          cue: "e11",
        },
        ...translation(162, 830, "遺産の整理から10年以内に、慈善に使われる", "e11", { word: "10年以内", size: 36, light: true }),
        reader({ cue: "e11", light: true }),
      ],
    },
  },

  // e5 Howard says "10 years" too (quote card: no photo of him)
  {
    lines: ["e12", "e13", "e14", "e15"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 120,
          y: 160,
          w: 1500,
          kicker: "ハワードさん　CNBC のインタビュー（2026年1月放送）",
          text: "\"The biggest challenge will be balancing the fact that he wants to see this money spent in 10 years, more or less.\"",
          size: 42,
          color: "brass",
          mark: "spent in 10 years, more or less",
          markDelay: 60,
          cue: "e12",
        },
        ...translation(132, 520, "いちばん難しいのは、父の望みとの兼ね合いだ。\nこのお金を、10年くらいで使ってほしい、という望みだ", "e13", { size: 40 }),
        { kind: "box", x: 130, y: 740, w: 360, h: 110, text: "父　2010年", size: 40, outline: true, color: "brass", cue: "e15" },
        { kind: "box", x: 540, y: 740, w: 360, h: 110, text: "息子　2026年", size: 40, outline: true, color: "brass", cue: "e15", delay: 8 },
        { kind: "text", x: 960, y: 750, text: "＝「10年」", size: 70, color: GIVE_DARK, cue: "e15", word: "10年" },
        small(134, 900, "Al Jazeera（2026年12月2日）の引用から", { cue: "e12" }),
        reader({ cue: "e12" }),
      ],
    },
  },

  // e5b which foundations have set a closing date: only Howard's (2045)
  {
    lines: ["e15b", "e15c", "e15d", "e15e", "e15f"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "閉じる時期を公表している財団は、4つのうち1つ", size: 52, cue: "e15b" },
        { kind: "box", x: 150, y: 230, w: 640, h: 130, text: "ハワード・G・バフェット財団", size: 38, color: "green", cue: "e15c" },
        { kind: "text", x: 840, y: 250, text: "2045年の年末までに、使い切って閉じる", size: 46, color: "green", cue: "e15c", word: "2045年" },
        small(842, 320, "財団の年次報告（2026年6月、亡くなる前に出たもの）", { cue: "e15d", light: true }),
        { kind: "box", x: 150, y: 420, w: 640, h: 130, text: "シャーウッド財団", size: 38, outline: true, color: "green", cue: "e15e" },
        { kind: "text", x: 840, y: 440, text: "父が亡くなったあとに決める", size: 46, cue: "e15e", word: "父が" },
        small(842, 510, "スージーさん（2024年）", { cue: "e15e", word: "父が", light: true }),
        { kind: "box", x: 150, y: 610, w: 640, h: 130, text: "スーザン・トンプソン・\nバフェット財団", size: 34, outline: true, color: "green", cue: "e15f" },
        { kind: "box", x: 150, y: 770, w: 640, h: 130, text: "ノボ財団", size: 38, outline: true, color: "green", cue: "e15f" },
        { kind: "text", x: 840, y: 720, text: "公表なし", size: 46, color: "soft", cue: "e15f", word: "公表" },
        small(152, 950, "出典：ハワード・G・バフェット財団の年次報告（2025年）、Flatwater Free Press（2024年12月2日）、Chronicle of Philanthropy（2024年12月6日）。12月9日に確認", { cue: "e15b", light: true, size: 20 }),
      ],
    },
  },

  // e6 the law: 5% a year, or a 30% tax — a kitchen that must cook a minimum
  {
    lines: ["e16", "e17", "e18", "e19"],
    scene: {
      bg: "split",
      side: "right",
      width: 760,
      ground: "paper",
      photo: P.form990,
      motion: "up",
      items: [
        kicker(150, 140, "法律の決まり　アメリカの民間の財団", { cue: "e16", light: true }),
        { kind: "text", x: 144, y: 200, text: "毎年、運用している資産の", size: 50, cue: "e17" },
        { kind: "text", x: 144, y: 270, text: "5%以上を使う", size: 110, color: "green", cue: "e17", word: "5%" },
        { kind: "text", x: 150, y: 440, text: "守らないと、配らなかった分に30%の税金", size: 42, color: "shu", cue: "e18", word: "30%" },
        { kind: "card", photo: P.kitchen, x: 150, y: 540, w: 620, h: 330, rotate: -0.5, caption: "台所で言えば：最低限は料理しないと、罰金", cue: "e19", word: "台所" },
        small(152, 920, "出典：アメリカ国税庁の説明書（990-PF）。右は財団が毎年出す申告書の様式", { cue: "e17", light: true, size: 20 }),
      ],
    },
  },

  // e7 a worry, and the fair brake; then: first, thaw the shares
  {
    lines: ["e20", "e21", "e21b", "e21c", "e21d", "e21e"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "それでも、心配する声はある", size: 54, cue: "e20" },
        { kind: "text", x: 150, y: 190, text: "レイ・マドフさん", size: 50, cue: "e21", word: "レイ" },
        small(152, 260, "ボストン・カレッジ「慈善と公共の利益フォーラム」共同創設者・ディレクター", { cue: "e21", word: "レイ", light: true }),
        {
          kind: "clip",
          x: 140,
          y: 330,
          w: 1500,
          kicker: "Chronicle of Philanthropy　2026年7月15日",
          text: "I'm concerned about how much of this money will actually get spent",
          size: 40,
          color: "brass",
          cue: "e21b",
        },
        ...translation(152, 520, "このお金のうち、実際にどれだけが使われるのか、心配している", "e21b", { word: "心配", size: 36, light: true }),
        { kind: "text", x: 150, y: 650, text: "財団に入ったお金が、そこで止まってしまわないか", size: 50, color: "shu", cue: "e21c" },
        { kind: "text", x: 150, y: 760, text: "5%は、あくまで最低ライン", size: 50, color: "navy", cue: "e21d" },
        { kind: "text", x: 150, y: 850, text: "運用で5%より多く増えれば、元のお金は減らない　→　使い切らないまま続けられる", size: 36, color: "soft", cue: "e21e" },
        reader({ cue: "e21b", light: true, until: "e21c" } as When & { light?: boolean; until?: string }),
      ],
    },
  },

  // e7b the fair brake: already five times the floor — at today's size; then: first, thaw the shares
  {
    lines: ["e22", "e22b", "e23"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "ただ、公平に言うと", size: 54, cue: "e22" },
        { kind: "bar", x: 470, y: 260, w: 64, h: 220, dir: "right", color: "grey", label: "最低ライン", cue: "e22" },
        { kind: "bar", x: 470, y: 350, w: 64, h: 1120, dir: "right", color: "green", label: "4つの財団", value: "5倍以上", cue: "e22", word: "5倍以上" },
        { kind: "text", x: 150, y: 500, text: "とはいえ、それは、いまの大きさでの話", size: 56, color: "shu", cue: "e22b" },
        { kind: "text", x: 154, y: 600, text: "約60年分が入ってきたあとも続けられるかは、まだ分からない", size: 42, color: "soft", cue: "e22b", word: "60年分" },
        { kind: "text", x: 150, y: 790, text: "でも台所で言えば：使う前に、まず凍った株を解かす", size: 46, color: "navy", cue: "e23", word: "凍った" },
      ],
    },
  },

  // ================================================================ f 売られる株
  // f1 the foundations sell, then give the cash
  {
    lines: ["f01", "f02"],
    scene: {
      chapter: "f",
      bg: "photo",
      photo: "bf_nyse_facade.jpg",
      motion: "up",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.85 },
        { kind: "box", x: 140, y: 260, w: 260, h: 120, text: "株", size: 48, color: "navy", cue: "f01" },
        { kind: "arrow", from: [410, 320], to: [560, 320], color: "cream", label: "売る", cue: "f01", word: "売って" },
        { kind: "box", x: 570, y: 260, w: 260, h: 120, text: "お金", size: 48, color: "green", cue: "f01", word: "お金" },
        { kind: "arrow", from: [840, 320], to: [990, 320], color: "cream", label: "配る", cue: "f01", word: "配ります" },
        { kind: "text", x: 140, y: 500, text: "最近は、数日から数週間で売った例がある", size: 50, scrim: true, cue: "f02", word: "数日" },
        taken("ニューヨーク証券取引所", { cue: "f01" }),
      ],
    },
  },

  // f2 the callback: 19 years, and 2 days
  {
    lines: ["f03", "f04", "f05", "f06"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 150, "最初に言ったこと", { cue: "f03" }),
        { kind: "text", x: 140, y: 200, text: "19年間", size: 150, color: "#9DB6E0", cue: "f03", word: "19年間" },
        { kind: "text", x: 146, y: 380, text: "1株も売り買いしていない", size: 46, color: FAINT, cue: "f03", word: "1株" },
        kicker(1000, 150, "ハワード・G・バフェット財団", { cue: "f04" }),
        { kind: "text", x: 994, y: 200, text: "2日", size: 150, color: GIVE_DARK, cue: "f04", word: "2日後" },
        { kind: "text", x: 1000, y: 380, text: "受け取って2日後に売った", size: 46, color: FAINT, cue: "f04", word: "売って" },
        { kind: "text", x: 1000, y: 450, text: "去年11月10日に受け取った40万株", size: 40, color: FAINT, cue: "f05", word: "40万株" },
        { kind: "rule", from: [146, 600], to: [1750, 600], color: "brass", width: 2, cue: "f06" },
        { kind: "text", x: 140, y: 640, text: "財団が売ったところで、", size: 60, cue: "f06", word: "財団" },
        { kind: "text", x: 140, y: 740, text: "株は、やっとお金に変わる", size: 84, color: "brass", cue: "f06", word: "お金" },
        small(146, 900, "出典：バフェットの発表（2025年6月27日、11月10日）、財団の税務申告（2025年度）の売却明細", { cue: "f04" }),
      ],
    },
  },

  // f2b what about the market: a few percent of a normal day's trading, if sold evenly to 2034
  {
    lines: ["f06b", "f06c", "f06d"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 140, y: 140, text: "これだけの株が売られると、市場は？", size: 64, cue: "f06b" },
        kicker(146, 330, "番組の計算　2034年まで、毎日同じ量ずつ売ったとすると", { cue: "f06c" }),
        { kind: "text", x: 140, y: 380, text: "ふだんの1日の売買の", size: 52, color: FAINT, cue: "f06c", word: "ふだん" },
        { kind: "text", x: 140, y: 460, text: "数%", size: 170, color: "#9DB6E0", cue: "f06c", word: "数%" },
        { kind: "text", x: 140, y: 720, text: "ただ、いつ売るかは財団が決める", size: 52, cue: "f06d" },
        { kind: "text", x: 144, y: 810, text: "ある時期に、まとまって売られることもありえる", size: 42, color: FAINT, cue: "f06d", word: "まとまって" },
        small(146, 905, "遺産の株（B株に直して約2億7,300万株）÷2034年末までの営業日（約2,036日）＝ 1日約13万株", { cue: "f06c" }),
        small(146, 945, "ふだんの1日の売買：約280万〜490万株（2026年12月1〜10日）、亡くなる前3か月の平均は約460万株（出典：The Motley Fool）", { cue: "f06c" }),
      ],
    },
  },

  // f3 the voting block: about 30%, and about 6% if the estate's A shares are converted to B as past gifts were
  {
    lines: ["f07", "f08", "f08b", "f08c", "f08d", "f08e", "f08f", "f09", "f09b", "f10"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 70, text: "株を手放すと、もう1つ変わること", size: 52, cue: "f07" },
        kicker(170, 180, "バークシャーの議決権", { cue: "f08", word: "議決権", light: true }),
        { kind: "text", x: 520, y: 168, text: "＝会社の大事なことを決める、株主の投票の権利", size: 30, color: "soft", cue: "f08b", word: "投票" },
        {
          kind: "grid",
          x: 170,
          y: 236,
          cols: 20,
          rows: 5,
          cell: 40,
          gap: 6,
          color: "grey",
          cue: "f08",
          steps: [
            { from: 0, n: 30, color: "navy", cue: "f08", word: "約3割", stagger: 1 },
            { list: Array.from({ length: 24 }, (_, i) => 29 - i), out: [0, 50], cue: "f09", word: "約6%", stagger: 1 },
          ],
        },
        kicker(1150, 236, "バフェットさんの株", { cue: "f08", word: "約3割", light: true }),
        { kind: "text", x: 1144, y: 270, text: "約3割", size: 84, color: "navy", cue: "f08", word: "約3割" },
        { kind: "text", x: 1440, y: 270, text: "→ 約6%", size: 84, color: "shu", cue: "f09", word: "約6%" },
        { kind: "text", x: 1150, y: 410, text: "B株に換えると、議決権は85%減る", size: 36, cue: "f08e", word: "85%" },
        { kind: "text", x: 170, y: 500, text: "持っていたのは、ほぼすべて、議決権の大きい「A株」", size: 40, color: "navy", cue: "f08c", until: "f08d" },
        { kind: "text", x: 170, y: 500, text: "財団への寄付は、議決権の小さい「B株」に換えて渡してきた", size: 40, color: "navy", cue: "f08d", word: "B株", until: "f08f" },
        { kind: "text", x: 170, y: 500, text: "2020年の手紙（当時の遺言）：遺産の株も、毎年少しずつ「B株」に換えて渡す", size: 40, color: "navy", cue: "f08f", word: "少しずつ" },
        { kind: "text", x: 170, y: 572, text: "売られる前に、もう小さくなるかもしれない", size: 44, color: "shu", cue: "f09b", word: "売られる前" },
        small(172, 636, "出典：バークシャーの資料（A株とB株の比べ）、バフェットの届け出（2026年11月17日）、株主への手紙（2020年2月）\n約6%は、遺産の株を全部換え、ほかの株主は動かない場合の番組の計算", { cue: "f08", word: "約3割", light: true, size: 20 }),
        {
          kind: "clip",
          x: 150,
          y: 710,
          w: 1640,
          kicker: "ハワードさん　CNBC のインタビュー（2026年1月放送）",
          text: "\"And then balancing that with how you lose control over Berkshire voting shares.\"",
          size: 34,
          color: "brass",
          cue: "f10",
        },
        ...translation(162, 890, "それと、バークシャーの議決権をどう手放していくか、との兼ね合いだ", "f10", { word: "兼ね合い", size: 34, light: true }),
        reader({ cue: "f10", light: true }),
      ],
    },
  },

  // f3b what is being balanced: spending fast means selling fast, and selling shrinks the family's voice
  {
    lines: ["f10b", "f10c", "f10d"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 100, text: "何と何の、兼ね合いなのか", size: 54, cue: "f10b" },
        { kind: "box", x: 170, y: 260, w: 640, h: 150, text: "早く使う", size: 56, color: "green", cue: "f10b" },
        { kind: "text", x: 180, y: 440, text: "＝ 早く売らないといけない", size: 40, color: "soft", cue: "f10b", word: "早く売" },
        { kind: "arrow", from: [840, 335], to: [1060, 335], color: "shu", cue: "f10c" },
        { kind: "box", x: 1090, y: 260, w: 640, h: 150, text: "会社への発言力", size: 56, color: "navy", cue: "f10c", word: "発言力" },
        { kind: "text", x: 1100, y: 440, text: "売れば売るほど、小さくなる", size: 40, color: "shu", cue: "f10c", word: "小さく" },
        { kind: "text", x: 150, y: 640, text: "使う速さ　と　会社への発言力", size: 76, color: "navy", cue: "f10d" },
        { kind: "text", x: 156, y: 770, text: "この2つの兼ね合い", size: 48, color: "soft", cue: "f10d", word: "2つ" },
      ],
    },
  },





  // ================================================================ h ゲイツ財団と、僕の見方
  // h1 the Gates Foundation: received, sold, gave — and its statement
  {
    lines: ["f11", "h01", "h01b", "h02", "h03"],
    scene: {
      chapter: "h",
      bg: "photo",
      photo: "bf3_gates_fdn_hq.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.9, size: 0.78 },
        kicker(146, 150, "さっきの財団も、受け取った株を売って、配ってきた", { cue: "f11", until: "h01" }),
        kicker(146, 150, "受け取った株を、どう使ってきたのか", { cue: "h01" }),
        { kind: "text", x: 140, y: 200, text: "ゲイツ財団", size: 100, color: GIVE_DARK, scrim: true, cue: "f11", word: "ゲイツ財団" },
        {
          kind: "clip",
          x: 130,
          y: 360,
          w: 1100,
          kicker: "ゲイツ財団の声明　2026年12月1日",
          text: "has lost a dear friend",
          size: 40,
          color: "brass",
          cue: "h01b",
          until: "h02",
        },
        ...translation(142, 520, "大切な友人を失った", "h01b", { size: 36, until: "h02" }),
        { kind: "text", x: 146, y: 380, text: "2006年から毎年、バークシャー株を受け取り", size: 46, scrim: true, cue: "h02" },
        { kind: "text", x: 146, y: 460, text: "売って、配る額を増やしてきた", size: 46, scrim: true, cue: "h02", word: "売って" },
        { kind: "text", x: 146, y: 600, text: "受け取った額を、次の年の支出に上乗せする約束", size: 44, color: GIVE_DARK, scrim: true, cue: "h03", word: "上乗せ" },
        small(148, 690, "2009年から。前年に受け取った額＋純資産の5%以上を毎年使う（2006年の手紙）", { cue: "h03" }),
        taken("シアトルのゲイツ財団本部（2022年）", { cue: "f11" }),
      ],
    },
  },

  // h2 the Gates Foundation closes in 2045; the family's pace would be nearly twice as fast
  {
    lines: ["h04", "h04b", "h05", "h06", "h06b", "h06c"],
    scene: {
      bg: "paper",
      items: [
        kicker(170, 110, "ゲイツ財団の発表（2025年5月）", { cue: "h04", light: true }),
        { kind: "text", x: 164, y: 160, text: "2045年に閉じる", size: 100, color: "shu", cue: "h04" },
        { kind: "text", x: 940, y: 205, text: "＝ ハワードさんの財団と同じ年", size: 44, color: "green", cue: "h04b", word: "同じ年" },
        { kind: "text", x: 170, y: 320, text: "これから20年で、約2,000億ドルを使う見込み", size: 46, cue: "h05", word: "2,000億ドル" },
        kicker(170, 420, "1年に使う額で比べると（番組の計算）", { cue: "h06", light: true }),
        { kind: "bar", x: 620, y: 470, w: 64, h: 484, dir: "right", color: "green", label: "ゲイツ財団（2025年）", value: "84.7億ドル", cue: "h06" },
        { kind: "bar", x: 620, y: 570, w: 64, h: 900, dir: "right", color: "navy", label: "25兆円を10年で", value: "157.5億ドル", cue: "h06", word: "2倍近い" },
        { kind: "bar", x: 620, y: 670, w: 64, h: 535, dir: "right", color: "navy", label: "うち約6割を、1つの財団が", value: "約94億ドル", cue: "h06b", word: "約94億ドル" },
        { kind: "text", x: 170, y: 790, text: "2倍近い速さ", size: 80, color: "navy", cue: "h06", word: "2倍近い" },
        { kind: "text", x: 760, y: 815, text: "もし約6割なら、1つの財団だけでゲイツ財団を上回る", size: 38, color: "shu", cue: "h06c", word: "上回" },
        small(172, 930, "出典：ゲイツ財団の発表（2025年5月8日）、年次報告（2025年）。1,575億ドル÷10年。約94億ドルは、ことしの寄付と同じ割合で分けた場合", { cue: "h04", light: true, size: 20 }),
      ],
    },
  },

  // h3 but the 2006 letter to the children's foundations (quote card)
  {
    lines: ["h07", "h07b"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 120,
          y: 220,
          w: 1500,
          kicker: "2006年　バフェットの、子どもの財団あての手紙",
          text: "HGB does not necessarily need to spend each annual inflow in the year in which it is received. … there is no need for you to build large reserves.",
          size: 40,
          color: "brass",
          cue: "h07",
        },
        ...translation(132, 560, "その年に使い切らなくてもいい。\nただ、大きな蓄えを作る必要もない。", "h07b", { size: 46 }),
        small(134, 800, "ハワードさんの財団あて。3つの財団あての手紙は同じ内容", { cue: "h07" }),
        reader({ cue: "h07b" }),
      ],
    },
  },

  // h3b Howard's own report: give away what you receive each year
  {
    lines: ["h07c", "h07d"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "clip",
          x: 120,
          y: 220,
          w: 1500,
          kicker: "ハワード・G・バフェット財団の年次報告（2025年）　ハワードさんの言葉",
          text: "He also challenged us to try to give away the equivalent of what we received each year.",
          size: 40,
          color: "brass",
          cue: "h07c",
        },
        ...translation(132, 500, "父は、毎年受け取った分と同じだけ配ることを目指せ、と私たちに求めた。", "h07d", { size: 42, word: "同じだけ" }),
        { kind: "text", x: 132, y: 120, text: "決まりではないが、目標はあった", size: 50, color: GIVE_DARK, cue: "h07c" },
        reader({ cue: "h07d" }),
      ],
    },
  },

  // h4 my view: it was all about the mechanism of spending
  {
    lines: ["h08", "h09", "h10", "h11"],
    scene: {
      bg: "paper",
      items: [
        kicker(150, 110, "ここから先は、僕の見方", { cue: "h08", light: true }),
        { kind: "text", x: 144, y: 160, text: "ここまでの話を、まとめると", size: 56, cue: "h08", until: "h09" },
        { kind: "text", x: 144, y: 160, text: "今日の話は全部、どう使い切るかの仕組み", size: 56, cue: "h09" },
        { kind: "box", x: 150, y: 340, w: 760, h: 150, text: "株のままの財産", sub: "凍った食材", size: 44, color: "navy", cue: "h10" },
        { kind: "box", x: 990, y: 340, w: 760, h: 150, text: "鍵が3本の、3人", sub: "全員一致", size: 44, outline: true, color: BRASS_PAPER, cue: "h10", word: "鍵" },
        { kind: "box", x: 150, y: 560, w: 760, h: 150, text: "分野の違う、4つの財団", sub: "4つの台所", size: 44, color: "green", cue: "h11" },
        { kind: "box", x: 990, y: 560, w: 760, h: 150, text: "早ければ2日で解かされる株", sub: "売って、お金に", size: 40, outline: true, color: "green", cue: "h11", word: "2日" },
      ],
    },
  },

  // h5 kept, then sold: the crowd at the meeting
  {
    lines: ["h12", "h13"],
    scene: {
      bg: "photo",
      photo: P.meeting,
      motion: "in",
      dim: 0.45,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.62 },
        { kind: "text", x: 140, y: 600, text: "売らずに持ち続けたから、25兆円になった（僕の見方）", size: 58, scrim: true, cue: "h12" },
        { kind: "text", x: 140, y: 720, text: "そして、売られて、初めて使われる", size: 80, color: GIVE_DARK, scrim: true, cue: "h13", word: "使われる" },
        taken("バークシャーの株主総会（2025年、オマハ）", { cue: "h12" }),
      ],
    },
  },

  // h6 what to watch: the foundations' annual returns
  {
    lines: ["h14", "h14b", "h15", "h16", "h17"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 150, y: 110, text: "これから見るところ", size: 60, cue: "h14" },
        { kind: "text", x: 150, y: 210, text: "財団の毎年の報告", size: 90, color: "green", cue: "h14", word: "報告" },
        { kind: "text", x: 156, y: 340, text: "何にいくら使ったかを、毎年、国に届け出て公開する決まり", size: 36, color: "soft", cue: "h14b" },
        { kind: "text", x: 156, y: 440, text: "使うペースが、本当に上がるか", size: 50, cue: "h15" },
        { kind: "text", x: 156, y: 530, text: "遺言の公開や、3人の選び方より、ここがいちばん大事（僕の見方）", size: 36, color: "soft", cue: "h16", word: "大事" },
        { kind: "bar", x: 520, y: 660, w: 70, h: 1100, dir: "right", color: "navy", label: "受け取る速さ", cue: "h17", word: "受け取る" },
        { kind: "bar", x: 520, y: 790, w: 70, h: 500, dir: "right", color: "green", label: "使う速さ", value: "追いつくか？", cue: "h17", word: "使う速さ" },
      ],
    },
  },

  // ================================================================ i 締め
  // i1 back to the first question
  {
    lines: ["i01", "i02", "i03", "i04", "i04b", "i05", "i06"],
    scene: {
      chapter: "i",
      bg: "paper",
      items: [
        kicker(170, 100, "最初の問い", { cue: "i01", light: true }),
        { kind: "text", x: 164, y: 150, text: "約25兆円は、どこへ行くのか", size: 64, cue: "i01" },
        { kind: "rule", from: [170, 270], to: [1750, 270], color: BRASS_PAPER, width: 2, cue: "i03" },
        { kind: "text", x: 170, y: 310, text: "行き先", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "i03" },
        { kind: "text", x: 420, y: 296, text: "4つの家族の財団", size: 56, color: "green", cue: "i03", word: "4つ" },
        { kind: "text", x: 170, y: 420, text: "配る人", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "i03", word: "配る" },
        { kind: "text", x: 420, y: 406, text: "3人の子ども", size: 56, cue: "i03", word: "配る" },
        { kind: "text", x: 170, y: 530, text: "期限", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "i04" },
        { kind: "text", x: 420, y: 516, text: "2034年の年末（財団へ渡す）", size: 56, color: "shu", cue: "i04" },
        { kind: "text", x: 424, y: 600, text: "使い切る期限は、ことしの発表になし。閉じる年を公表している財団は、4つのうち1つ", size: 34, color: "soft", cue: "i04b" },
        { kind: "text", x: 170, y: 720, text: "使い道", size: 36, font: "sans", weight: 700, color: BRASS_PAPER, cue: "i05" },
        { kind: "text", x: 420, y: 706, text: "奨学金、妊娠や出産の医療、幼い子どもの教育", size: 44, cue: "i05" },
        { kind: "text", x: 420, y: 790, text: "食べ物や紛争の支援、地元の農業", size: 44, cue: "i06" },
      ],
    },
  },

  // i2 the Thanksgiving message: kindness compounds (quote card: no photo of him; Munger beside "Charlie")
  {
    lines: ["i07", "i08", "i09", "i10"],
    scene: {
      bg: "dark",
      items: [
        { ...KINDNESS, cue: "i07", speed: 1.1 },
        ...translation(170, 620, "親切は、複利で増える。\nチャーリーと私が買ったどんなものより、高い利回りで。", "i08", { size: 40 }),
        { kind: "card", photo: P.munger, x: 1400, y: 590, w: 390, h: 420, rotate: 2, caption: "チャーリー・マンガーさん", cue: "i09", word: "チャーリー" },
        { kind: "text", x: 170, y: 800, text: "花の代わりに、寄付を", size: 64, color: GIVE_DARK, cue: "i10", word: "花" },
        { kind: "text", x: 174, y: 900, text: "このメッセージどおりだったのかもしれない（僕の見方）", size: 36, color: FAINT, cue: "i10", word: "メッセージ" },
        reader({ cue: "i08" }),
      ],
    },
  },

  // i3 the meeting next May, at the arena where the meetings have been held
  {
    lines: ["i10b"],
    scene: {
      bg: "photo",
      photo: P.venue,
      motion: "in",
      focus: "50% 40%",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.6 },
        kicker(146, 700, "来年", { cue: "i10b" }),
        { kind: "text", x: 140, y: 750, text: "2027年5月1日　株主総会", size: 64, scrim: true, cue: "i10b", word: "5月1日" },
        { kind: "text", x: 146, y: 860, text: "会社と家族が、バフェットさんをしのぶ予定", size: 44, scrim: true, cue: "i10b", word: "しのぶ" },
        taken("これまでの株主総会の会場（オマハ、2013年。看板は当時の名前）", { cue: "i10b" }),
        { kind: "source", text: "バークシャー・ハサウェイの発表（2026年12月1日）", cue: "i10b" },
      ],
    },
  },

  // i4 the question to you (still)
  {
    lines: ["i11"],
    scene: {
      bg: "photo",
      photo: "bf_nebraska_sky.jpg",
      motion: "still",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.62 },
        question(140, 660, "あなたなら、この25兆円、\n何に使ってほしいですか。", "i11", { size: 76 }),
      ],
    },
  },

  // i5 the end card
  {
    lines: ["i12"],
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
BUFFETT4_SHOTS.forEach((shot, i) => {
  const next = BUFFETT4_SHOTS[i + 1];
  if (!shot.scene || !next) return;
  for (const it of shot.scene.items) {
    if (it.until === undefined && it.kind !== "scrim" && it.kind !== "veil") it.until = next.lines[0];
  }
});
