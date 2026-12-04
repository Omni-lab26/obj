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
  h: 120,
  text,
  sub,
  size: 42,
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
        { kind: "source", text: "バークシャーの発表（2006年6月25日）、Fortune（2006年7月10日）", cue: "b04" },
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

  // ================================================================ d 第3段 ずっと続く財団
  // d1 question (still): and foundations with no deadline?
  {
    lines: ["d01"],
    scene: {
      chapter: "d",
      bg: "photo",
      photo: "bf_vault_door.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.72 },
        { kind: "text", x: 140, y: 400, text: "期限をつけない財団は、\nどうなるのか。", size: 88, lineHeight: 1.35, type: true, scrim: true, cue: "d01" },
      ],
    },
  },

  // d2 home, first time: two foundations that are still going
  {
    lines: ["d02"],
    scene: {
      bg: "dark",
      items: [
        ...axis({ cue: "d02", delay: -4 }),
        ...lastingRows({ cue: "d02", word: "100年以上", delay: -12 }, { cue: "d02", word: "いまも" }),
        { kind: "text", x: yr(1968), y: ROW.carnegie - 86, text: "100年以上", size: 34, color: "brass", align: "center", cue: "d02", word: "100年以上", delay: 12 },
        { kind: "source", text: "カーネギー財団、フォード財団のサイト", cue: "d02" },
      ],
    },
  },

  // d3 Andrew Carnegie: libraries, then his 1889 sentence on dying rich
  {
    lines: ["d03", "d04", "d05"],
    scene: {
      bg: "dark",
      items: [
        { kind: "card", photo: "bf_carnegie_bryan.jpg", x: 110, y: 140, w: 640, h: 440, rotate: -3, caption: "カーネギー図書館（テキサス州）", cue: "d03" },
        { kind: "card", photo: "bf_carnegie_guthrie.jpg", x: 680, y: 250, w: 600, h: 430, rotate: 2, caption: "カーネギー図書館（オクラホマ州）", cue: "d03", delay: 10 },
        { kind: "card", photo: "bf_carnegie_edgartown.jpg", x: 1220, y: 150, w: 580, h: 420, rotate: -1.5, caption: "カーネギー図書館（マサチューセッツ州）", cue: "d03", delay: 20 },
        { kind: "lower", label: "アメリカの実業家", text: "アンドリュー・カーネギー", rule: 560, cue: "d03", word: "アンドリュー", until: "d04" },
        small(1100, 830, "カーネギーの寄付でできた図書館は\n世界で2,509館（うちアメリカ1,679館）", { cue: "d03", word: "財団", delay: 6, until: "d04" }),
        { kind: "veil", opacity: 0.62, cue: "d04" },
        {
          kind: "letter",
          x: 160,
          y: 150,
          w: 1130,
          size: 44,
          head: "1889年　カーネギーの文章「Wealth（富）」",
          text: "Of such as these the public verdict will then be: 'The man who dies thus rich dies disgraced.'",
          underline: "The man who dies thus rich dies disgraced.",
          sign: "アンドリュー・カーネギー",
          speed: 1.0,
          cue: "d04",
          word: "1889年",
        },
        ...translation(170, 640, "そういう人々について、世間の評決はこうなるだろう。\n『そのように富んだまま死ぬ者は、恥ずべき死を遂げる』", "d05", { size: 36 }),
        { kind: "source", text: "The North American Review（1889年）、カーネギー財団のサイト", cue: "d04" },
      ],
    },
  },

  // d4 he gave away about 90% while alive; in 1911 the foundation, meant to go on "in perpetuity"
  {
    lines: ["d06", "d07", "d08"],
    scene: {
      bg: "split",
      side: "left",
      width: 760,
      ground: "dark",
      photos: [
        { photo: "bf_carnegie_union_sc.jpg", motion: "in" },
        { photo: "bf_carnegie_atlanta_arch.jpg", motion: "out", cue: "d07", word: "1911年", delay: -10 },
      ],
      items: [
        { kind: "text", x: 880, y: 104, text: "生きているうちに配った", size: 44, cue: "d06", until: "d07" },
        {
          kind: "grid",
          x: 880,
          y: 190,
          cell: 44,
          gap: 8,
          cue: "d06",
          until: "d07",
          steps: [{ from: 0, n: 90, color: GIVE_DARK, cue: "d06", word: "約9割", stagger: 0.4 }],
        },
        { kind: "text", x: 1430, y: 220, text: "財産の約9割", size: 52, color: GIVE_DARK, cue: "d06", word: "約9割", delay: 20, until: "d07" },
        { kind: "text", x: 1430, y: 300, text: "約3億5,000万ドル", size: 36, cue: "d06", word: "約9割", delay: 26, until: "d07" },
        small(1432, 370, "1マス＝財産の1%", { cue: "d06", word: "約9割", delay: 30, until: "d07" }),
        { kind: "text", x: 880, y: 170, text: "1911年", size: 96, cue: "d07", word: "1911年" },
        { kind: "text", x: 886, y: 312, text: "財団をつくった", size: 56, cue: "d07", word: "財団" },
        small(888, 400, "カーネギー・コーポレーション・オブ・ニューヨーク\n（2026年6月から Andrew Carnegie Foundation の名前で活動）", { cue: "d07", word: "財団", delay: 10 }),
        {
          kind: "clip",
          x: 880,
          y: 540,
          w: 960,
          kicker: "カーネギー財団のサイト（寄付証書に書かれた意図）",
          text: "was for the foundation to carry out its philanthropic work in perpetuity",
          size: 38,
          color: "blue",
          mark: "in perpetuity",
          markDelay: 30,
          cue: "d08",
          word: "寄付証書",
        },
        ...translation(892, 800, "財団が、慈善の仕事を永遠に続けること", "d08", { word: "永遠", size: 36 }),
        { kind: "source", text: "米国立公園局、カーネギー財団のサイト", cue: "d06" },
      ],
    },
  },

  // d5 the rule for lasting ones too: pay out at least 5% a year
  {
    lines: ["d09", "d10"],
    scene: {
      bg: "split",
      side: "right",
      width: 760,
      ground: "dark",
      photo: "bf_cornerstone_1892.jpg",
      motion: "in",
      items: [
        { kind: "text", x: 120, y: 110, text: "続け方の決まり", size: 56, cue: "d09" },
        {
          kind: "grid",
          x: 120,
          y: 240,
          cell: 44,
          gap: 8,
          color: "blue",
          cue: "d09",
          word: "決まり",
          steps: [{ from: 0, n: 5, color: GIVE_DARK, cue: "d10", word: "5%", stagger: 2 }],
        },
        small(122, 770, "1マス＝資産の1%", { cue: "d09", word: "決まり", delay: 20 }),
        { kind: "text", x: 690, y: 250, text: "毎年、", size: 44, cue: "d10", word: "毎年" },
        { kind: "text", x: 690, y: 316, text: "資産の5%以上を", size: 48, color: GIVE_DARK, cue: "d10", word: "5%" },
        { kind: "text", x: 690, y: 386, text: "使う", size: 48, cue: "d10", word: "5%", delay: 8 },
        small(692, 480, "アメリカの民間の財団の決まり\n（内国歳入法4942条）", { cue: "d10", word: "決まり" }),
        small(692, 570, "使わなかった分には、30%の税", { cue: "d10", word: "決まり", delay: 10 }),
        { kind: "source", text: "米国内国歳入法 4942条", cue: "d10" },
      ],
    },
  },

  // d6 the Ford Foundation: careful stewardship keeps the mission alive
  {
    lines: ["d11"],
    scene: {
      bg: "photo",
      photo: "bf_ford_atrium.jpg",
      motion: "up",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.8 },
        kicker(146, 140, "フォード財団（1936年設立）", { cue: "d11", word: "フォード" }),
        {
          kind: "clip",
          x: 120,
          y: 210,
          w: 1200,
          kicker: "フォード財団「How our endowment works」　2012年9月10日",
          text: "Through careful stewardship of our endowment, we can keep our mission alive for years to come.",
          size: 40,
          color: "blue",
          mark: "keep our mission alive for years to come",
          markDelay: 30,
          cue: "d11",
          word: "フォード",
          delay: 6,
        },
        ...translation(132, 520, "基金を注意深く管理することで、使命を何年も先まで保てる", "d11", { word: "使命", size: 36 }),
      ],
    },
  },

  // d7 question (still): the trouble with lasting for ever?
  {
    lines: ["d12"],
    scene: {
      bg: "photo",
      photo: "bf_reading_room.jpg",
      motion: "still",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.6 },
        { kind: "text", x: 140, y: 660, text: "ずっと続くと、\n何が困るのか。", size: 84, lineHeight: 1.35, scrim: true, cue: "d12" },
      ],
    },
  },

  // d8 the purpose may blur — like a school rule nobody can explain
  {
    lines: ["d13", "d14"],
    scene: {
      bg: "photo",
      photo: "bf_long_corridor.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.75 },
        { kind: "text", x: 140, y: 200, text: "出した人がいなくなると、\nお金の目的が、ぼやけるかもしれない", size: 54, lineHeight: 1.4, scrim: true, cue: "d13", word: "出した人", until: "d14" },
        { kind: "text", x: 140, y: 200, text: "なぜそう決まっているのか、\n誰も説明できない校則", size: 60, lineHeight: 1.4, scrim: true, cue: "d14", word: "なぜ" },
      ],
    },
  },

  // d9 Buffett in 2006: not something run after his death by a staff that sets the agenda
  {
    lines: ["d15"],
    scene: {
      bg: "photo",
      photo: "bf_ledger_blur.jpg",
      motion: "right",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.6, size: 0.85 },
        {
          kind: "clip",
          x: 120,
          y: 150,
          w: 1300,
          kicker: "Fortune　2006年7月10日（バフェットの言葉）",
          text: "rather than setting up something to be run after your death by a bunch of old business cronies or a staff that eventually comes to dictate the agenda",
          size: 38,
          color: "brass",
          mark: "a staff that eventually comes to dictate the agenda",
          markDelay: 40,
          cue: "d15",
          word: "2006年",
        },
        ...translation(132, 520, "死後に、昔の仕事仲間の集まりや、\nいずれ方針を牛耳るようになる職員たちが運営する何かをつくるよりも", "d15", { word: "職員", size: 34 }),
      ],
    },
  },

  // d10 what a lasting foundation did: start-up money for Sesame Street (1968), with others
  {
    lines: ["d16", "d17", "d18"],
    scene: {
      bg: "photo",
      photo: "bf_old_tv.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.7 },
        kicker(146, 150, "カーネギー財団", { cue: "d16", word: "財団" }),
        { kind: "text", x: 140, y: 220, text: "1968年", size: 88, scrim: true, cue: "d17", word: "1968年" },
        { kind: "text", x: 140, y: 370, text: "「セサミストリート」の立ち上げ資金", size: 52, scrim: true, cue: "d17", word: "セサミ" },
        { kind: "text", x: 140, y: 460, text: "カーネギー財団が、100万ドル", size: 44, scrim: true, cue: "d17", word: "立ち上げ資金" },
        small(144, 560, "1968年、カーネギー財団、フォード財団、アメリカ連邦教育局が\n力を合わせて資金を出した（共同創設者ロイド・モリセットの文）", { cue: "d17", word: "立ち上げ資金", delay: 18 }),
        { kind: "source", text: "カーネギー財団のサイト、ロイド・モリセット（ジョーン・ガンツ・クーニー・センター、2019年12月10日）", cue: "d17" },
      ],
    },
  },

  // d11 the other side: the foundations' association will protect the right to exist for ever
  {
    lines: ["d19", "d20"],
    scene: {
      bg: "photo",
      photo: "bf_lighthouse_dusk.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.78 },
        { kind: "lower", label: "財団の業界団体 Council on Foundations 会長", text: "キャスリーン・エンライト", rule: 700, cue: "d19", word: "キャスリーン" },
        {
          kind: "clip",
          x: 120,
          y: 200,
          w: 1150,
          kicker: "Chronicle of Philanthropy への投書　2025年10月20日",
          text: "the Council will aggressively protect a foundation's right to exist in perpetuity.",
          size: 42,
          color: "blue",
          mark: "right to exist in perpetuity",
          markDelay: 30,
          cue: "d20",
        },
        ...translation(132, 470, "協議会は、財団が永遠に存在する権利を、断固として守る", "d20", { word: "永遠", size: 36 }),
      ],
    },
  },

  // ================================================================ e 第4段 使い切ったら何が残るか
  // e1 question (still)
  {
    lines: ["e01"],
    scene: {
      chapter: "e",
      bg: "photo",
      photo: "bf_stump_sapling.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.72 },
        { kind: "text", x: 140, y: 400, text: "期限を決めて使い切ったら、\n何が残るのか。", size: 84, lineHeight: 1.35, type: true, scrim: true, cue: "e01" },
      ],
    },
  },

  // e2 nearly 5,000 schools and the people who learned there; Julius Rosenwald
  {
    lines: ["e02", "e03", "e04"],
    scene: {
      bg: "photo",
      photo: "bf_rosenwald_classroom_light.jpg",
      motion: "in",
      dim: 0.15,
      items: [
        { kind: "scrim", side: "left", strength: 0.6, size: 0.7 },
        { kind: "text", x: 140, y: 170, text: "5,000近い学校と、", size: 72, scrim: true, cue: "e02", word: "5,000", until: "e03" },
        { kind: "text", x: 140, y: 270, text: "そこで学んだ人たち", size: 72, scrim: true, cue: "e02", word: "学んだ", until: "e03" },
        { kind: "lower", label: "アメリカの実業家（シアーズ・ローバックの経営者）", text: "ジュリアス・ローゼンウォルド", rule: 640, cue: "e03", word: "ジュリアス" },
        { kind: "text", x: 140, y: 170, text: "バフェットとほぼ同じことを、\n100年近く前に", size: 60, lineHeight: 1.4, scrim: true, cue: "e04", word: "同じこと" },
        { kind: "source", text: "米国立公園局「Julius Rosenwald」", cue: "e03" },
      ],
    },
  },

  // e3 1928: funds should not be held in perpetuity — to prevent control by the "dead hand"
  {
    lines: ["e05", "e06"],
    scene: {
      bg: "photo",
      photo: "bf_rosenwald_interior.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.6, size: 0.85 },
        {
          kind: "clip",
          x: 120,
          y: 140,
          w: 1300,
          kicker: "Jewish Daily Bulletin　1928年8月14日（ローゼンウォルドの声明）",
          text: "I believe that large gifts should not be restricted and that under no circumstances should funds be held in perpetuity.",
          size: 38,
          color: "brass",
          mark: "under no circumstances should funds be held in perpetuity",
          markDelay: 34,
          cue: "e05",
          word: "1928年",
          until: "e06",
        },
        ...translation(132, 430, "大口の寄付は、使い道を縛るべきではなく、\nいかなる場合も、基金を永久に保有すべきではないと考える", "e05", { word: "永遠", until: "e06", size: 34 }),
        {
          kind: "clip",
          x: 120,
          y: 200,
          w: 1000,
          kicker: "Jewish Daily Bulletin　1928年8月14日（ローゼンウォルドの声明）",
          text: "it prevents control by the 'dead hand'",
          size: 46,
          color: "brass",
          mark: "'dead hand'",
          markDelay: 20,
          cue: "e06",
        },
        ...translation(132, 450, "「死んだ手」による支配を防ぐ", "e06", { word: "死んだ人の手" }),
      ],
    },
  },

  // e4 home again: Rosenwald's fund really ended in 1948; the Gates Foundation will end at the end of 2045
  {
    lines: ["e07"],
    scene: {
      bg: "dark",
      items: [
        ...axis({ cue: "e07", delay: -4 }),
        ...lastingRows({ cue: "e07", delay: -4 }),
        ...rosenwaldRow({ cue: "e07", word: "彼の基金" }, { cue: "e07", word: "1948年" }),
        ...gatesRow({ cue: "e07", word: "終えた", delay: 12 }, { cue: "e07", word: "終えた", delay: 36 }),
        { kind: "source", text: "米国立公園局、" + GATES_SOURCE, cue: "e07", word: "終えた", delay: 12 },
      ],
    },
  },

  // e5 the schools: segregated South, 4,977 of them (big number 2 of 2)
  {
    lines: ["e08", "e09", "e10"],
    scene: {
      bg: "dark",
      items: [
        { kind: "card", photo: "bf_rosenwald_mayslick.jpg", x: 1000, y: 100, w: 620, h: 380, rotate: 2.5, caption: "ローゼンウォルド学校（ケンタッキー州）", cue: "e08" },
        { kind: "card", photo: "bf_rosenwald_stpauls.jpg", x: 1240, y: 500, w: 600, h: 380, rotate: -2, caption: "ローゼンウォルド学校（バージニア州）", cue: "e08", word: "黒人" },
        { kind: "card", photo: "bf_rosenwald_cadentown.jpg", x: 620, y: 590, w: 600, h: 360, rotate: 1.5, caption: "ローゼンウォルド学校（ケンタッキー州）", cue: "e09", delay: 10 },
        { kind: "text", x: 140, y: 200, text: "人種で学校が分けられていた南部の、", size: 40, cue: "e08", until: "e09" },
        { kind: "text", x: 140, y: 262, text: "黒人の子どもの学校", size: 64, cue: "e08", word: "黒人", until: "e09" },
        { kind: "text", x: 140, y: 230, text: "南部で", size: 48, cue: "e09" },
        { kind: "count", x: 140, y: 300, to: 4977, size: 150, suffix: "校", cue: "e09", word: "4,977", dur: 34 },
        kicker(146, 500, "ローゼンウォルド基金の公式記録", { cue: "e09", word: "4,977", delay: 20 }),
        small(146, 570, "1917〜1932年に建てられた\n学校・作業場・教員住宅を\n合わせると5,357棟", { cue: "e10" }),
        { kind: "source", text: "Aaronson・Mazumder（シカゴ連銀 WP 2009-26）、全米歴史保存トラスト", cue: "e09" },
      ],
    },
  },

  // e6 by 1928, about one in three rural Black children in the South attended
  {
    lines: ["e11"],
    scene: {
      bg: "dark",
      items: [
        kicker(146, 170, "1928年", { cue: "e11", word: "1928年" }),
        { kind: "text", x: 140, y: 230, text: "南部の農村の\n黒人の子どもの", size: 56, lineHeight: 1.35, cue: "e11", word: "南部" },
        { kind: "text", x: 140, y: 430, text: "約3人に1人", size: 88, cue: "e11", word: "約3人に1人" },
        { kind: "text", x: 144, y: 570, text: "がローゼンウォルド学校に通っていた", size: 40, cue: "e11", word: "通って" },
        { kind: "box", x: 1060, y: 380, w: 200, h: 200, radius: 100, color: "brass", cue: "e11", word: "約3人に1人" },
        { kind: "box", x: 1310, y: 380, w: 200, h: 200, radius: 100, outline: true, color: "brass", cue: "e11", word: "約3人に1人", delay: 5 },
        { kind: "box", x: 1560, y: 380, w: 200, h: 200, radius: 100, outline: true, color: "brass", cue: "e11", word: "約3人に1人", delay: 10 },
        { kind: "source", text: "全米歴史保存トラスト、NEH『Humanities』（2010年）", cue: "e11" },
      ],
    },
  },

  // e7 but the fund paid only about 15% of an average school; the rest, local people and government
  {
    lines: ["e12", "e13"],
    scene: {
      bg: "dark",
      items: [
        { kind: "text", x: 160, y: 190, text: "1校を建てる費用は、誰が出したか（平均）", size: 48, cue: "e12" },
        { kind: "bar", dir: "right", x: 160, y: 430, w: 100, h: 245, color: GIVE_DARK, grow: 20, cue: "e12", word: "15%" },
        { kind: "text", x: 160, y: 560, text: "ローゼンウォルド基金", size: 30, color: GIVE_DARK, cue: "e12", word: "15%", delay: 10 },
        { kind: "text", x: 160, y: 604, text: "約15%", size: 56, cue: "e12", word: "15%", delay: 14 },
        { kind: "bar", dir: "right", x: 405, y: 430, w: 100, h: 264, color: "brass", grow: 20, cue: "e13", word: "地元" },
        { kind: "text", x: 405, y: 300, text: "地元の黒人の人たち", size: 30, color: "brass", cue: "e13", word: "地元", delay: 8 },
        { kind: "text", x: 405, y: 342, text: "約16.5%", size: 44, cue: "e13", word: "地元", delay: 12 },
        { kind: "bar", dir: "right", x: 669, y: 430, w: 100, h: 66, color: "rgba(251,246,236,0.6)", grow: 12, cue: "e13", word: "地元", delay: 8 },
        { kind: "rule", from: [702, 536], to: [702, 568], color: FAINT, width: 2, cue: "e13", word: "地元", delay: 14 },
        { kind: "text", x: 600, y: 578, text: "地元の白人の人たち 約4%", size: 26, cue: "e13", word: "地元", delay: 14 },
        { kind: "bar", dir: "right", x: 735, y: 430, w: 100, h: 1025, color: "#7C8798", grow: 30, cue: "e13", word: "行政" },
        { kind: "text", x: 1100, y: 560, text: "行政（州・郡）", size: 30, cue: "e13", word: "行政", delay: 10 },
        { kind: "text", x: 1100, y: 604, text: "約64%", size: 56, cue: "e13", word: "行政", delay: 14 },
        small(160, 740, "1校あたりの平均の割合（4,932校の記録から番組が計算）。事業全体の総額ではない。\n資材・労働・土地の提供は入らない。", { cue: "e12", word: "1校", delay: 24 }),
        { kind: "source", text: "Aaronson・Mazumder（シカゴ連銀 WP 2009-26、表A1）", cue: "e12" },
      ],
    },
  },

  // e8 question (still): the trouble with spending it all?
  {
    lines: ["e14"],
    scene: {
      bg: "photo",
      photo: "bf_winter_trees.jpg",
      motion: "still",
      dim: 0.25,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.6 },
        { kind: "text", x: 140, y: 660, text: "使い切ると、\n何が困るのか。", size: 84, lineHeight: 1.35, scrim: true, cue: "e14" },
      ],
    },
  },

  // e9 no one left to look after them: closed with desegregation, left alone; about a tenth survive
  {
    lines: ["e15", "e16", "e17"],
    scene: {
      bg: "photo",
      photo: "bf_rosenwald_bigelow.jpg",
      motion: "in",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.75, size: 0.72 },
        { kind: "text", x: 140, y: 200, text: "終わったあと、\n見守る人がいなくなる", size: 60, lineHeight: 1.4, scrim: true, cue: "e15", word: "見守る", until: "e16" },
        { kind: "text", x: 140, y: 200, text: "1950年代からの人種統合で役目を終え、\n放っておかれた", size: 52, lineHeight: 1.4, scrim: true, cue: "e16", word: "人種統合", until: "e17" },
        { kind: "text", x: 140, y: 200, text: "いま残っているのは", size: 48, scrim: true, cue: "e17" },
        { kind: "text", x: 140, y: 270, text: "1割ほど", size: 96, scrim: true, cue: "e17", word: "1割" },
        small(146, 440, "推定10〜12%（5,357棟のうち）", { cue: "e17", word: "1割", delay: 10 }),
        small(146, 486, "2002年、全米歴史保存トラストが「最も危機にある歴史的場所11」に選んだ", { cue: "e17", word: "1割", delay: 20 }),
        { kind: "source", text: "米国立公園局、全米歴史保存トラスト", cue: "e16" },
      ],
    },
  },

  // e10 like a community hall with money to build, but no one to repair it
  {
    lines: ["e18"],
    scene: {
      bg: "photo",
      photo: "bf_open_door.jpg",
      motion: "in",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.55 },
        { kind: "text", x: 140, y: 700, text: "建てるお金はあったけれど、\n直す人がいない", size: 60, lineHeight: 1.4, scrim: true, cue: "e18", word: "建てる" },
      ],
    },
  },

  // e11 but the people who learned remain: over a year more schooling
  {
    lines: ["e19", "e20"],
    scene: {
      bg: "photo",
      photo: "bf_book_apple.jpg",
      motion: "left",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.72 },
        { kind: "text", x: 140, y: 220, text: "建物が残らなくても、\n学んだ人は残る", size: 64, lineHeight: 1.4, scrim: true, cue: "e19", until: "e20" },
        { kind: "text", x: 140, y: 250, text: "通えた子どもは、", size: 48, scrim: true, cue: "e20", word: "通えた" },
        { kind: "text", x: 140, y: 330, text: "1年以上長く学べた", size: 84, scrim: true, cue: "e20", word: "1年以上" },
        small(146, 470, "南部の農村の黒人の子ども。シカゴ連銀の経済学者\nアーロンソンとマズムダーの研究（2011年）", { cue: "e20", word: "1年以上", delay: 12 }),
        { kind: "source", text: "Aaronson・Mazumder（シカゴ連銀 WP 2009-26、2011年改訂）", cue: "e20" },
      ],
    },
  },

  // ================================================================ f 第5段 何を決めて、何を決めなかったか
  // f1 question (still), over Omaha
  {
    lines: ["f01"],
    scene: {
      chapter: "f",
      bg: "photo",
      photo: "bf_omaha_lake.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.75, size: 0.72 },
        { kind: "text", x: 140, y: 380, text: "何を決めて、\n何を決めなかったのか。", size: 88, lineHeight: 1.35, type: true, scrim: true, cue: "f01" },
      ],
    },
  },

  // f2 home: his own row — the shares handed over by the end of 2034, then a faint line.
  //    On top, the notes of what he decided; the fifth, what to spend it on, stays blank.
  {
    lines: ["f02", "f03", "f04", "f05"],
    scene: {
      bg: "dark",
      items: [
        ...axis({ cue: "f02", delay: -4 }),
        ...lastingRows({ cue: "f02", delay: -4 }),
        ...rosenwaldRow({ cue: "f02", delay: -4 }, { cue: "f02", delay: -4 }),
        ...gatesRow({ cue: "f02", delay: -4 }),
        ...buffettRow({ cue: "f02", word: "4つ" }, { cue: "f04", word: "いつまでに" }),
        note(NOTE_X[0], "誰が", "3人の子ども", { cue: "f03", word: "誰が" }),
        note(NOTE_X[1], "どうやって", "全員一致", { cue: "f03", word: "どうやって" }),
        note(NOTE_X[2], "いつまでに", "2034年末までに渡す", { cue: "f04", word: "いつまでに" }),
        note(NOTE_X[3], "見える形で", "公開の遺言", { cue: "f04", word: "見える形" }),
        { kind: "box", x: NOTE_X[4], y: 60, w: 290, h: 120, text: "何に使うか", sub: "（空欄）", size: 42, radius: 6, outline: true, dashed: true, color: "grey", cue: "f05", word: "何に使うか" },
        { kind: "source", text: "バフェットの発表（2026年7月14日）、" + GATES_SOURCE, cue: "f02" },
      ],
    },
  },

  // f3 who: three children, and three alternates, not ranked; all must agree; by the end of 2034
  {
    lines: ["f06", "f07"],
    scene: {
      bg: "photo",
      photo: "bf_nebraska_sky.jpg",
      motion: "in",
      dim: 0.55,
      items: [
        { kind: "text", x: 140, y: 250, text: "配る3人", size: 44, scrim: true, cue: "f06", word: "配るのは" },
        { kind: "box", x: 560, y: 160, w: 200, h: 200, radius: 100, outline: true, color: "brass", text: "スージー", size: 34, cue: "f06", word: "3人の子ども" },
        { kind: "box", x: 820, y: 160, w: 200, h: 200, radius: 100, outline: true, color: "brass", text: "ハワード", size: 34, cue: "f06", word: "3人の子ども", delay: 5 },
        { kind: "box", x: 1080, y: 160, w: 200, h: 200, radius: 100, outline: true, color: "brass", text: "ピーター", size: 34, cue: "f06", word: "3人の子ども", delay: 10 },
        { kind: "text", x: 140, y: 500, text: "代わりの3人\n（順位なし）", size: 36, lineHeight: 1.4, scrim: true, cue: "f06", word: "代わり" },
        { kind: "box", x: 580, y: 440, w: 160, h: 160, radius: 80, outline: true, dashed: true, color: "brass", text: "代わり", size: 28, cue: "f06", word: "代わり" },
        { kind: "box", x: 840, y: 440, w: 160, h: 160, radius: 80, outline: true, dashed: true, color: "brass", text: "代わり", size: 28, cue: "f06", word: "代わり", delay: 5 },
        { kind: "box", x: 1100, y: 440, w: 160, h: 160, radius: 80, outline: true, dashed: true, color: "brass", text: "代わり", size: 28, cue: "f06", word: "代わり", delay: 10 },
        { kind: "text", x: 140, y: 720, text: "決め方：全員一致", size: 50, scrim: true, cue: "f07", word: "全員一致" },
        { kind: "text", x: 140, y: 800, text: "期限：2034年末までに、財団へ渡す", size: 50, scrim: true, cue: "f07", word: "2034年" },
        { kind: "source", text: "バフェットの手紙（2023年11月21日、2025年11月10日）、バークシャーの発表（2026年12月1日）", cue: "f06" },
      ],
    },
  },

  // f4 in plain sight: no "imaginative" trusts, a simple will at the Douglas County Courthouse
  {
    lines: ["f08", "f09"],
    scene: {
      bg: "photo",
      photo: "bf_courthouse_omaha.jpg",
      motion: "right",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.62 },
        {
          kind: "letter",
          x: 120,
          y: 100,
          w: 1240,
          size: 36,
          head: "2023年11月21日の手紙",
          text: 'After my death, the disposition of my assets will be an open book – no "imaginative" trusts or foreign entities to avoid public scrutiny but rather a simple will available for inspection at the Douglas County Courthouse.',
          underline: "a simple will available for inspection at the Douglas County Courthouse",
          sign: "ウォーレン・バフェット",
          speed: 0.8,
          cue: "f08",
        },
        kicker(146, 640, "ダグラス郡の裁判所（オマハ）", { cue: "f09", word: "裁判所" }),
        ...translation(140, 700, "私の死後、資産の行き先はすべて公開される。\n人目を避けるための「独創的な」信託や、外国の法人は使わない。\nダグラス郡の裁判所で誰でも見られる、簡素な遺言があるだけだ。", "f08", { word: "外国", size: 30 }),
      ],
    },
  },

  // f5 on the other hand, how it is spent is barely tied down: the trust's charter will be broad
  {
    lines: ["f10", "f11", "f12"],
    scene: {
      bg: "photo",
      photo: "bf_forest_path.jpg",
      motion: "in",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.8 },
        { kind: "text", x: 140, y: 200, text: "使い道は、ほとんど縛っていない", size: 58, scrim: true, cue: "f10", word: "使い道", until: "f11" },
        {
          kind: "letter",
          x: 120,
          y: 110,
          w: 1100,
          size: 44,
          head: "2023年11月21日の手紙",
          text: "The trust's charter will be broad. Laws in respect to philanthropy will change from time to time...",
          underline: "will be broad",
          sign: "ウォーレン・バフェット",
          speed: 1.0,
          cue: "f11",
        },
        ...translation(130, 570, "信託の定款（決まり）は、幅広いものにする。", "f11", { word: "幅広く" }),
        { kind: "text", x: 130, y: 660, text: "慈善に関する法律は、時とともに変わる", size: 38, scrim: true, cue: "f12", word: "時とともに" },
      ],
    },
  },

  // f6 question (still): the trouble with leaving the use to them?
  {
    lines: ["f13"],
    scene: {
      bg: "photo",
      photo: "bf_snowy_field.jpg",
      motion: "still",
      dim: 0.2,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.6 },
        { kind: "text", x: 140, y: 660, text: "使い道を任せると、\n何が困るのか。", size: 84, lineHeight: 1.35, scrim: true, cue: "f13" },
      ],
    },
  },

  // f7 no stopping a use he wouldn't have chosen — like the school-trip snacks
  {
    lines: ["f14", "f15"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 160, y: 130, text: "父の考えと違う使い方をしても、\nもう止められない", size: 60, lineHeight: 1.4, cue: "f14", word: "父の考え" },
        kicker(166, 420, "たとえば、遠足のおやつ", { cue: "f15", light: true }),
        { kind: "box", x: 160, y: 490, w: 420, h: 200, outline: true, color: BRASS_PAPER, text: "金額", sub: "決める", size: 52, cue: "f15", word: "金額" },
        { kind: "box", x: 640, y: 490, w: 420, h: 200, outline: true, color: BRASS_PAPER, text: "日にち", sub: "決める", size: 52, cue: "f15", word: "日にち" },
        { kind: "box", x: 1120, y: 490, w: 420, h: 200, outline: true, dashed: true, color: "ink", text: "中身", sub: "子どもに任せる", size: 52, cue: "f15", word: "中身" },
      ],
    },
  },

  // f8 and he was content with that: "a decent job"
  {
    lines: ["f16", "f17"],
    scene: {
      bg: "photo",
      photo: "bf_autumn_porch_leaves.jpg",
      motion: "in",
      dim: 0.4,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.8 },
        {
          kind: "letter",
          x: 120,
          y: 120,
          w: 1060,
          size: 44,
          head: "2025年11月10日の手紙",
          text: "If my children simply do a decent job, they can be certain that their mother and I would be pleased.",
          underline: "a decent job",
          sign: "ウォーレン・バフェット",
          speed: 1.1,
          cue: "f16",
          word: "それでいい",
        },
        ...translation(130, 600, "子どもたちがまずまずの仕事をしてくれれば、\n母親も私も喜ぶと確信していい", "f17", { word: "まずまず" }),
      ],
    },
  },
  // ================================================================ g 第6段 日本では、お金は誰から誰へ
  // g1 the turn to Japan (question, still)
  {
    lines: ["g01", "g02"],
    scene: {
      chapter: "g",
      bg: "photo",
      photo: "bf_jp_tokyo_dusk.jpg",
      motion: "still",
      dim: 0.2,
      items: [
        { kind: "scrim", side: "top", strength: 0.6, size: 0.5 },
        { kind: "text", x: 140, y: 170, text: "ここまでは、25兆円の話", size: 48, color: FAINT, scrim: true, cue: "g01", until: "g02" },
        { kind: "text", x: 140, y: 170, text: "日本は、どうなのか。", size: 96, type: true, scrim: true, cue: "g02" },
      ],
    },
  },

  // g2 from whom to whom: mostly from older people to older people
  {
    lines: ["g03", "g04"],
    scene: {
      bg: "photo",
      photo: "bf_elderly_hands.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.7 },
        { kind: "text", x: 140, y: 200, text: "お金は、誰から誰へ", size: 64, scrim: true, cue: "g03", word: "誰から", until: "g04" },
        { kind: "text", x: 140, y: 200, text: "高齢の人から、\n高齢の人へ", size: 84, lineHeight: 1.4, scrim: true, cue: "g04", word: "高齢" },
      ],
    },
  },

  // g3 how much is inherited a year: about 46 trillion yen (an estimate)
  {
    lines: ["g05"],
    scene: {
      bg: "photo",
      photo: "bf_jp_tokyo_sprawl.jpg",
      motion: "out",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.6, size: 0.18 },
        { kind: "scrim", side: "left", strength: 0.75, size: 0.72 },
        kicker(146, 200, "日本総研の試算", { cue: "g05", word: "日本総研" }),
        { kind: "text", x: 140, y: 260, text: "相続されるお金は", size: 52, scrim: true, cue: "g05", word: "相続" },
        { kind: "text", x: 140, y: 340, text: "年に約46兆円", size: 84, scrim: true, cue: "g05", word: "約46兆円" },
        small(146, 500, "いまの水準の推計", { cue: "g05", word: "約46兆円", delay: 16 }),
        { kind: "source", text: "日本総研「多死社会で増加する相続をめぐる課題」（2024年3月）", cue: "g05" },
      ],
    },
  },

  // g4 both sides old: the givers (80+, about 7 in 10) and the receivers (60+, over half; spouses included)
  {
    lines: ["g06", "g07", "g08"],
    scene: {
      bg: "paper",
      items: [
        { kind: "text", x: 160, y: 110, text: "渡す側（亡くなった人）", size: 44, cue: "g06" },
        small(162, 176, "相続税の申告があった人のうち", { cue: "g06", word: "相続税", color: "soft" }),
        {
          kind: "grid",
          x: 160,
          y: 240,
          cell: 38,
          gap: 6,
          color: "#DCD4C4",
          stagger: 0.15,
          cue: "g06",
          steps: [{ from: 0, n: 72, color: "navy", cue: "g06", word: "約7割", stagger: 0.5 }],
        },
        { kind: "text", x: 160, y: 700, text: "80歳以上　約7割（71.6%）", size: 40, color: "navy", cue: "g06", word: "約7割", delay: 20 },
        small(162, 760, "2019年。30年前の1989年は38.9%", { cue: "g06", word: "約7割", delay: 30, color: "soft" }),
        { kind: "text", x: 1000, y: 110, text: "受け取る側（相続した人）", size: 44, cue: "g07" },
        {
          kind: "grid",
          x: 1000,
          y: 240,
          cell: 38,
          gap: 6,
          color: "#DCD4C4",
          stagger: 0.15,
          cue: "g07",
          steps: [{ from: 0, n: 52, color: "navy", cue: "g07", word: "半分以上", stagger: 0.5 }],
        },
        { kind: "text", x: 1000, y: 700, text: "60歳以上　半分以上（52.1%）", size: 40, color: "navy", cue: "g07", word: "60歳以上", delay: 10 },
        small(1002, 760, "2022年", { cue: "g07", word: "60歳以上", delay: 20, color: "soft" }),
        { kind: "text", x: 1000, y: 806, text: "配偶者も入っている", size: 36, cue: "g08", word: "配偶者" },
        small(162, 870, "1マス＝1%", { cue: "g06", word: "約7割", delay: 40, color: "soft" }),
        { kind: "source", text: "財務省の資料（政府税制調査会 2022年11月8日）、内閣府「令和6年度 年次経済財政報告」", cue: "g06" },
      ],
    },
  },

  // g5 question (still): so what's the trouble?
  {
    lines: ["g09"],
    scene: {
      bg: "photo",
      photo: "bf_jp_tokyo_bluehour.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.6 },
        { kind: "text", x: 140, y: 700, text: "それで困るのは、\n何なのか。", size: 84, lineHeight: 1.35, scrim: true, cue: "g09" },
      ],
    },
  },

  // g6 the money tends to sit unused: savings make up the biggest share for households aged 80+
  {
    lines: ["g10", "g11"],
    scene: {
      bg: "split",
      side: "left",
      width: 860,
      ground: "paper",
      photo: "bf_coin_stacks.jpg",
      motion: "in",
      focus: "60% 70%",
      items: [
        { kind: "text", x: 1000, y: 170, text: "お金が、使われずに\n眠りやすい", size: 64, lineHeight: 1.4, cue: "g10", word: "使われずに" },
        { kind: "text", x: 1000, y: 470, text: "「預貯金」の割合が\nいちばん高いのは", size: 44, lineHeight: 1.45, cue: "g11", word: "預貯金" },
        { kind: "text", x: 1000, y: 620, text: "80歳以上の世帯", size: 68, color: "navy", cue: "g11", word: "80歳以上" },
        { kind: "source", text: "総務省統計局「2024年全国家計構造調査」結果の要約（2026年8月28日）", cue: "g11" },
      ],
    },
  },

  // g7 like a baton going round the same generation
  {
    lines: ["g12"],
    scene: {
      bg: "photo",
      photo: "bf_relay_batons.jpg",
      motion: "left",
      dim: 0.3,
      items: [
        { kind: "scrim", side: "top", strength: 0.75, size: 0.5 },
        kicker(146, 150, "たとえば、リレーのバトン", { cue: "g12" }),
        { kind: "text", x: 140, y: 210, text: "若い走者に届く前に、\n同じ世代の中を回っている", size: 60, lineHeight: 1.4, scrim: true, cue: "g12", word: "若い走者" },
      ],
    },
  },

  // g8 the other side: for an elderly spouse it is money to live on; leaving it to family isn't wrong
  {
    lines: ["g13", "g14"],
    scene: {
      bg: "photo",
      photo: "bf_jp_temple_path.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.72 },
        { kind: "text", x: 140, y: 220, text: "高齢の配偶者には、\n暮らしを守る大事なお金", size: 60, lineHeight: 1.4, scrim: true, cue: "g13", word: "高齢の配偶者", until: "g14" },
        { kind: "text", x: 140, y: 220, text: "家族に残すのが、\n悪いわけではない", size: 60, lineHeight: 1.4, scrim: true, cue: "g14" },
      ],
    },
  },

  // ================================================================ h 第7段 日本で決めている人は
  // h1 question (still)
  {
    lines: ["h01"],
    scene: {
      chapter: "h",
      bg: "photo",
      photo: "bf_jp_station_platform.jpg",
      motion: "still",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.8, size: 0.75 },
        { kind: "text", x: 140, y: 380, text: "終わらせ方を決めている人は、\nどれくらいいるのか。", size: 80, lineHeight: 1.35, type: true, scrim: true, cue: "h01" },
      ],
    },
  },

  // h2 very few; the Nippon Foundation asked 2,000 people aged 60–79
  {
    lines: ["h02", "h03"],
    scene: {
      bg: "photo",
      photo: "bf_jp_hanko.jpg",
      motion: "in",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.7 },
        { kind: "text", x: 140, y: 200, text: "ごくわずか", size: 104, scrim: true, cue: "h02", word: "ごくわずか" },
        kicker(146, 400, "日本財団の調査（2022年11月）", { cue: "h03", word: "日本財団" }),
        { kind: "text", x: 140, y: 460, text: "60〜79歳の2,000人に聞いた", size: 48, scrim: true, cue: "h03", word: "60歳" },
      ],
    },
  },

  // h3 1,000 squares: 3.5% have made a will; 0.3% wrote a donation into it
  {
    lines: ["h04", "h05"],
    scene: {
      bg: "paper",
      items: [
        {
          kind: "grid",
          x: 160,
          y: 200,
          cols: 40,
          rows: 25,
          cell: 13,
          gap: 6,
          color: "#DCD4C4",
          stagger: 0.04,
          cue: "h04",
          steps: [
            { from: 0, n: 35, color: "ink", cue: "h04", word: "3.5%", stagger: 1 },
            { from: 0, n: 3, color: "green", cue: "h05", word: "0.3%", stagger: 4 },
          ],
        },
        small(162, 690, "1マス＝0.1%（60〜79歳の2,000人）", { cue: "h04", delay: 30, color: "soft" }),
        { kind: "text", x: 1010, y: 200, text: "遺言書を作っている", size: 44, cue: "h04", word: "遺言書" },
        { kind: "text", x: 1010, y: 262, text: "3.5%", size: 92, cue: "h04", word: "3.5%" },
        small(1014, 400, "公正証書1.5%＋自筆2.0%", { cue: "h04", word: "3.5%", delay: 20, color: "soft" }),
        { kind: "text", x: 1010, y: 500, text: "遺言に寄付を書いている", size: 44, color: "green", cue: "h05", word: "寄付" },
        { kind: "text", x: 1010, y: 562, text: "0.3%", size: 92, color: "green", cue: "h05", word: "0.3%" },
        small(1014, 700, "2,000人のうち約6人。誤差が大きい", { cue: "h05", word: "0.3%", delay: 20, color: "soft" }),
        { kind: "source", text: "日本財団「遺言・遺贈に関する意識・実態把握調査」（2023年1月）", cue: "h04" },
      ],
    },
  },

  // h4 question (still): and with no will?
  {
    lines: ["h06"],
    scene: {
      bg: "photo",
      photo: "bf_jp_autumn_village.jpg",
      motion: "still",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.85, size: 0.6 },
        { kind: "text", x: 140, y: 700, text: "遺言がないと、\nどうなるのか。", size: 84, lineHeight: 1.35, scrim: true, cue: "h06" },
      ],
    },
  },

  // h5 the steps: talk it through → family-court mediation (everyone must agree) → the judge decides
  {
    lines: ["h07", "h08", "h09", "h10"],
    scene: {
      bg: "split",
      side: "right",
      width: 700,
      ground: "dark",
      photo: "bf_jp_family_court.jpg",
      motion: "in",
      items: [
        { kind: "box", x: 160, y: 110, w: 560, h: 150, text: "話し合い", sub: "相続人どうし", size: 52, color: "cream", outline: true, cue: "h07", word: "話し合い" },
        { kind: "arrow", from: [440, 274], to: [440, 360], color: "cream", width: 3, cue: "h08" },
        { kind: "box", x: 160, y: 370, w: 560, h: 150, text: "家庭裁判所の調停", sub: "まとまらなければ", size: 52, color: "cream", outline: true, cue: "h08", word: "家庭裁判所" },
        { kind: "text", x: 760, y: 400, text: "全員が合意しないと、\n成立しない", size: 40, lineHeight: 1.4, color: "shu", cue: "h09", word: "全員" },
        { kind: "arrow", from: [440, 534], to: [440, 620], color: "cream", width: 3, cue: "h10" },
        { kind: "box", x: 160, y: 630, w: 560, h: 150, text: "審判", sub: "裁判官が決める", size: 52, color: "cream", outline: true, cue: "h10", word: "裁判官" },
        { kind: "source", text: "裁判所「遺産分割調停」、福岡家庭裁判所の説明書", cue: "h07" },
      ],
    },
  },

  // h6 question (still): what's wrong with needing everyone?
  {
    lines: ["h11"],
    scene: {
      bg: "photo",
      photo: "bf_jp_station_snow.jpg",
      motion: "still",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.72 },
        { kind: "text", x: 140, y: 400, text: "全員の合意が要ると、\n何がまずいのか。", size: 80, lineHeight: 1.35, scrim: true, cue: "h11" },
      ],
    },
  },

  // h7 one says no, one can't be reached: it stalls — the same as the three siblings' family home
  {
    lines: ["h12", "h13"],
    scene: {
      bg: "paper",
      items: [
        { kind: "box", x: 520, y: 170, w: 240, h: 240, radius: 120, outline: true, color: BRASS_PAPER, text: "賛成", size: 42, cue: "h12" },
        { kind: "box", x: 840, y: 170, w: 240, h: 240, radius: 120, outline: true, color: "shu", text: "反対", size: 42, cue: "h12", word: "反対" },
        { kind: "box", x: 1160, y: 170, w: 240, h: 240, radius: 120, outline: true, dashed: true, color: "soft", text: "連絡が\nつかない", size: 36, cue: "h12", word: "連絡" },
        { kind: "text", x: 960, y: 500, text: "なかなか前に進まない", size: 68, align: "center", cue: "h12", word: "なかなか" },
        { kind: "rule", from: [560, 670], to: [1360, 670], color: BRASS_PAPER, width: 2, cue: "h13" },
        { kind: "text", x: 960, y: 720, text: "最初の、3人きょうだいの実家と同じ", size: 52, align: "center", cue: "h13", word: "3人きょうだい" },
      ],
    },
  },

  // h8 Buffett chose unanimity as a way to say no; in Japan, undecided, it becomes a shackle
  {
    lines: ["h14", "h15"],
    scene: {
      bg: "split",
      side: "right",
      width: 820,
      ground: "dark",
      photo: "bf_jp_shutter_street.jpg",
      motion: "in",
      focus: "85% 50%",
      items: [
        kicker(166, 200, "バフェット", { cue: "h14" }),
        { kind: "text", x: 160, y: 250, text: "全員一致は、\n断るための道具", size: 60, lineHeight: 1.4, cue: "h14", word: "断る" },
        kicker(166, 540, "日本で、決めないでいると", { cue: "h15", word: "決めないで" }),
        { kind: "text", x: 160, y: 590, text: "全員一致が、\n足かせになる", size: 60, lineHeight: 1.4, cue: "h15", word: "足かせ" },
      ],
    },
  },

  // h9 for example, empty houses: about 6 in 10 were inherited; nearly 8 in 10 of those did nothing beforehand
  {
    lines: ["h16", "h17", "h18"],
    scene: {
      bg: "photo",
      photos: [
        { photo: "bf_jp_akiya.jpg", motion: "in" },
        { photo: "bf_jp_akiya_bamboo.jpg", motion: "in", cue: "h18", delay: -8 },
      ],
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.72 },
        { kind: "text", x: 140, y: 200, text: "たとえば、空き家", size: 72, scrim: true, cue: "h16", until: "h17" },
        { kind: "text", x: 140, y: 190, text: "空き家を持つ世帯の", size: 48, scrim: true, cue: "h17", word: "空き家", until: "h18" },
        { kind: "text", x: 140, y: 262, text: "約6割（57.9%）", size: 84, scrim: true, cue: "h17", word: "約6割", until: "h18" },
        { kind: "text", x: 140, y: 400, text: "は、相続で手に入れた", size: 48, scrim: true, cue: "h17", word: "相続", until: "h18" },
        { kind: "text", x: 140, y: 190, text: "そのうち", size: 48, scrim: true, cue: "h18" },
        { kind: "text", x: 140, y: 262, text: "8割近く（約77%）", size: 84, scrim: true, cue: "h18", word: "8割近く" },
        { kind: "text", x: 140, y: 400, text: "は、相続の前に\n特に対策をしていなかった", size: 48, lineHeight: 1.4, scrim: true, cue: "h18", word: "対策" },
        { kind: "source", text: "国土交通省「令和6年 空き家所有者実態調査」（2025年8月）", cue: "h17" },
      ],
    },
  },

  // h10 with no heir it goes to the state in the end: 2022–2025 fiscal years
  {
    lines: ["h19", "h20"],
    scene: {
      bg: "split",
      side: "right",
      width: 620,
      ground: "dark",
      photo: "bf_jp_mof.jpg",
      motion: "in",
      focus: "40% 50%",
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.6, size: 0.18 },
        { kind: "text", x: 140, y: 100, text: "相続人がいないと、\nお金は最後に国のものに", size: 52, lineHeight: 1.4, cue: "h19", word: "相続人" },
        small(142, 266, "項目名「相続人不存在により国庫に帰属した金銭等」", { cue: "h20", word: "最高裁" }),
        { kind: "rule", from: [180, 800], to: [1220, 800], color: FAINT, width: 2, cue: "h20" },
        { kind: "bar", x: 220, y: 800, w: 140, h: 250, color: "grey", label: "2022年度", value: "約770億円", cue: "h20", word: "最高裁" },
        { kind: "bar", x: 480, y: 800, w: 140, h: 332, color: "grey", label: "2023年度", value: "約1,021億円", cue: "h20", word: "最高裁", delay: 8 },
        { kind: "bar", x: 740, y: 800, w: 140, h: 420, color: "grey", label: "2024年度", value: "約1,292億円", cue: "h20", word: "最高裁", delay: 16 },
        { kind: "bar", x: 1000, y: 800, w: 140, h: 418, color: "grey", label: "2025年度", value: "約1,287億円", cue: "h20", word: "1,287" },
        { kind: "source", text: "最高裁判所「一般会計歳入予算概算見積書」令和6年度・令和9年度（決算額）", cue: "h20" },
      ],
    },
  },

  // h11 same year, 2023: bequest giving (as seen in inheritance-tax returns) vs money with nowhere to go
  {
    lines: ["h21", "h22", "h23"],
    scene: {
      bg: "dark",
      items: [
        kicker(166, 120, "2023年度", { cue: "h21" }),
        { kind: "text", x: 160, y: 190, text: "遺言などで寄付されたお金", size: 44, color: GIVE_DARK, cue: "h21", word: "遺言" },
        small(162, 252, "日本承継寄付協会のまとめ（相続税の申告で分かる分。国税庁のデータから）", { cue: "h21", word: "団体" }),
        { kind: "bar", dir: "right", x: 160, y: 310, w: 110, h: 693, color: GIVE_DARK, cue: "h21", word: "約643億円" },
        { kind: "text", x: 880, y: 330, text: "約643億円", size: 56, cue: "h21", word: "約643億円", delay: 14 },
        small(884, 400, "1,142件", { cue: "h21", word: "約643億円", delay: 20 }),
        { kind: "text", x: 160, y: 500, text: "相続人がいないまま、国に入ったお金", size: 44, cue: "h22" },
        small(162, 562, "最高裁判所の資料（決算額 約1,021億円）", { cue: "h22", word: "国" }),
        { kind: "bar", dir: "right", x: 160, y: 620, w: 110, h: 1100, color: "grey", cue: "h22", word: "1,000億円" },
        { kind: "bar", dir: "right", x: 853, y: 620, w: 110, h: 407, color: "orange", hatch: true, grow: 20, cue: "h23", word: "多かった" },
        { kind: "text", x: 1290, y: 640, text: "1,000億円超", size: 56, cue: "h22", word: "1,000億円", delay: 16 },
        { kind: "text", x: 160, y: 800, text: "寄付の全体ではない。比べられるのは、相続税の申告で分かる分だけ", size: 28, color: FAINT, cue: "h23", word: "相続税" },
        { kind: "source", text: "日本承継寄付協会（2026年1月26日）、最高裁判所「令和9年度 一般会計歳入予算概算見積書」", cue: "h21" },
      ],
    },
  },

  // h12 the other side: few families go as far as mediation; deciding together is a fine way to finish too
  {
    lines: ["h24", "h25"],
    scene: {
      bg: "photo",
      photo: "bf_jp_autumn_maple.jpg",
      motion: "in",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.8, size: 0.75 },
        { kind: "text", x: 140, y: 190, text: "分け方で調停までいく家族は、\nほんの一部", size: 56, lineHeight: 1.4, scrim: true, cue: "h24", word: "調停", until: "h25" },
        small(146, 370, "遺産分割の調停を新しく受けた件数　17,297件（2025年）\n2025年に亡くなった人　158万9,533人", { cue: "h24", word: "ほんの一部", until: "h25" }),
        { kind: "source", text: "最高裁判所「司法統計年報 令和7年 家事編」、厚生労働省「人口動態統計（確定数）」（2026年9月30日）", cue: "h24", until: "h25" },
        { kind: "text", x: 140, y: 190, text: "家族で話して決めるのも、\n立派な終わらせ方", size: 64, lineHeight: 1.4, scrim: true, cue: "h25", word: "家族" },
      ],
    },
  },
  // ================================================================ i 見立て
  // i1 question (still), then "from here on, my view"
  {
    lines: ["i01", "i02"],
    scene: {
      chapter: "i",
      bg: "photo",
      photo: "bf_calm_water.jpg",
      motion: "still",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.75, size: 0.7 },
        { kind: "text", x: 140, y: 330, text: "なぜ、こんなに\n決めないのか。", size: 92, lineHeight: 1.35, type: true, scrim: true, cue: "i01" },
        { kind: "text", x: 146, y: 640, text: "ここから先は、僕の見方です", size: 40, color: "brass", scrim: true, cue: "i02" },
      ],
    },
  },

  // i2 his own hint, 2021: the seldom-confessed instinct not to "let go"
  {
    lines: ["i03", "i04"],
    scene: {
      bg: "photo",
      photo: "bf_open_palm.jpg",
      motion: "in",
      dim: 0.6,
      items: [
        {
          kind: "letter",
          x: 120,
          y: 90,
          w: 1380,
          size: 34,
          head: "2021年6月23日　バフェットの声明",
          text: 'Deciding when to switch from building philanthropic-destined funds to depleting them involves a complicated calculation based on the nature of the assets involved, family matters, the seldom-confessed instinct to not "let go" and a host of other variables.',
          underline: 'the seldom-confessed instinct to not "let go"',
          sign: "ウォーレン・バフェット",
          speed: 0.6,
          cue: "i03",
          word: "2021年",
        },
        ...translation(130, 630, "慈善に回すお金を、ためる段階から減らす段階へ、いつ切り替えるか。\nそれは複雑な計算で、資産の性質、家族の事情、\nめったに口にされない「手放したくない」本能、ほか多くの要素がからむ。", "i04", { word: "手放したくない", size: 32 }),
      ],
    },
  },

  // i3 not stinginess, not coldness — a natural human feeling
  {
    lines: ["i05", "i06"],
    scene: {
      bg: "photo",
      photo: "bf_field_sunset.jpg",
      motion: "in",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.72 },
        { kind: "text", x: 140, y: 240, text: "ケチだからでも、\n冷たいからでもない", size: 68, lineHeight: 1.4, scrim: true, cue: "i05", word: "ケチ", until: "i06" },
        { kind: "text", x: 140, y: 240, text: "人として、\n自然な気持ち", size: 76, lineHeight: 1.4, scrim: true, cue: "i06", word: "自然な" },
      ],
    },
  },

  // i4 home, pulled back: not the 25 trillion — the split is what can be copied
  {
    lines: ["i07", "i08", "i09", "i10"],
    scene: {
      bg: "dark",
      moves: [
        { x: 1340, y: 660, s: 1.7, dur: 1 },
        { cue: "i07", delay: 80, x: 960, y: 540, s: 1, dur: 72 },
      ],
      items: [
        ...axis({ cue: "i07", delay: -20 }),
        ...lastingRows({ cue: "i07", delay: -20 }),
        ...rosenwaldRow({ cue: "i07", delay: -20 }, { cue: "i07", delay: -20 }),
        ...gatesRow({ cue: "i07", delay: -20 }),
        ...buffettRow({ cue: "i07", delay: -20 }),
        { kind: "text", x: 175, y: 70, text: "25兆円という金額", size: 60, fixed: true, cue: "i07", word: "25兆円", until: "i08" },
        { kind: "rule", from: [160, 112], to: [690, 104], color: "shu", width: 8, draw: 14, fixed: true, cue: "i07", word: "ありません", until: "i08" },
        { ...note(NOTE_X[0], "誰が", "3人の子ども", { cue: "i08", word: "誰が" }), fixed: true },
        { ...note(NOTE_X[1], "いつまでに", "2034年末までに渡す", { cue: "i08", word: "いつまでに" }), fixed: true },
        { ...note(NOTE_X[2], "見える形で", "公開の遺言", { cue: "i08", word: "見える形" }), fixed: true },
        { kind: "box", x: 1210, y: 60, w: 610, h: 120, text: "使い道は、", sub: "生きている人に任せる", size: 42, radius: 6, outline: true, dashed: true, color: "grey", fixed: true, cue: "i09", word: "使い道" },
        { kind: "ring", x: 640, y: 120, w: 1070, h: 200, color: "yellow", width: 4, draw: 24, fixed: true, cue: "i10", word: "分け方" },
        { kind: "source", text: "バフェットの発表（2026年7月14日）、" + GATES_SOURCE, fixed: true, cue: "i07" },
      ],
    },
  },

  // i5 "only for the rich?" — about 8 in 10 of the settled cases had an estate of 50 million yen or less
  {
    lines: ["i11", "i12", "i13"],
    scene: {
      bg: "split",
      side: "left",
      width: 760,
      ground: "paper",
      photo: "bf_jp_suburb_rows.jpg",
      motion: "in",
      items: [
        { kind: "text", x: 880, y: 300, text: "それって、\nお金持ちの話でしょう？", size: 64, lineHeight: 1.4, cue: "i11", word: "お金持ち", until: "i12" },
        { kind: "text", x: 880, y: 96, text: "家庭裁判所で分け方が決まった事件\n（認容・調停成立 8,399件）のうち", size: 36, lineHeight: 1.45, cue: "i12", word: "家庭裁判所" },
        {
          kind: "grid",
          x: 880,
          y: 250,
          cell: 40,
          gap: 6,
          color: "#DCD4C4",
          stagger: 0.15,
          cue: "i12",
          word: "家庭裁判所",
          steps: [{ from: 0, n: 78, color: "ink", cue: "i12", word: "約8割", stagger: 0.5 }],
        },
        small(882, 724, "1マス＝1%（2025年）", { cue: "i12", word: "約8割", delay: 30, color: "soft" }),
        { kind: "text", x: 1380, y: 300, text: "遺産5,000万円以下", size: 40, cue: "i12", word: "5,000万円" },
        { kind: "text", x: 1380, y: 360, text: "約8割", size: 92, cue: "i12", word: "約8割" },
        small(1384, 500, "77.5%", { cue: "i12", word: "約8割", delay: 16, color: "soft", size: 30 }),
        { kind: "text", x: 880, y: 800, text: "もめるのは、お金持ちの家だけではない", size: 48, cue: "i13" },
        { kind: "source", text: "最高裁判所「司法統計年報 令和7年 家事編」第53表", cue: "i12" },
      ],
    },
  },

  // i6 the Legal Affairs Bureau keeps a handwritten will for 3,900 yen
  {
    lines: ["i14"],
    scene: {
      bg: "photo",
      photo: "bf_jp_houmukyoku.jpg",
      motion: "right",
      dim: 0.45,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.85, size: 0.75 },
        kicker(146, 180, "法務局の自筆証書遺言書保管制度（2020年7月10日から）", { cue: "i14", word: "法務局" }),
        { kind: "text", x: 140, y: 240, text: "自分で書いた遺言を、\n法務局に預けられる", size: 60, lineHeight: 1.4, scrim: true, cue: "i14", word: "自分で書いた" },
        { kind: "text", x: 140, y: 440, text: "1件 3,900円", size: 80, scrim: true, cue: "i14", word: "3,900円" },
        { kind: "source", text: "法務省（熊本地方法務局「自筆証書遺言書保管制度について」）", cue: "i14" },
      ],
    },
  },

  // i7 not "giving is noble", not "leaving it to family is wrong"
  {
    lines: ["i15"],
    scene: {
      bg: "photo",
      photo: "bf_jp_paddy_apartments.jpg",
      motion: "left",
      dim: 0.4,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.8, size: 0.72 },
        { kind: "text", x: 140, y: 220, text: "寄付がえらい", size: 72, scrim: true, cue: "i15", word: "寄付" },
        { kind: "rule", from: [124, 272], to: [590, 262], color: "shu", width: 8, draw: 12, cue: "i15", word: "寄付", delay: 14 },
        { kind: "text", x: 140, y: 350, text: "家族に残すのが悪い", size: 72, scrim: true, cue: "i15", word: "家族" },
        { kind: "rule", from: [124, 402], to: [800, 392], color: "shu", width: 8, draw: 12, cue: "i15", word: "家族", delay: 14 },
        { kind: "text", x: 146, y: 500, text: "という話ではない", size: 48, scrim: true, cue: "i15", word: "話ではありません" },
      ],
    },
  },

  // i8 what worries me: money and houses drifting on with no ending decided
  {
    lines: ["i16", "i17"],
    scene: {
      bg: "photo",
      photo: "bf_missouri_bridge.jpg",
      motion: "right",
      dim: 0.3,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.6 },
        { kind: "text", x: 140, y: 640, text: "終わらせ方を決めないまま、\nお金や家が流れていく", size: 68, lineHeight: 1.4, scrim: true, cue: "i16", word: "終わらせ方" },
      ],
    },
  },

  // ================================================================ j 締め
  // j1 back to the first question
  {
    lines: ["j01", "j02", "j03"],
    scene: {
      chapter: "j",
      bg: "photo",
      photo: "bf_dusk_sky.jpg",
      motion: "still",
      dim: 0.25,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.7 },
        kicker(146, 260, "最初の問いに戻る", { cue: "j01" }),
        { kind: "text", x: 140, y: 320, text: "約25兆円は、\nどこへ行くのか。", size: 92, lineHeight: 1.35, type: true, scrim: true, cue: "j02" },
        { kind: "text", x: 146, y: 620, text: "寄付、だけではなかった", size: 56, color: GIVE_DARK, scrim: true, cue: "j03", word: "寄付" },
      ],
    },
  },

  // j2 he decided who, by when, in plain sight — and left the use to his living children
  {
    lines: ["j04", "j05"],
    scene: {
      bg: "photo",
      photo: "bf_nebraska_straightroad.jpg",
      motion: "in",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "top", strength: 0.6, size: 0.45 },
        note(NOTE_X[0], "誰が", "3人の子ども", { cue: "j04", word: "誰が" }, 160),
        note(NOTE_X[1], "いつまでに", "2034年末までに渡す", { cue: "j04", word: "いつまでに" }, 160),
        note(NOTE_X[2], "見える形で", "公開の遺言", { cue: "j04", word: "見える形" }, 160),
        { kind: "box", x: NOTE_X[3], y: 160, w: 610, h: 120, text: "使い道は、", sub: "生きている子どもたちに任せた", size: 42, radius: 6, outline: true, dashed: true, color: "cream", cue: "j05", word: "使い道" },
      ],
    },
  },

  // j3 the 2024 letter: enough to do anything, not enough to do nothing
  {
    lines: ["j06", "j07", "j08"],
    scene: {
      bg: "split",
      side: "right",
      width: 680,
      photo: "bf_public_garden.jpg",
      motion: "left",
      items: [
        {
          kind: "letter",
          x: 130,
          y: 100,
          w: 1000,
          size: 42,
          head: "2024年11月25日の手紙",
          text: "hugely wealthy parents should leave their children enough so they can do anything but not enough that they can do nothing",
          sign: "ウォーレン・バフェット",
          cue: "j06",
          word: "2024年",
        },
        { kind: "text", x: 130, y: 600, text: "番組の訳", font: "sans", size: 21, weight: 700, tracking: 0.2, color: BRASS_PAPER, cue: "j07" },
        { kind: "text", x: 130, y: 634, text: "莫大な富を持つ親は、子どもに、", size: 42, cue: "j07" },
        { kind: "mark", x: 128, y: 741, w: 336, h: 22, cue: "j07", word: "何でも", delay: 2 },
        { kind: "text", x: 130, y: 706, text: "何でもできるだけのお金は、残すべきだ。", size: 42, cue: "j07", delay: 4 },
        { kind: "mark", x: 254, y: 813, w: 840, h: 22, cue: "j08", word: "何もしなくていい", delay: 2 },
        { kind: "text", x: 130, y: 778, text: "でも、何もしなくていいほどは、残すべきではない。", size: 42, cue: "j08" },
      ],
    },
  },

  // j4 and: have your children read your will before you sign it
  {
    lines: ["j09"],
    scene: {
      bg: "photo",
      photo: "bf_wax_seal.jpg",
      motion: "out",
      focus: "50% 0%",
      dim: 0.2,
      items: [
        { kind: "scrim", side: "top", strength: 0.6, size: 0.55 },
        {
          kind: "letter",
          x: 160,
          y: 90,
          w: 1100,
          size: 44,
          head: "2024年11月25日の手紙",
          text: "When your children are mature, have them read your will before you sign it.",
          underline: "have them read your will before you sign it",
          sign: "ウォーレン・バフェット",
          speed: 0.9,
          cue: "j09",
        },
        ...translation(170, 470, "子どもが成人したら、遺言に署名する前に読ませなさい。", "j09", { word: "遺言", size: 38 }),
      ],
    },
  },

  // j5 back to the first letter (11/16), the one Abel called his last Thanksgiving message
  {
    lines: ["j10", "j11"],
    scene: {
      bg: "photo",
      photo: "bf_pen_blank_paper.jpg",
      motion: "in",
      dim: 0.45,
      items: [
        { kind: "scrim", side: "left", strength: 0.55, size: 0.75 },
        { ...THANKSGIVING, cue: "j10", speed: 0.5, until: "j11" },
        ...translation(160, 620, THANKSGIVING_JA, "j10", { word: "メッセージ", delay: 20, size: 36, until: "j11" }),
        {
          kind: "clip",
          x: 140,
          y: 200,
          w: 1200,
          kicker: "バークシャー・ハサウェイ CEO グレッグ・エイベルの追悼文　2026年12月1日",
          text: "In his last Thanksgiving message, Warren chose to emphasize just one thought: kindness",
          size: 44,
          color: "brass",
          mark: "kindness",
          markDelay: 40,
          cue: "j11",
          word: "エイベル",
        },
        ...translation(152, 500, "最後の感謝祭のメッセージで、ウォーレンは\nただ一つの考えを強調することを選んだ。親切だ", "j11", { word: "最後の", size: 36 }),
      ],
    },
  },

  // j6 the kindness passage: it compounds, at a better rate than anything Charlie and I ever bought
  {
    lines: ["j12", "j13", "j14", "j15"],
    scene: {
      bg: "paper",
      items: [
        {
          kind: "letter",
          x: 160,
          y: 90,
          w: 1200,
          size: 42,
          head: "2026年11月16日　感謝祭のメッセージ",
          text: "Last Thanksgiving I wrote that kindness is costless but also priceless. A year later, I would only add that it compounds, and at a better rate than anything Charlie and I ever bought.",
          underline: "it compounds, and at a better rate than anything Charlie and I ever bought",
          sign: "ウォーレン・バフェット",
          speed: 0.45,
          cue: "j12",
        },
        { kind: "text", x: 170, y: 626, text: "番組の訳", font: "sans", size: 21, weight: 700, tracking: 0.2, color: BRASS_PAPER, cue: "j13" },
        { kind: "text", x: 170, y: 660, text: "去年の感謝祭に、親切はお金がかからないが、値がつけられないほど尊いと書いた。", size: 34, cue: "j13" },
        { kind: "text", x: 170, y: 716, text: "1年たって付け加えるなら、親切は複利で増える。", size: 40, cue: "j13", word: "複利" },
        { kind: "text", x: 170, y: 778, text: "チャーリーと私が買ったどんなものより、高い利回りで。", size: 40, cue: "j14", word: "チャーリー" },
        { kind: "text", x: 170, y: 890, text: "終わらせ方を決めた人が、最後の感謝祭のメッセージで選んだのは、親切の話", size: 40, color: BRASS_PAPER, cue: "j15", word: "親切" },
      ],
    },
  },

  // j7 many learn how to make money; few think about how to end it (the 1863 letter is texture only)
  {
    lines: ["j16"],
    scene: {
      bg: "paper",
      photo: "bf_jp_old_letter.jpg",
      wash: 0.9,
      items: [
        { kind: "text", x: 160, y: 300, text: "稼ぎ方を学ぶ人は多い", size: 54, color: "soft", cue: "j16", word: "稼ぎ方" },
        { kind: "text", x: 156, y: 430, text: "終わらせ方を考える人は、少ない", size: 84, cue: "j16", word: "終わらせ方" },
      ],
    },
  },

  // j8 two questions for you (still)
  {
    lines: ["j17", "j18"],
    scene: {
      bg: "photo",
      photo: "bf_missouri_ice.jpg",
      motion: "still",
      dim: 0.35,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.8, size: 0.62 },
        { kind: "text", x: 140, y: 640, text: "あなたなら、子どもに残すお金の線を、\nどこに引きますか。", size: 72, lineHeight: 1.4, type: true, scrim: true, cue: "j17", until: "j18" },
        { kind: "text", x: 140, y: 640, text: "自分のお金の終わり方を、\n誰と話しておきますか。", size: 72, lineHeight: 1.4, type: true, scrim: true, cue: "j18" },
      ],
    },
  },

  // j9 the first letter card again, then the end card
  {
    lines: ["j19"],
    overlay: { kind: "end" },
    scene: {
      bg: "dark",
      items: [
        { ...THANKSGIVING, x: 440, y: 70, w: 1040, size: 40, cue: "j19", speed: 0.3 },
      ],
    },
  },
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
