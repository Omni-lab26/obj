import type { Item, LetterItem } from "./Scene";
import { Shot } from "./shots";

// Episode "buffett": how Buffett designed his fortune to end (15-minute version).
// Photo-led scenes (Scene.tsx). The house motif is the letter: Buffett's own sentences
// typed on a sheet, with the programme's Japanese line under it. It opens on the
// 2026-11-16 message and returns to the same sheet at the end.
// The home picture is the foundations timeline: lasting foundations (d), the ones that
// ended or will end (e), Buffett's own row (f), and the whole chart pulled back (i).
// Facts on screen come only from research/buffett/R1–R4 and FACTCHECK-buffett.md.
// Every photo is used once. Every on-screen string: research/buffett/script/画面の文字_15分.md
//   node scripts/talk_stills.mjs buffett out/<dir> 0.5 <frames…>
//
// Colours, one per meaning for the whole video:
//   green  寄付・財団へ渡す・使う            blue   ずっと残す（永続）
//   shu    打ち消し・期限・注意（丸）       yellow マーカー
//   navy   日本の高齢の人                   grey   行き先が決まっていないお金（国庫、2034年より先）
//   ink    数えるだけのマス（遺言書がある人、遺産5,000万円以下）
//   brass  house accent: rules, small labels, the 「番組の訳」 label

const GIVE_DARK = "#5DB487"; // green, a shade lighter on dark grounds and photos
const BRASS_PAPER = "#8C6A2C"; // brass label on paper
const NOTE = "#EFE3C2"; // the sticky notes of what he decided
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
const small = (x: number, y: number, text: string, at: When & { until?: string; color?: string; size?: number }): Item => ({
  kind: "text",
  x,
  y,
  text,
  font: "sans",
  size: at.size ?? 24,
  weight: 500,
  lineHeight: 1.5,
  color: at.color ?? FAINT,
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

// ---------------------------------------------------------------- the letter of 2026-11-16 (opening and close)

const THANKSGIVING: Omit<LetterItem, "cue" | "word" | "delay" | "speed" | "until"> = {
  kind: "letter",
  x: 150,
  y: 120,
  w: 1040,
  size: 46,
  head: "2026年11月16日　感謝祭のメッセージ",
  text: "All my Berkshire shares will be donated to the four foundations, with the goal of growing the grants each year.",
  underline: "donated to the four foundations",
  sign: "ウォーレン・バフェット",
};
const THANKSGIVING_JA = "私のバークシャー株はすべて、4つの財団に寄付される。\n目標は、寄付の額を毎年増やしていくことだ。";

// ---------------------------------------------------------------- home: the foundations timeline
// The same chart returns four times (d02, e07, f02–f05, i07–i10), each time with more on it.
// solid = what happened, dashed = planned or still going, shu tick = the end.

const TX = 410; // 1900 on the axis
const TW = 1330; // 1900 → 2050
const yr = (y: number) => TX + ((y - 1900) / 150) * TW;
const AXIS = 850;
const ROW = { carnegie: 330, ford: 430, rosenwald: 530, gates: 630, buffett: 730 };
const NOW = yr(2026);
const later = (at: When, d: number): When => ({ ...at, delay: (at.delay ?? 0) + d });

const axis = (at: When): Item[] => [
  {
    kind: "timeline",
    x: TX,
    y: AXIS,
    w: TW,
    from: 1900,
    to: 2050,
    ticks: [1900, 1950, 2000, 2050],
    minor: 10,
    color: "rgba(251,246,236,0.75)",
    ...at,
  },
  { kind: "rule", from: [NOW, 268], to: [NOW, AXIS - 12], color: "brass", width: 2, dashed: true, ...later(at, 8) },
  { kind: "text", x: NOW, y: 206, text: "今", size: 36, color: "brass", align: "center", ...later(at, 12) },
];

const rowName = (row: number, name: string, at: When): Item => ({
  kind: "text",
  x: TX - 26,
  y: row - 25,
  text: name,
  size: 34,
  align: "right",
  ...at,
});

/** The year a row starts, small, above the start of its bar. */
const startYear = (from: number, row: number, at: When): Item => ({
  kind: "text",
  x: yr(from),
  y: row - 58,
  text: `${from}年`,
  font: "sans",
  size: 22,
  weight: 500,
  color: FAINT,
  align: "center",
  ...at,
});

/** Founded in `from`, still going: a solid blue bar to now, then a dashed arrow on. */
const lasting = (row: number, name: string, from: number, at: When, arrowAt: When): Item[] => [
  rowName(row, name, at),
  startYear(from, row, later(at, 4)),
  { kind: "bar", dir: "right", x: yr(from), y: row - 13, w: 26, h: NOW - yr(from), color: "blue", ...later(at, 4) },
  { kind: "arrow", from: [NOW + 8, row], to: [yr(2042), row], color: "blue", width: 4, dashed: true, ...arrowAt },
];

const stop = (x: number, row: number, at: When): Item => ({
  kind: "rule",
  from: [x, row - 26],
  to: [x, row + 26],
  color: "shu",
  width: 6,
  draw: 8,
  ...at,
});

/** Carnegie (1911) and Ford (1936), both still going. */
const lastingRows = (at: When, arrowAt: When = at): Item[] => [
  ...lasting(ROW.carnegie, "カーネギー", 1911, at, arrowAt),
  ...lasting(ROW.ford, "フォード", 1936, later(at, 4), later(arrowAt, 4)),
  { kind: "text", x: yr(2042) + 16, y: (ROW.carnegie + ROW.ford) / 2 - 22, text: "今も続く", size: 30, color: "blue", ...later(arrowAt, 16) },
];

const rosenwaldRow = (at: When, endAt: When = later(at, 26)): Item[] => [
  rowName(ROW.rosenwald, "ローゼンウォルド", at),
  startYear(1917, ROW.rosenwald, later(at, 4)),
  { kind: "bar", dir: "right", x: yr(1917), y: ROW.rosenwald - 13, w: 26, h: yr(1948) - yr(1917), color: GIVE_DARK, ...later(at, 4) },
  stop(yr(1948), ROW.rosenwald, endAt),
  { kind: "text", x: yr(1948) + 20, y: ROW.rosenwald - 22, text: "1948年に終えた", size: 30, ...later(endAt, 4) },
];

const gatesRow = (at: When, endAt: When = at): Item[] => [
  rowName(ROW.gates, "ゲイツ", at),
  startYear(2000, ROW.gates, later(at, 4)),
  { kind: "bar", dir: "right", x: yr(2000), y: ROW.gates - 13, w: 26, h: NOW - yr(2000), color: GIVE_DARK, ...later(at, 4) },
  { kind: "rule", from: [NOW + 8, ROW.gates], to: [yr(2046), ROW.gates], color: GIVE_DARK, width: 6, dashed: true, draw: 24, ...later(at, 8) },
  stop(yr(2046), ROW.gates, endAt),
  { kind: "text", x: yr(2036), y: ROW.gates - 76, text: "2045年末で終える", size: 30, align: "center", ...later(endAt, 4) },
];

/** Gifts since 2006 (solid), the shares handed to the foundations by the end of 2034 (dashed), then unknown (faint). */
const buffettRow = (at: When, endAt: When = at): Item[] => [
  rowName(ROW.buffett, "バフェット", at),
  startYear(2006, ROW.buffett, later(at, 4)),
  { kind: "bar", dir: "right", x: yr(2006), y: ROW.buffett - 13, w: 26, h: NOW - yr(2006), color: GIVE_DARK, ...later(at, 4) },
  { kind: "rule", from: [NOW + 8, ROW.buffett], to: [yr(2035), ROW.buffett], color: GIVE_DARK, width: 6, dashed: true, draw: 18, ...later(at, 10) },
  stop(yr(2035), ROW.buffett, endAt),
  { kind: "rule", from: [yr(2035) + 12, ROW.buffett], to: [yr(2042), ROW.buffett], color: "grey", width: 3, dashed: true, draw: 14, ...later(endAt, 14) },
  { kind: "text", x: yr(2030), y: ROW.buffett + 30, text: "2034年末までに財団へ渡す", size: 30, align: "center", ...later(endAt, 4) },
];

const GATES_SOURCE = "ゲイツ財団の発表、ビル・ゲイツのブログ（2025年5月8日）";

/** A sticky note of something he decided (dark text on a pale note). */
const note = (x: number, text: string, sub: string, at: When & { fixed?: boolean }, y = 60, w = 290): Item => ({
  kind: "box",
  x,
  y,
  w,
  h: 112,
  text,
  sub,
  size: 34,
  radius: 6,
  color: NOTE,
  ...at,
});
const NOTE_X = [175, 495, 815, 1135, 1455];

// ---------------------------------------------------------------- the 100-square box

const GRID = { cell: 50, gap: 10 };

/** A light shade along the top, so the photo credit (top right) reads on a bright sky. */
const creditShade: Item = { kind: "scrim", side: "top", strength: 0.5, size: 0.16 };

/** Three people deciding together; `no` marks the one who says no. */
const three = (x: number, y: number, d: number, at: When, colour = BRASS_PAPER): Item[] => [
  { kind: "box", x: x + d * 0.85, y, w: d, h: d, radius: d / 2, outline: true, color: colour, ...at },
  { kind: "box", x, y: y + d * 1.25, w: d, h: d, radius: d / 2, outline: true, color: colour, ...later(at, 5) },
  { kind: "box", x: x + d * 1.7, y: y + d * 1.25, w: d, h: d, radius: d / 2, outline: true, color: colour, ...later(at, 10) },
];
const threeVotes = (x: number, y: number, d: number, at: When, colour = BRASS_PAPER): Item[] => [
  { kind: "box", x: x + d * 0.85, y, w: d, h: d, radius: d / 2, outline: true, color: colour, text: "賛成", size: 36, ...later(at, -10) },
  { kind: "box", x, y: y + d * 1.25, w: d, h: d, radius: d / 2, outline: true, color: colour, text: "賛成", size: 36, ...later(at, -6) },
  { kind: "box", x: x + d * 1.7, y: y + d * 1.25, w: d, h: d, radius: d / 2, outline: true, color: "shu", text: "反対", size: 36, ...at },
];

export const BUFFETT_SHOTS: Shot[] = [
  // ================================================================ a つかみ
  // a1 Omaha at dusk. The date is typed (the only typed line besides the questions).
  {
    lines: ["a01", "a02"],
    scene: {
      bg: "photo",
      photo: "bf_omaha_dusk.jpg",
      motion: "in",
      dim: 0.12,
      items: [
        { kind: "scrim", side: "top", strength: 0.6, size: 0.45 },
        { kind: "text", x: 140, y: 140, text: "2026年12月1日（アメリカ時間）", size: 62, type: true, scrim: true, cue: "a01" },
        kicker(146, 232, "ネブラスカ州オマハ", { cue: "a01", delay: 50 }),
        { kind: "lower", label: "バークシャー・ハサウェイ 名誉会長", text: "ウォーレン・バフェット（96歳）", rule: 520, cue: "a02", word: "ウォーレン" },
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

  // a3 the fortune (big number 1 of 2), over the old ticker room
  {
    lines: ["a05"],
    scene: {
      bg: "photo",
      photo: "bf_ticker_apparatus.jpg",
      motion: "in",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.72 },
        kicker(146, 300, "フォーブスの推計", { cue: "a05", word: "フォーブス" }),
        { kind: "text", x: 140, y: 420, text: "約", size: 76, cue: "a05", word: "約25兆円" },
        { kind: "count", x: 226, y: 340, to: 25, size: 170, suffix: "兆円", cue: "a05", word: "約25兆円", dur: 30 },
        { kind: "text", x: 146, y: 580, text: "1,575億ドル（亡くなった時点）", size: 36, cue: "a05", word: "約25兆円", delay: 20 },
        small(148, 640, "1ドル＝約160円で換算（2026年12月1日の相場）", { cue: "a05", word: "約25兆円", delay: 26 }),
      ],
    },
  },

  // a4 two weeks before: the letter of 2026-11-16 (the sheet the film returns to at the end)
  {
    lines: ["a06", "a07"],
    scene: {
      bg: "photo",
      photo: "bf_writing_desk.jpg",
      motion: "in",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.55, size: 0.75 },
        { ...THANKSGIVING, cue: "a06", word: "こう書いて", speed: 1.0 },
        ...translation(160, 620, THANKSGIVING_JA, "a07", { word: "すべて", size: 36 }),
      ],
    },
  },

  // a5 what the news usually tells: how the money was made — skipped today
  {
    lines: ["a08", "a09"],
    scene: {
      bg: "photo",
      photo: "bf_nyse_facade.jpg",
      motion: "left",
      dim: 0.2,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.7 },
        { kind: "card", photo: "bf_wallst_sign.jpg", x: 1180, y: 200, w: 600, h: 400, rotate: 3, focus: "60% 50%", cue: "a08", word: "このニュース" },
        { kind: "text", x: 140, y: 380, text: "投資の神様の", size: 54, cue: "a08", word: "投資の神様" },
        { kind: "text", x: 136, y: 460, text: "稼ぎ方", size: 140, cue: "a08", word: "稼ぎ方" },
        { kind: "veil", opacity: 0.3, cue: "a09", word: "飛ばし", delay: 4 },
        { kind: "rule", from: [118, 566], to: [600, 548], color: "shu", width: 9, draw: 14, cue: "a09", word: "飛ばし" },
      ],
    },
  },

  // a6 the other half: how money is made to end. The title, once.
  {
    lines: ["a10", "a11"],
    scene: {
      bg: "paper",
      items: [
        { kind: "card", photo: "bf_inkwell_desk.jpg", x: 1210, y: 250, w: 580, h: 410, rotate: 3, motion: "in", cue: "a10" },
        { kind: "text", x: 164, y: 392, text: "お金の終わらせ方", size: 112, cue: "a10", word: "終わらせ方" },
        { kind: "text", x: 170, y: 300, text: "バフェットは、", size: 60, reveal: true, cue: "a11", word: "バフェット" },
        { kind: "text", x: 164, y: 560, text: "まで決めていた", size: 112, reveal: true, cue: "a11", word: "終わり方" },
        { kind: "rule", from: [172, 760], to: [720, 760], color: BRASS_PAPER, width: 2, cue: "a11", word: "決めていた" },
      ],
    },
  },

  // a7 what's ahead: what he decided, what he left to the living — and, at the end, Japan
  {
    lines: ["a12", "a13"],
    scene: {
      bg: "photo",
      photos: [
        { photo: "bf_nebraska_farmroad.jpg", motion: "in" },
        { photo: "bf_jp_rice_terraces.jpg", motion: "left", cue: "a13", word: "日本" },
      ],
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.7, size: 0.65 },
        { kind: "text", x: 140, y: 330, text: "何を決めて、", size: 76, scrim: true, cue: "a12", until: "a13" },
        { kind: "text", x: 140, y: 440, text: "何を、生きている人に任せたのか", size: 64, scrim: true, cue: "a12", word: "生きている", until: "a13" },
        { kind: "text", x: 140, y: 400, text: "最後は、日本の相続へ", size: 76, scrim: true, cue: "a13", word: "日本" },
      ],
    },
  },

  // ================================================================ b 第1段 25兆円はどこへ
  // b1 question (still): where does it go?
  {
    lines: ["b01"],
    scene: {
      chapter: "b",
      bg: "photo",
      photo: "bf_river_delta.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.65 },
        { kind: "text", x: 140, y: 380, text: "約25兆円は、\nどこへ行くのか。", size: 96, lineHeight: 1.35, type: true, scrim: true, cue: "b01" },
      ],
    },
  },

  // b2 the 100-square box: nearly all of it, to giving — begun 20 years ago
  {
    lines: ["b02", "b03"],
    scene: {
      bg: "split",
      side: "left",
      width: 760,
      photo: "bf_foodbank_shelves.jpg",
      motion: "right",
      items: [
        { kind: "text", x: 900, y: 104, text: "約25兆円の行き先", size: 48, cue: "b02" },
        {
          kind: "grid",
          x: 900,
          y: 190,
          ...GRID,
          cue: "b02",
          steps: [{ list: Array.from({ length: 99 }, (_, i) => i), color: "green", cue: "b02", word: "寄付", stagger: 0.45 }],
        },
        { kind: "text", x: 900, y: 818, text: "ほぼ全部が、寄付へ（期限つき）", size: 44, color: "green", cue: "b02", word: "寄付", delay: 30 },
        { kind: "text", x: 902, y: 900, text: "本格的に配り始めたのは、2006年から", size: 36, cue: "b03", word: "20年前" },
        { kind: "source", text: "The Giving Pledge（2010年）、バフェットの発表（2026年7月14日）", cue: "b02" },
      ],
    },
  },

  // b3 2006: the irrevocable promise; the biggest recipient was the Gates Foundation
  {
    lines: ["b04", "b05"],
    scene: {
      bg: "photo",
      photo: "bf_fountain_pen.jpg",
      motion: "right",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.6, size: 0.8 },
        {
          kind: "letter",
          x: 120,
          y: 96,
          w: 1040,
          size: 40,
          head: "2006年6月26日　ゲイツ夫妻への手紙",
          text: 'I am irrevocably committing to make annual gifts of Berkshire Hathaway "B" shares throughout my lifetime for the benefit of BMG.',
          underline: "annual gifts",
          sign: "ウォーレン・バフェット",
          foot: "BMG＝ゲイツ財団",
          speed: 0.9,
          cue: "b04",
        },
        ...translation(130, 610, "生涯にわたり毎年、バークシャーのB株を、\nゲイツ財団（BMG）のために贈ると、取り消せない形で約束する", "b04", { word: "約束", size: 32, until: "b05" }),
        { kind: "text", x: 130, y: 624, text: "いちばん大きな贈り先は、ゲイツ財団", size: 50, scrim: true, cue: "b05", word: "ゲイツ" },
        small(134, 710, "2006年に約束した5つの財団のうち、B株1,000万株で最も多い", { cue: "b05", word: "ゲイツ", delay: 12 }),
        { kind: "source", text: "バークシャーの発表（2006年6月26日）、Fortune（2006年7月10日）", cue: "b04" },
      ],
    },
  },

  // b4 one of the conditions: the gift comes on top of the foundation's own 5% — spend, don't save
  {
    lines: ["b06", "b07"],
    scene: {
      bg: "photo",
      photo: "bf_edison_lab.jpg",
      motion: "in",
      dim: 0.55,
      items: [
        { kind: "scrim", side: "left", strength: 0.6, size: 0.8 },
        {
          kind: "letter",
          x: 120,
          y: 100,
          w: 1120,
          size: 40,
          rotate: 0.8,
          head: "2006年6月26日　ゲイツ夫妻への手紙（3つの条件の1つ）",
          text: "And, finally, the value of my annual gift must be fully additive to the spending of at least 5% of the Foundation's net assets.",
          underline: "fully additive",
          sign: "ウォーレン・バフェット",
          speed: 0.9,
          cue: "b06",
        },
        ...translation(130, 560, "最後に、私の毎年の贈与額は、財団の純資産の少なくとも5%の支出に、\nまるごと上乗せされなければならない", "b06", { word: "上乗せ", size: 32 }),
        { kind: "text", x: 130, y: 760, text: "貯めずに、使う", size: 84, color: GIVE_DARK, scrim: true, cue: "b07", word: "貯めずに" },
      ],
    },
  },

  // b5 2010, the Giving Pledge: more than 99%; nothing to endowments
  {
    lines: ["b08", "b09"],
    scene: {
      bg: "photo",
      photo: "bf_typewriter.jpg",
      motion: "right",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.75 },
        {
          kind: "letter",
          x: 120,
          y: 110,
          w: 980,
          size: 42,
          head: "2010年　Giving Pledge（寄付の誓約）の手紙",
          text: "More than 99% of my wealth will go to philanthropy during my lifetime or at death.",
          underline: "More than 99%",
          sign: "ウォーレン・バフェット",
          speed: 1.4,
          cue: "b08",
          word: "2010年",
          until: "b09",
        },
        ...translation(130, 600, "私の富の99%超は、\n生前または死去の時点で、慈善に回る。", "b08", { word: "99%", until: "b09", size: 36 }),
        {
          kind: "letter",
          x: 120,
          y: 150,
          w: 980,
          size: 42,
          rotate: 1,
          head: "2010年　Giving Pledge（寄付の誓約）の手紙",
          text: "Nothing will go to endowments; I want the money spent on current needs.",
          underline: "current needs",
          sign: "ウォーレン・バフェット",
          speed: 1.2,
          cue: "b09",
        },
        ...translation(130, 580, "基金には一切回さない。\nお金は今の必要に使ってほしい。", "b09", { word: "今の必要" }),
        { kind: "source", text: "The Giving Pledge（2010年）", cue: "b08" },
      ],
    },
  },

  // b6 who gives it away: three children, who must agree on everything
  {
    lines: ["b10", "b11"],
    scene: {
      bg: "photo",
      photo: "bf_nebraska_farmhouse.jpg",
      motion: "out",
      dim: 0.58,
      items: [
        { kind: "box", x: 850, y: 220, w: 220, h: 220, radius: 110, outline: true, color: "brass", text: "スージー", size: 36, cue: "b10", word: "3人" },
        { kind: "box", x: 590, y: 590, w: 220, h: 220, radius: 110, outline: true, color: "brass", text: "ハワード", size: 36, cue: "b10", word: "3人", delay: 6 },
        { kind: "box", x: 1110, y: 590, w: 220, h: 220, radius: 110, outline: true, color: "brass", text: "ピーター", size: 36, cue: "b10", word: "3人", delay: 12 },
        { kind: "lower", label: "配る役", text: "3人の子どもたち", cue: "b10", word: "配る役" },
        { kind: "rule", from: [897, 420], to: [763, 610], color: "brass", width: 3, cue: "b11", word: "全員一致" },
        { kind: "rule", from: [1023, 420], to: [1157, 610], color: "brass", width: 3, cue: "b11", word: "全員一致", delay: 4 },
        { kind: "rule", from: [812, 700], to: [1108, 700], color: "brass", width: 3, cue: "b11", word: "全員一致", delay: 8 },
        { kind: "text", x: 960, y: 520, text: "全員一致", size: 54, align: "center", cue: "b11", word: "全員一致", delay: 10 },
        { kind: "text", x: 960, y: 596, text: "unanimously", font: "sans", size: 24, weight: 500, color: "brass", align: "center", cue: "b11", word: "全員一致", delay: 16 },
        { kind: "source", text: "バフェットの手紙（2023年11月21日）、バークシャーの発表（2026年12月1日）", cue: "b10" },
      ],
    },
  },

  // b7 the will is to be public after his death; on 12/4 no report that it has been
  {
    lines: ["b12", "b13"],
    scene: {
      bg: "photo",
      photo: "bf_omaha_old_market.jpg",
      motion: "right",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.82, size: 0.62 },
        {
          kind: "clip",
          x: 120,
          y: 560,
          w: 1260,
          kicker: "バフェットの発表　2024年6月28日・2025年6月27日",
          text: "My then-current will becomes public upon my death.",
          size: 44,
          color: "brass",
          mark: "becomes public upon my death",
          markDelay: 30,
          cue: "b12",
        },
        ...translation(132, 800, "その時点の遺言は、私の死去とともに公開される", "b12", { word: "公開" }),
        { kind: "scrim", side: "top", strength: 0.55, size: 0.4, cue: "b13" },
        { kind: "text", x: 140, y: 120, text: "2026年12月4日の時点では", size: 40, scrim: true, cue: "b13" },
        { kind: "text", x: 140, y: 184, text: "公開されたという報道は、見つかっていない", size: 52, scrim: true, cue: "b13", word: "公開された" },
      ],
    },
  },

  // b8 question (still): what's the trouble with "all must agree"?
  {
    lines: ["b14"],
    scene: {
      bg: "photo",
      photo: "bf_empty_bench.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.6 },
        { kind: "text", x: 140, y: 660, text: "全員一致だと、\n何が困るのか。", size: 84, lineHeight: 1.35, scrim: true, cue: "b14" },
      ],
    },
  },

  // b9 one "no" and nothing is decided — like three siblings and the family home
  {
    lines: ["b15", "b16"],
    scene: {
      bg: "paper",
      items: [
        ...three(230, 170, 180, { cue: "b15" }),
        ...threeVotes(230, 170, 180, { cue: "b15", word: "反対" }),
        { kind: "text", x: 160, y: 690, text: "1人でも反対すると、\n何も決まらない", size: 56, lineHeight: 1.4, cue: "b15", word: "何も決まらない" },
        { kind: "card", photo: "bf_jp_chabudai.jpg", x: 1030, y: 170, w: 740, h: 520, rotate: 2.5, caption: "実家を売る？　売らない？", cue: "b16", word: "実家" },
        { kind: "text", x: 1040, y: 790, text: "3人きょうだいの実家と、同じ", size: 44, cue: "b16", word: "同じ" },
      ],
    },
  },

  // b10 he saw it as a strength: a "no" that ends the conversation
  {
    lines: ["b17", "b18", "b19"],
    scene: {
      bg: "photo",
      photo: "bf_paper_bundles.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.65, size: 0.85 },
        { kind: "text", x: 140, y: 200, text: "でも、それを強みと見ていた", size: 56, scrim: true, cue: "b17", word: "強み", until: "b18" },
        {
          kind: "letter",
          x: 120,
          y: 100,
          w: 1120,
          size: 40,
          head: "2024年11月25日の手紙",
          text: 'That restriction enables an immediate and final reply to grant-seekers: "It\'s not something that would ever receive my brother\'s consent."',
          underline: "It's not something that would ever receive my brother's consent.",
          sign: "ウォーレン・バフェット",
          speed: 0.9,
          cue: "b18",
        },
        ...translation(130, 600, "この制約があれば、助成を求める人に、その場で最終的な返事ができる", "b18", { word: "断れる", size: 32 }),
        { kind: "text", x: 130, y: 700, text: "「それは、兄弟が決して同意しない話です」", size: 50, scrim: true, cue: "b19" },
      ],
    },
  },

  // ================================================================ c 第2段 なぜ期限なのか
  // c1 question (still)
  {
    lines: ["c01"],
    scene: {
      chapter: "c",
      bg: "photo",
      photo: "bf_clock_face.jpg",
      motion: "still",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.7 },
        { kind: "text", x: 140, y: 400, text: "なぜ、期限まで\nつけたのか。", size: 96, lineHeight: 1.35, type: true, scrim: true, cue: "c01" },
      ],
    },
  },

  // c2 two reasons
  {
    lines: ["c02", "c03", "c04"],
    scene: {
      bg: "photo",
      photo: "bf_late_autumn_farm.jpg",
      motion: "in",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.8, size: 0.68 },
        { kind: "text", x: 140, y: 170, text: "理由は2つ", size: 64, scrim: true, cue: "c02" },
        { kind: "text", x: 140, y: 340, text: "1", size: 100, color: "brass", scrim: true, cue: "c03" },
        { kind: "text", x: 250, y: 360, text: "配る子どもたちが、\n年をとっていく", size: 56, lineHeight: 1.35, scrim: true, cue: "c03" },
        { kind: "text", x: 140, y: 610, text: "2", size: 100, color: "brass", scrim: true, cue: "c04" },
        { kind: "text", x: 250, y: 630, text: "生きている人が、\n決めるほうがいい", size: 56, lineHeight: 1.35, scrim: true, cue: "c04", word: "生きている" },
      ],
    },
  },

  // c3 the deadline: an hourglass, and the years to 2034 — the shares handed to four foundations
  {
    lines: ["c05", "c06", "c07"],
    scene: {
      bg: "photo",
      photo: "bf_hourglass.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.6, size: 0.6 },
        {
          kind: "timeline",
          x: 200,
          y: 720,
          w: 1500,
          from: 2025,
          to: 2042,
          ticks: [],
          minor: 1,
          cue: "c05",
          events: [
            { at: 2026.54, label: "2026年7月", sub: "期限をはっきりさせた", color: "cream", cue: "c05", word: "夏" },
            { at: 2035, label: "2034年12月31日", sub: "までに", color: "shu", cue: "c06", word: "2034年" },
          ],
          spans: [{ from: 2026.54, to: 2035, color: GIVE_DARK, cue: "c06", word: "残りの株" }],
        },
        { kind: "text", x: 709, y: 752, text: "4つの家族の財団へ渡す", size: 40, color: GIVE_DARK, align: "center", cue: "c06", word: "4つ" },
        {
          kind: "clip",
          x: 140,
          y: 120,
          w: 1000,
          kicker: "バフェットの発表　2026年7月14日",
          text: "my children are unfortunately growing older",
          size: 38,
          color: "brass",
          cue: "c07",
        },
        ...translation(150, 336, "子どもたちは、残念ながら年をとってきている", "c07", { word: "年をとって", size: 34 }),
        small(154, 432, "3人の年齢：72歳・70歳・67歳（2025年11月の手紙の時点）", { cue: "c07", word: "年をとって", delay: 16, color: "brass" }),
        { kind: "source", text: "バフェットの発表（2026年7月14日）", cue: "c05" },
      ],
    },
  },

  // c4 the second reason, in three letters: 2023, 2024, 2025 laid one on another
  {
    lines: ["c08", "c09", "c10"],
    scene: {
      bg: "photo",
      photo: "bf_autumn_leaves.jpg",
      motion: "in",
      dim: 0.6,
      items: [
        {
          kind: "letter",
          x: 90,
          y: 80,
          w: 860,
          size: 34,
          rotate: -2.2,
          head: "2023年11月21日の手紙",
          text: "wise trustees above ground are preferable to any strictures written by someone long gone",
          sign: "ウォーレン・バフェット",
          speed: 0.55,
          cue: "c08",
          delay: -4,
        },
        ...translation(1060, 170, "とうにこの世を去った人が書いた縛りより、\n地上にいる賢明な受託者のほうが望ましい", "c08", { delay: 30, size: 28, until: "c09" }),
        {
          kind: "letter",
          x: 130,
          y: 250,
          w: 860,
          size: 36,
          rotate: 1,
          head: "2024年11月25日の手紙",
          text: "tomorrow's decisions are likely to be better made by three live and well-directed brains than by a dead hand.",
          underline: "than by a dead hand",
          sign: "ウォーレン・バフェット",
          speed: 0.9,
          cue: "c09",
        },
        ...translation(1060, 330, "明日の判断は、『死んだ手』よりも、\n生きていて正しい方向を向いた\n3つの頭脳のほうが、うまく下せるだろう", "c09", { word: "死んだ", size: 30, until: "c10" }),
        {
          kind: "letter",
          x: 170,
          y: 430,
          w: 860,
          size: 44,
          rotate: -1,
          head: "2025年11月10日の手紙",
          text: "Ruling from the grave does not have a great record",
          underline: "Ruling from the grave",
          sign: "ウォーレン・バフェット",
          speed: 1.4,
          cue: "c10",
        },
        ...translation(1080, 520, "墓の中から支配しても、\nうまくいった例は少ない", "c10", { word: "墓", size: 40 }),
      ],
    },
  },

  // c5 question (still): any trouble with a deadline?
  {
    lines: ["c11"],
    scene: {
      bg: "paper",
      drift: false,
      items: [
        { kind: "text", x: 160, y: 380, text: "期限をつけると、\n何か困ることはないのか。", size: 72, lineHeight: 1.4, cue: "c11" },
        { kind: "card", photo: "bf_calendar.jpg", x: 1220, y: 300, w: 560, h: 300, rotate: 3, cue: "c11", delay: 6 },
      ],
    },
  },

  // c6 hurried, maybe careless — like summer homework done in the last three days
  {
    lines: ["c12", "c13"],
    scene: {
      bg: "photo",
      photo: "bf_jp_shinkansen_fields.jpg",
      motion: "right",
      dim: 0.25,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.75, size: 0.68 },
        { kind: "text", x: 140, y: 380, text: "急がされて、\n使い方が雑になるかもしれない", size: 60, lineHeight: 1.4, scrim: true, cue: "c12", word: "急がされて", until: "c13" },
        { kind: "text", x: 140, y: 380, text: "夏休みの宿題を、\n最後の3日でまとめて", size: 68, lineHeight: 1.4, scrim: true, cue: "c13", word: "夏休み" },
      ],
    },
  },

  // c7 but the children have practised for decades
  {
    lines: ["c14", "c15"],
    scene: {
      bg: "photo",
      photo: "bf_planting_sapling.jpg",
      motion: "in",
      dim: 0.42,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.8 },
        { kind: "text", x: 140, y: 140, text: "子どもたちは、何十年も練習してきた", size: 56, scrim: true, cue: "c14", word: "何十年" },
        {
          kind: "letter",
          x: 120,
          y: 260,
          w: 1100,
          size: 36,
          head: "2025年11月10日の手紙",
          text: "they each have had years of practice with very small sums initially that have been irregularly increased to more than $500 million annually.",
          underline: "more than $500 million annually",
          sign: "ウォーレン・バフェット",
          speed: 0.8,
          cue: "c15",
        },
        ...translation(130, 680, "3人とも、最初はごく少額から長年の練習を重ね、\nその額は不規則に増えて、今は年5億ドルを超える", "c15", { word: "5億ドル", size: 34 }),
      ],
    },
  },

  // c8 the other worry: 2034 is when the shares are handed over — not when they are spent
  {
    lines: ["c16", "c17", "c18"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 140, y: 130, text: "逆の心配", size: 60, cue: "c16" },
        { kind: "box", x: 140, y: 405, w: 300, h: 150, outline: true, color: "brass", text: "バフェット", size: 42, cue: "c17" },
        { kind: "arrow", from: [452, 480], to: [732, 480], color: GIVE_DARK, width: 6, cue: "c17", word: "渡す" },
        { kind: "text", x: 592, y: 386, text: "渡す", size: 42, color: GIVE_DARK, align: "center", cue: "c17", word: "渡す" },
        small(592, 512, "2034年末までに", { cue: "c17", word: "渡す", delay: 6 }),
        { kind: "box", x: 744, y: 405, w: 380, h: 150, outline: true, color: GIVE_DARK, text: "4つの家族の財団", size: 40, cue: "c17", word: "渡す", delay: 10 },
        small(754, 580, "スーザン・トンプソン・バフェット財団\nシャーウッド財団\nハワード・G・バフェット財団\nノボ財団", { cue: "c17", word: "期限", delay: 6 }),
        { kind: "arrow", from: [1136, 480], to: [1436, 480], color: "grey", width: 4, dashed: true, cue: "c18", word: "使い切る" },
        { kind: "text", x: 1286, y: 390, text: "？", size: 52, color: "grey", align: "center", cue: "c18", word: "使い切る", delay: 10 },
        { kind: "box", x: 1448, y: 405, w: 330, h: 150, outline: true, dashed: true, color: "grey", text: "使い切る", size: 40, cue: "c18", word: "使い切る" },
        { kind: "text", x: 1448, y: 580, text: "いつまでに使い切るかは、\nまだはっきりしない", size: 28, lineHeight: 1.5, cue: "c18", word: "はっきり" },
        { kind: "source", text: "バフェットの発表（2026年7月14日）、Chronicle of Philanthropy（2026年7月15日）", cue: "c17" },
      ],
    },
  },

  // c9 a researcher's worry: how much will actually get spent
  {
    lines: ["c19", "c20"],
    scene: {
      bg: "photo",
      photo: "bf_card_catalog.jpg",
      motion: "left",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.75 },
        { kind: "lower", label: "ボストン・カレッジ「慈善と公共の利益フォーラム」共同創設者・ディレクター", text: "レイ・マドフ", rule: 900, cue: "c19", word: "レイ" },
        {
          kind: "clip",
          x: 120,
          y: 180,
          w: 1100,
          kicker: "Chronicle of Philanthropy　2026年7月15日",
          text: "I'm concerned about how much of this money will actually get spent",
          size: 44,
          color: "brass",
          mark: "actually get spent",
          markDelay: 30,
          cue: "c20",
        },
        ...translation(132, 470, "このお金のうち、実際にどれだけが使われるのか、心配している", "c20", { word: "心配", size: 36 }),
      ],
    },
  },

  // ================================================================ placeholders (replaced chapter by chapter)
  { lines: ["d01", "d02", "d03", "d04", "d05", "d06", "d07", "d08", "d09", "d10", "d11", "d12", "d13", "d14", "d15", "d16", "d17", "d18", "d19", "d20"], scene: { chapter: "d", bg: "dark", items: [] } },
  { lines: ["e01", "e02", "e03", "e04", "e05", "e06", "e07", "e08", "e09", "e10", "e11", "e12", "e13", "e14", "e15", "e16", "e17", "e18", "e19", "e20"], scene: { chapter: "e", bg: "dark", items: [] } },
  { lines: ["f01", "f02", "f03", "f04", "f05", "f06", "f07", "f08", "f09", "f10", "f11", "f12", "f13", "f14", "f15", "f16", "f17"], scene: { chapter: "f", bg: "dark", items: [] } },
  { lines: ["g01", "g02", "g03", "g04", "g05", "g06", "g07", "g08", "g09", "g10", "g11", "g12", "g13", "g14"], scene: { chapter: "g", bg: "dark", items: [] } },
  { lines: ["h01", "h02", "h03", "h04", "h05", "h06", "h07", "h08", "h09", "h10", "h11", "h12", "h13", "h14", "h15", "h16", "h17", "h18", "h19", "h20", "h21", "h22", "h23", "h24", "h25"], scene: { chapter: "h", bg: "dark", items: [] } },
  { lines: ["i01", "i02", "i03", "i04", "i05", "i06", "i07", "i08", "i09", "i10", "i11", "i12", "i13", "i14", "i15", "i16", "i17"], scene: { chapter: "i", bg: "dark", items: [] } },
  { lines: ["j01", "j02", "j03", "j04", "j05", "j06", "j07", "j08", "j09", "j10", "j11", "j12", "j13", "j14", "j15", "j16", "j17", "j18", "j19"], overlay: { kind: "end" }, scene: { chapter: "j", bg: "dark", items: [] } },
];

// At a cut the old picture fades out while the new one fades in (20 frames). So that two
// text-heavy pictures never sit on top of each other, every item without its own `until`
// fades as the next shot's first line starts (scrims and veils stay with their photo).
BUFFETT_SHOTS.forEach((shot, i) => {
  const next = BUFFETT_SHOTS[i + 1];
  if (!shot.scene || !next) return;
  for (const it of shot.scene.items) {
    if (it.until === undefined && it.kind !== "scrim" && it.kind !== "veil") it.until = next.lines[0];
  }
});
