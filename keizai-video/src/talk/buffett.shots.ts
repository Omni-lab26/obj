import type { Item } from "./Scene";
import { Shot } from "./shots";

// Episode "buffett": how Buffett designed his fortune to end (5-minute trial).
// Photo-led scenes (Scene.tsx). The house motif is the letter: Buffett's own sentences
// typed on a sheet, with the programme's Japanese line under it.
// Facts on screen come only from research/buffett/R1, R2 and FACTCHECK-buffett.md.
//   node scripts/talk_stills.mjs buffett out/buffett-stills 0.5 <frames…>
//
// Colours, one per meaning for the whole video:
//   green  寄付・財団へ渡す・使い切る      blue   ずっと残す（永続）
//   shu    打ち消し・期限・注意（丸）     yellow マーカー
//   orange hatch  差（アメリカとの差）     navy   日本の受け取る人（60歳以上）
//   brass  house accent: rules, small labels, the 「番組の訳」 label

const GIVE_DARK = "#5DB487"; // green, a shade lighter on dark grounds and photos
const FURUSATO = "#9CCBAE"; // ふるさと納税: part of giving, a lighter green
const BRASS_PAPER = "#8C6A2C"; // brass label on paper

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

// ---------------------------------------------------------------- home: the foundations timeline
// The same chart returns three times (c05, c16–c17, c19), each time with more on it.
// solid = what happened, dashed = planned or still going, shu tick = the end.

const TX = 410; // 1900 on the axis
const TW = 1330; // 1900 → 2050
const yr = (y: number) => TX + ((y - 1900) / 150) * TW;
const AXIS = 850;
const ROW = { carnegie: 330, rockefeller: 430, rosenwald: 530, gates: 630, buffett: 730 };
const NOW = yr(2026);

type When = { cue?: string; word?: string; delay?: number };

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
  { kind: "rule", from: [NOW, 268], to: [NOW, AXIS - 12], color: "brass", width: 2, dashed: true, ...at, delay: (at.delay ?? 0) + 8 },
  { kind: "text", x: NOW, y: 206, text: "今", size: 36, color: "brass", align: "center", ...at, delay: (at.delay ?? 0) + 12 },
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

/** Founded in `from`, still going: a solid blue bar to now, then a dashed arrow on. */
const lasting = (row: number, name: string, from: number, at: When, arrowAt: When): Item[] => [
  rowName(row, name, at),
  { kind: "bar", dir: "right", x: yr(from), y: row - 13, w: 26, h: NOW - yr(from), color: "blue", ...at, delay: (at.delay ?? 0) + 4 },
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

const rosenwaldRow = (at: When): Item[] => [
  rowName(ROW.rosenwald, "ローゼンウォルド", at),
  { kind: "bar", dir: "right", x: yr(1917), y: ROW.rosenwald - 13, w: 26, h: yr(1948) - yr(1917), color: GIVE_DARK, ...at, delay: (at.delay ?? 0) + 4 },
  stop(yr(1948), ROW.rosenwald, { ...at, delay: (at.delay ?? 0) + 26 }),
  { kind: "text", x: yr(1948) + 20, y: ROW.rosenwald - 22, text: "1948年に終えた", size: 30, ...at, delay: (at.delay ?? 0) + 30 },
];

const gatesRow = (at: When, endAt: When): Item[] => [
  rowName(ROW.gates, "ゲイツ", at),
  { kind: "bar", dir: "right", x: yr(2000), y: ROW.gates - 13, w: 26, h: NOW - yr(2000), color: GIVE_DARK, ...at, delay: (at.delay ?? 0) + 4 },
  { kind: "rule", from: [NOW + 8, ROW.gates], to: [yr(2046), ROW.gates], color: GIVE_DARK, width: 6, dashed: true, draw: 24, ...at },
  stop(yr(2046), ROW.gates, endAt),
  { kind: "text", x: yr(2036), y: ROW.gates - 76, text: "2045年末で終える", size: 30, align: "center", ...endAt, delay: (endAt.delay ?? 0) + 4 },
];

const buffettRow = (at: When, endAt: When): Item[] => [
  rowName(ROW.buffett, "バフェット", at),
  { kind: "rule", from: [yr(2026.54), ROW.buffett], to: [yr(2035), ROW.buffett], color: GIVE_DARK, width: 6, dashed: true, draw: 18, ...at, delay: (at.delay ?? 0) + 6 },
  stop(yr(2035), ROW.buffett, endAt),
  { kind: "rule", from: [yr(2035) + 12, ROW.buffett], to: [yr(2042), ROW.buffett], color: "grey", width: 3, dashed: true, draw: 14, ...endAt, delay: (endAt.delay ?? 0) + 14 },
  { kind: "text", x: yr(2031), y: ROW.buffett + 30, text: "2034年末までに財団へ", size: 30, align: "center", ...endAt, delay: (endAt.delay ?? 0) + 4 },
];

/** The two lasting foundations with their "今も続く" label, all at once. */
const lastingRows = (at: When): Item[] => [
  ...lasting(ROW.carnegie, "カーネギー", 1911, at, at),
  ...lasting(ROW.rockefeller, "ロックフェラー", 1913, { ...at, delay: (at.delay ?? 0) + 4 }, at),
  { kind: "text", x: yr(2042) + 16, y: (ROW.carnegie + ROW.rockefeller) / 2 - 22, text: "今も続く", size: 30, color: "blue", ...at, delay: (at.delay ?? 0) + 16 },
];

// ---------------------------------------------------------------- the 100-square box (home of section b and d)

const GRID = { cell: 50, gap: 10 };

/** A light shade along the top, so the photo credit (top right) reads on a bright sky. */
const creditShade: Item = { kind: "scrim", side: "top", strength: 0.5, size: 0.16 };

export const BUFFETT_SHOTS: Shot[] = [
  // 1 つかみ: a sealed envelope. The date is typed (the only typed line besides the questions).
  {
    lines: ["a01", "a02"],
    scene: {
      bg: "photo",
      photo: "bf_wax_seal.jpg",
      motion: "in",
      items: [
        { kind: "scrim", side: "top", strength: 0.55, size: 0.45 },
        { kind: "text", x: 140, y: 150, text: "2026年12月1日（アメリカ時間）", size: 62, type: true, scrim: true, cue: "a01" },
        { kind: "lower", label: "バークシャー・ハサウェイ 名誉会長", text: "ウォーレン・バフェット（96歳）", rule: 520, cue: "a02", word: "ウォーレン" },
      ],
    },
  },

  // 2 the announcement: a candle beside the company's words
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

  // 3 the fortune, then how it was made — and that part is crossed out
  {
    lines: ["a05", "a06", "a07"],
    scene: {
      bg: "photo",
      photo: "bf_nyse_facade.jpg",
      motion: "left",
      dim: 0.2,
      items: [
        { kind: "scrim", side: "left", strength: 0.85, size: 0.72 },
        { kind: "text", x: 146, y: 300, text: "フォーブスの推計", font: "sans", size: 28, weight: 700, tracking: 0.16, color: "brass", cue: "a05", word: "フォーブス", until: "a06" },
        { kind: "text", x: 140, y: 420, text: "約", size: 76, cue: "a05", word: "約25兆円", until: "a06" },
        { kind: "count", x: 226, y: 340, to: 25, size: 170, suffix: "兆円", cue: "a05", word: "約25兆円", dur: 30, until: "a06" },
        { kind: "text", x: 146, y: 580, text: "1,575億ドル（亡くなった時点）", size: 36, cue: "a05", word: "約25兆円", delay: 20, until: "a06" },
        { kind: "text", x: 148, y: 640, text: "1ドル＝約160円で換算（2026年12月1日の相場）", font: "sans", size: 22, weight: 500, cue: "a05", word: "約25兆円", delay: 26, until: "a06" },
        { kind: "veil", opacity: 0.45, cue: "a06" },
        {
          kind: "collage",
          x: 880,
          y: 150,
          w: 920,
          h: 780,
          cue: "a06",
          photos: [
            { photo: "bf_ticker_apparatus.jpg", cue: "a06", motion: "in" },
            { photo: "bf_wallst_sign.jpg", cue: "a06", word: "投資の神様", motion: "left", focus: "60% 50%" },
          ],
        },
        { kind: "text", x: 140, y: 380, text: "投資の神様の", size: 54, cue: "a06", word: "投資の神様" },
        { kind: "text", x: 136, y: 460, text: "稼ぎ方", size: 140, cue: "a06", word: "稼ぎ方" },
        { kind: "veil", opacity: 0.3, cue: "a07", word: "飛ばし", delay: 4 },
        { kind: "rule", from: [118, 566], to: [600, 548], color: "shu", width: 9, draw: 14, cue: "a07", word: "飛ばし" },
      ],
    },
  },

  // 4 the other half: how money is made to end. The title, once.
  {
    lines: ["a08", "a09"],
    scene: {
      bg: "paper",
      items: [
        { kind: "card", photo: "bf_inkwell_desk.jpg", x: 1210, y: 250, w: 580, h: 410, rotate: 3, motion: "in", cue: "a08" },
        { kind: "text", x: 170, y: 300, text: "バフェットは、", size: 60, reveal: true, cue: "a09", word: "バフェット" },
        { kind: "text", x: 164, y: 392, text: "お金の終わらせ方", size: 112, cue: "a08", word: "終わらせ方" },
        { kind: "text", x: 164, y: 560, text: "まで決めていた", size: 112, reveal: true, cue: "a09", word: "終わり方" },
        { kind: "rule", from: [172, 760], to: [720, 760], color: BRASS_PAPER, width: 2, cue: "a09", word: "決めていた" },
      ],
    },
  },

  // 5 home of section b: the fortune as 100 squares, nearly all of it going to giving; his 2010 letter
  {
    lines: ["b01", "b02", "b03", "b04"],
    scene: {
      bg: "split",
      side: "left",
      width: 820,
      photo: "bf_fountain_pen.jpg",
      motion: "right",
      dim: 0.42,
      items: [
        { kind: "text", x: 1060, y: 120, text: "約25兆円", size: 60, cue: "b01", word: "約25兆円" },
        {
          kind: "grid",
          x: 1060,
          y: 226,
          ...GRID,
          cue: "b01",
          word: "約25兆円",
          delay: 6,
          steps: [{ list: Array.from({ length: 99 }, (_, i) => i), color: "green", cue: "b02", word: "寄付", stagger: 0.45 }],
        },
        { kind: "text", x: 1060, y: 850, text: "ほぼ全部が、寄付へ", size: 46, color: "green", cue: "b02", word: "寄付", delay: 30 },
        {
          kind: "letter",
          x: 120,
          y: 110,
          w: 840,
          size: 40,
          head: "2010年　Giving Pledge（寄付の誓約）の手紙",
          text: "More than 99% of my wealth will go to philanthropy during my lifetime or at death.",
          underline: "More than 99%",
          sign: "ウォーレン・バフェット",
          // types fast enough that the underline lands while b03 is still being spoken
          speed: 1.4,
          cue: "b03",
          until: "b04",
        },
        ...translation(140, 590, "私の富の99%超は、\n生前または死去の時点で、慈善に回る。", "b03", { word: "99%", until: "b04", size: 34 }),
        {
          kind: "letter",
          x: 120,
          y: 150,
          w: 840,
          size: 40,
          rotate: 1,
          head: "2010年　Giving Pledge（寄付の誓約）の手紙",
          text: "Nothing will go to endowments; I want the money spent on current needs.",
          underline: "current needs",
          sign: "ウォーレン・バフェット",
          speed: 1.2,
          cue: "b04",
        },
        ...translation(140, 560, "基金には一切回さない。\nお金は今の必要に使ってほしい。", "b04", { word: "今の必要" }),
        { kind: "source", text: "The Giving Pledge（2010年）", cue: "b03" },
      ],
    },
  },

  // 6 who gives it away: three children, who must agree on everything
  {
    lines: ["b05", "b06"],
    scene: {
      bg: "photo",
      photo: "bf_nebraska_farmhouse.jpg",
      motion: "out",
      dim: 0.58,
      items: [
        { kind: "box", x: 850, y: 220, w: 220, h: 220, radius: 110, outline: true, color: "brass", text: "スージー", size: 36, cue: "b05", word: "3人" },
        { kind: "box", x: 590, y: 590, w: 220, h: 220, radius: 110, outline: true, color: "brass", text: "ハワード", size: 36, cue: "b05", word: "3人", delay: 6 },
        { kind: "box", x: 1110, y: 590, w: 220, h: 220, radius: 110, outline: true, color: "brass", text: "ピーター", size: 36, cue: "b05", word: "3人", delay: 12 },
        { kind: "lower", label: "配る役", text: "3人の子どもたち", cue: "b05", word: "配る役" },
        { kind: "rule", from: [897, 420], to: [763, 610], color: "brass", width: 3, cue: "b06", word: "全員一致" },
        { kind: "rule", from: [1023, 420], to: [1157, 610], color: "brass", width: 3, cue: "b06", word: "全員一致", delay: 4 },
        { kind: "rule", from: [812, 700], to: [1108, 700], color: "brass", width: 3, cue: "b06", word: "全員一致", delay: 8 },
        { kind: "text", x: 960, y: 520, text: "全員一致", size: 54, align: "center", cue: "b06", word: "全員一致", delay: 10 },
        { kind: "text", x: 960, y: 596, text: "unanimously", font: "sans", size: 24, weight: 500, color: "brass", align: "center", cue: "b06", word: "全員一致", delay: 16 },
        { kind: "source", text: "バフェットの手紙（2023年11月21日）", cue: "b06" },
      ],
    },
  },

  // 7 a simple will, open to anyone, at the county courthouse
  {
    lines: ["b07"],
    scene: {
      bg: "photo",
      photo: "bf_courthouse_omaha.jpg",
      motion: "right",
      dim: 0.12,
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.82, size: 0.62 },
        {
          kind: "clip",
          x: 120,
          y: 520,
          w: 1080,
          kicker: "バフェットの手紙　2023年11月21日",
          text: "a simple will available for inspection at the Douglas County Courthouse",
          size: 40,
          color: "brass",
          mark: "available for inspection",
          markDelay: 40,
          cue: "b07",
        },
        ...translation(132, 800, "ダグラス郡の裁判所で、誰でも見られる簡素な遺言", "b07", { word: "公開" }),
      ],
    },
  },

  // 8 the deadline: an hourglass, and the years to 2034
  {
    lines: ["b08", "b09", "b10", "b11", "b12"],
    scene: {
      bg: "photo",
      photo: "bf_hourglass.jpg",
      motion: "in",
      dim: 0.3,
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
          cue: "b08",
          events: [
            { at: 2026.54, label: "2026年7月", sub: "期限を発表", color: "cream", cue: "b08", word: "夏" },
            { at: 2035, label: "2034年12月31日", sub: "までに", color: "shu", cue: "b09", word: "2034年" },
          ],
          spans: [{ from: 2026.54, to: 2035, color: GIVE_DARK, cue: "b09", word: "残りの株" }],
        },
        { kind: "text", x: (200 + 1082) / 2 + 60, y: 752, text: "4つの家族の財団へ", size: 42, color: GIVE_DARK, align: "center", cue: "b09", word: "4つ" },
        {
          kind: "clip",
          x: 140,
          y: 130,
          w: 760,
          kicker: "バフェットの発表　2026年7月14日",
          text: "my children are unfortunately growing older",
          size: 36,
          color: "brass",
          cue: "b10",
          until: "b12",
        },
        ...translation(150, 344, "子どもたちは、残念ながら年をとってきている", "b10", { word: "年をとって", size: 34, until: "b12" }),
        { kind: "ring", x: 1082, y: 640, w: 400, h: 250, cue: "b11", word: "期限" },
        { kind: "rule", from: [1090, 720], to: [1640, 720], color: "rgba(251,246,236,0.6)", width: 4, dashed: true, cue: "b12", word: "使い切る" },
        { kind: "text", x: 1102, y: 772, text: "使い切る時期は、\nまだはっきりしない", size: 36, lineHeight: 1.4, cue: "b12", word: "使い切る", delay: 6 },
        { kind: "source", text: "バフェットの発表（2026年7月14日）", cue: "b08" },
      ],
    },
  },

  // 9 question: why a deadline? (still)
  {
    lines: ["c01"],
    scene: {
      bg: "photo",
      photo: "bf_clock_face.jpg",
      motion: "still",
      dim: 0.35,
      items: [
        { kind: "scrim", side: "left", strength: 0.75, size: 0.7 },
        { kind: "text", x: 140, y: 440, text: "なぜ、期限なのか。", size: 96, type: true, scrim: true, cue: "c01" },
      ],
    },
  },

  // 10 the other way: foundations that keep the money for good
  {
    lines: ["c02"],
    scene: {
      bg: "photo",
      photo: "bf_vault_door.jpg",
      motion: "in",
      dim: 0.15,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.55 },
        { kind: "text", x: 140, y: 790, text: "ずっと残す財団", size: 92, scrim: true, cue: "c02", word: "財団" },
      ],
    },
  },

  // 11 two of them: Carnegie (1911) and Rockefeller (1913)
  {
    lines: ["c03", "c04"],
    scene: {
      bg: "dark",
      items: [
        { kind: "card", photo: "bf_carnegie_bryan.jpg", x: 150, y: 130, w: 740, h: 540, rotate: -3, caption: "カーネギー図書館（テキサス州）", cue: "c03", word: "カーネギー" },
        { kind: "text", x: 160, y: 720, text: "カーネギーの財団", size: 56, cue: "c03", word: "カーネギー", delay: 8 },
        { kind: "text", x: 162, y: 806, text: "1911年 設立", size: 44, color: "brass", cue: "c03", word: "1911年" },
        { kind: "text", x: 164, y: 876, text: "Carnegie Corporation of New York", font: "sans", size: 22, weight: 500, color: "rgba(251,246,236,0.7)", cue: "c03", word: "1911年", delay: 6 },
        { kind: "card", photo: "bf_rockefeller.jpg", x: 1000, y: 210, w: 780, h: 470, rotate: 2.5, caption: "ロックフェラー・センター（ニューヨーク）", cue: "c04", word: "ロックフェラー" },
        { kind: "text", x: 1010, y: 720, text: "ロックフェラー財団", size: 56, cue: "c04", word: "ロックフェラー", delay: 8 },
        { kind: "text", x: 1012, y: 806, text: "1913年 設立", size: 44, color: "brass", cue: "c04", word: "1913年" },
        { kind: "text", x: 1014, y: 876, text: "The Rockefeller Foundation", font: "sans", size: 22, weight: 500, color: "rgba(251,246,236,0.7)", cue: "c04", word: "1913年", delay: 6 },
      ],
    },
  },

  // 12 home: the foundations timeline, first time — both are still going
  {
    lines: ["c05"],
    scene: {
      bg: "dark",
      items: [
        ...axis({ cue: "c05" }),
        ...lasting(ROW.carnegie, "カーネギー", 1911, { cue: "c05", delay: 4 }, { cue: "c05", word: "続いて" }),
        ...lasting(ROW.rockefeller, "ロックフェラー", 1913, { cue: "c05", delay: 10 }, { cue: "c05", word: "続いて", delay: 4 }),
        { kind: "text", x: yr(2042) + 16, y: (ROW.carnegie + ROW.rockefeller) / 2 - 22, text: "今も続く", size: 30, color: "blue", cue: "c05", word: "続いて", delay: 14 },
        { kind: "text", x: yr(1968), y: ROW.carnegie - 76, text: "100年以上", size: 34, color: "brass", align: "center", cue: "c05", word: "100年以上" },
      ],
    },
  },

  // 13 a moment on what such a foundation can be
  {
    lines: ["c06"],
    scene: { bg: "photo", photo: "bf_reading_room.jpg", motion: "in", items: [creditShade] },
  },

  // 14 his letters: ruling from the grave, and a dead hand
  {
    lines: ["c07", "c08", "c09", "c10"],
    scene: {
      bg: "photo",
      photo: "bf_typewriter.jpg",
      motion: "right",
      dim: 0.42,
      items: [
        { kind: "scrim", side: "left", strength: 0.7, size: 0.7 },
        {
          kind: "letter",
          x: 110,
          y: 140,
          w: 960,
          size: 50,
          head: "2025年11月10日の手紙",
          text: "Ruling from the grave does not have a great record",
          underline: "Ruling from the grave",
          sign: "ウォーレン・バフェット",
          speed: 2.6,
          cue: "c08",
          until: "c10",
        },
        ...translation(130, 650, "墓の中から支配しても、うまくいった例は少ない", "c09", { size: 40, until: "c10" }),
        {
          kind: "letter",
          x: 110,
          y: 120,
          w: 980,
          size: 40,
          rotate: 0.8,
          head: "2024年11月25日の手紙",
          text: "And tomorrow's decisions are likely to be better made by three live and well-directed brains than by a dead hand.",
          underline: "three live and well-directed brains",
          sign: "ウォーレン・バフェット",
          speed: 1.0,
          cue: "c10",
        },
        ...translation(130, 640, "明日の判断は、『死んだ手』よりも、生きていて\n正しい方向を向いた3つの頭脳のほうが、うまく下せるだろう", "c10", { word: "生きている", size: 34 }),
      ],
    },
  },

  // 15 almost a hundred years earlier: Julius Rosenwald, 1928, and his fund that really ended
  {
    lines: ["c11", "c12", "c13", "c14", "c15"],
    scene: {
      bg: "photo",
      photos: [
        { photo: "bf_rosenwald_bigelow.jpg", motion: "in" },
        { photo: "bf_rosenwald_interior.jpg", motion: "out", focus: "50% 58%", cue: "c15", word: "1948年", delay: -10 },
      ],
      items: [
        { kind: "scrim", side: "bottom", strength: 0.7, size: 0.5 },
        { kind: "text", x: 140, y: 800, text: "100年近く前", size: 84, scrim: true, cue: "c11", word: "100年近く前", until: "c12" },
        { kind: "lower", label: "アメリカの実業家", text: "ジュリアス・ローゼンウォルド", rule: 560, cue: "c12", word: "ジュリアス", until: "c13" },
        { kind: "veil", opacity: 0.55, cue: "c13", until: "c15" },
        {
          kind: "clip",
          x: 120,
          y: 150,
          w: 1300,
          kicker: "Jewish Daily Bulletin　1928年8月14日（ローゼンウォルドの声明）",
          text: "I believe that large gifts should not be restricted and that under no circumstances should funds be held in perpetuity.",
          size: 38,
          color: "brass",
          mark: "under no circumstances should funds be held in perpetuity",
          markDelay: 34,
          cue: "c13",
          word: "1928年",
          until: "c14",
        },
        ...translation(132, 420, "いかなる場合も、基金を永久に保有すべきではない", "c13", { word: "永遠に", until: "c14" }),
        {
          kind: "clip",
          x: 120,
          y: 210,
          w: 1000,
          kicker: "Jewish Daily Bulletin　1928年8月14日（ローゼンウォルドの声明）",
          text: "it prevents control by the 'dead hand'",
          size: 46,
          color: "brass",
          mark: "'dead hand'",
          markDelay: 20,
          cue: "c14",
          until: "c15",
        },
        ...translation(132, 450, "「死んだ手」による支配を防ぐ", "c14", { word: "死んだ人の手", until: "c15" }),
        { kind: "text", x: 146, y: 790, text: "ローゼンウォルド基金", font: "sans", size: 28, weight: 700, tracking: 0.16, color: "brass", scrim: true, cue: "c15", word: "基金" },
        { kind: "text", x: 140, y: 836, text: "1948年に、活動を終えた", size: 78, scrim: true, cue: "c15", word: "1948年" },
        { kind: "source", text: "米国立公園局「Julius Rosenwald」", cue: "c15" },
      ],
    },
  },

  // 16 home again: now with the ones that end — Rosenwald (1948) and the Gates Foundation (end of 2045)
  {
    lines: ["c16", "c17"],
    scene: {
      bg: "dark",
      items: [
        ...axis({ cue: "c16", delay: -6 }),
        ...lastingRows({ cue: "c16", delay: -6 }),
        ...rosenwaldRow({ cue: "c16", delay: 2 }),
        ...gatesRow({ cue: "c16", word: "ゲイツ" }, { cue: "c16", word: "2045年" }),
        { kind: "ring", x: yr(1948) + 120, y: ROW.rosenwald - 4, w: 330, h: 110, cue: "c17", word: "使い切る" },
        { kind: "ring", x: yr(2046) - 90, y: ROW.gates - 30, w: 330, h: 150, cue: "c17", word: "使い切る", delay: 10 },
        { kind: "source", text: "ゲイツ財団の発表、ビル・ゲイツのブログ（2025年5月8日）", cue: "c16", word: "2045年" },
      ],
    },
  },

  // 17 what the money is for: today's problems, by the living
  {
    lines: ["c18"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "collage",
          x: 150,
          y: 210,
          w: 1620,
          h: 760,
          photos: [
            { photo: "bf_hospital.jpg", caption: "病院", cue: "c18" },
            { photo: "bf_school.jpg", caption: "学校", cue: "c18", delay: 10 },
            { photo: "bf_foodbank_shelves.jpg", caption: "食料の支援", cue: "c18", delay: 20 },
          ],
        },
        { kind: "text", x: 150, y: 80, text: "生きている人が、今の問題に", size: 54, cue: "c18", word: "今の問題" },
      ],
    },
  },

  // 18 home, last time: Buffett's line on it, his deadline marked
  {
    lines: ["c19"],
    scene: {
      bg: "dark",
      items: [
        ...axis({ cue: "c19", delay: -6 }),
        ...lastingRows({ cue: "c19", delay: -6 }),
        ...rosenwaldRow({ cue: "c19", delay: -6 }),
        ...gatesRow({ cue: "c19", delay: -6 }, { cue: "c19", delay: -6 }),
        ...buffettRow({ cue: "c19", word: "バフェット" }, { cue: "c19", word: "期限" }),
        { kind: "ring", x: yr(2031) + 10, y: ROW.buffett + 30, w: 400, h: 150, cue: "c19", word: "期限", delay: 12 },
      ],
    },
  },

  // 19 question: and Japan? (still) Then the name of the era.
  {
    lines: ["d01", "d02"],
    scene: {
      bg: "photo",
      photo: "bf_jp_tokyo_dusk.jpg",
      motion: "still",
      dim: 0.1,
      items: [
        { kind: "text", x: 960, y: 270, text: "日本は、どうなのか。", size: 92, align: "center", type: true, scrim: true, cue: "d01", until: "d02" },
        { kind: "text", x: 960, y: 250, text: "大相続時代", size: 140, align: "center", scrim: true, cue: "d02", word: "大相続時代" },
        { kind: "rule", from: [700, 470], to: [1220, 470], color: "brass", width: 2, cue: "d02", word: "大相続時代", delay: 10 },
      ],
    },
  },

  // 20 how much is inherited each year (an estimate)
  {
    lines: ["d03"],
    scene: {
      bg: "photo",
      photo: "bf_jp_street.jpg",
      motion: "up",
      dim: 0.18,
      items: [
        creditShade,
        { kind: "scrim", side: "left", strength: 0.8, size: 0.7 },
        { kind: "text", x: 146, y: 400, text: "相続されるお金", size: 50, cue: "d03", word: "相続される" },
        { kind: "text", x: 140, y: 480, text: "年に約46兆円", size: 128, cue: "d03", word: "約46兆円" },
        { kind: "text", x: 148, y: 680, text: "日本総研の試算", font: "sans", size: 28, weight: 700, tracking: 0.12, color: "brass", cue: "d03", word: "日本総研" },
        { kind: "source", text: "日本総合研究所「多死社会で増加する相続をめぐる課題」（2024年3月）", cue: "d03" },
      ],
    },
  },

  // 21 the box again: who receives it (2022), then old to old
  {
    lines: ["d04", "d05"],
    scene: {
      bg: "split",
      side: "left",
      width: 720,
      photo: "bf_jp_suburb_rows.jpg",
      motion: "left",
      items: [
        { kind: "text", x: 840, y: 112, text: "受け取る人（相続人等）の年齢　2022年", size: 34, cue: "d04", word: "2022年" },
        {
          kind: "grid",
          x: 840,
          y: 200,
          cell: 46,
          gap: 10,
          cue: "d04",
          word: "受け取る側",
          steps: [{ from: 0, n: 52, color: "navy", cue: "d04", word: "60歳以上" }],
        },
        { kind: "text", x: 1440, y: 200, text: "60歳以上", size: 40, color: "navy", cue: "d04", word: "60歳以上", delay: 10 },
        { kind: "text", x: 1440, y: 256, text: "52.1%", size: 84, color: "navy", cue: "d04", word: "60歳以上", delay: 16 },
        { kind: "card", photo: "bf_elderly_hands.jpg", x: 90, y: 300, w: 560, h: 400, rotate: -3, cue: "d05", word: "高齢の人から" },
        { kind: "text", x: 1440, y: 470, text: "高齢の人", size: 46, cue: "d05", word: "高齢の人から" },
        { kind: "arrow", from: [1532, 548], to: [1532, 650], color: "ink", width: 5, cue: "d05", word: "高齢の人へ", delay: -6 },
        { kind: "text", x: 1440, y: 664, text: "高齢の人へ", size: 46, cue: "d05", word: "高齢の人へ" },
        { kind: "source", text: "内閣府「令和6年度 年次経済財政報告」（政府税制調査会の資料から作成）", cue: "d04" },
      ],
    },
  },

  // 22 Japan's giving in 2024, and how much of it is furusato nozei
  {
    lines: ["d06", "d07"],
    scene: {
      bg: "photo",
      photo: "bf_jp_station_snow.jpg",
      motion: "left",
      dim: 0.72,
      items: [
        // keeps the small station-name board at the left edge from being readable
        { kind: "scrim", side: "left", strength: 0.6, size: 0.3 },
        { kind: "text", x: 200, y: 300, text: "日本の個人の寄付（2024年）", size: 44, cue: "d06", word: "日本の個人" },
        { kind: "bar", dir: "right", x: 200, y: 400, w: 84, h: 1100, color: GIVE_DARK, value: "2兆261億円", cue: "d06", word: "2024年" },
        { kind: "bar", dir: "right", x: 200, y: 400, w: 84, h: 691, color: FURUSATO, grow: 30, cue: "d07", word: "ふるさと納税" },
        { kind: "text", x: 204, y: 510, text: "ふるさと納税", size: 42, color: FURUSATO, cue: "d07", word: "ふるさと納税", delay: 12 },
        { kind: "text", x: 204, y: 570, text: "1兆2,728億円（62.8%）", size: 34, cue: "d07", word: "ふるさと納税", delay: 18 },
        { kind: "text", x: 912, y: 510, text: "ほかの寄付", size: 30, color: GIVE_DARK, cue: "d07", word: "ふるさと納税", delay: 24 },
        { kind: "text", x: 912, y: 556, text: "7,533億円", size: 30, cue: "d07", word: "ふるさと納税", delay: 28 },
        { kind: "card", photo: "bf_jp_vegetables.jpg", x: 1240, y: 600, w: 520, h: 360, rotate: 3, cue: "d07", word: "ふるさと納税", delay: 6 },
        { kind: "source", text: "日本ファンドレイジング協会「寄付白書2025」", cue: "d06" },
      ],
    },
  },

  // 23 the same year in America: Japan is about a thirtieth
  {
    lines: ["d08"],
    scene: {
      bg: "photo",
      photo: "bf_omaha_dusk.jpg",
      motion: "in",
      dim: 0.5,
      items: [
        { kind: "scrim", side: "left", strength: 0.5, size: 0.6 },
        { kind: "text", x: 330, y: 170, text: "個人の寄付（2024年）", size: 44, cue: "d08" },
        { kind: "bar", dir: "right", x: 330, y: 310, w: 70, h: 44, color: GIVE_DARK, label: "日本", cue: "d08" },
        { kind: "text", x: 332, y: 394, text: "2兆261億円", size: 38, cue: "d08", delay: 10 },
        { kind: "bar", dir: "right", x: 374, y: 310, w: 70, h: 1256, color: "orange", hatch: true, grow: 34, cue: "d08", word: "約30分の1" },
        { kind: "text", x: 1630, y: 394, text: "日本は、約30分の1", size: 44, align: "right", cue: "d08", word: "約30分の1", delay: 20 },
        { kind: "bar", dir: "right", x: 330, y: 540, w: 70, h: 1300, color: GIVE_DARK, label: "アメリカ", grow: 40, cue: "d08", word: "アメリカ" },
        { kind: "text", x: 1630, y: 624, text: "約59兆円", size: 44, align: "right", cue: "d08", word: "アメリカ", delay: 30 },
        { kind: "text", x: 334, y: 720, text: "アメリカは3,924.5億ドルを、1ドル＝約151円（2024年の平均）で換算", font: "sans", size: 22, weight: 500, color: "rgba(251,246,236,0.8)", cue: "d08", word: "アメリカ", delay: 36 },
        { kind: "source", text: "Giving USA 2025、寄付白書2025", cue: "d08" },
      ],
    },
  },

  // 24 who has written giving into a will: 3 in 1,000
  {
    lines: ["d09", "d10"],
    scene: {
      bg: "split",
      side: "left",
      width: 720,
      photo: "bf_jp_hanko.jpg",
      motion: "in",
      items: [
        { kind: "text", x: 840, y: 120, text: "日本財団の調査", size: 54, cue: "d09", word: "日本財団" },
        { kind: "text", x: 844, y: 204, text: "2022年11月　60〜79歳の2,000人（インターネット調査）", font: "sans", size: 24, weight: 500, color: "soft", cue: "d09", word: "60歳から79歳" },
        {
          kind: "grid",
          x: 844,
          y: 290,
          cols: 40,
          rows: 25,
          cell: 13,
          gap: 6,
          stagger: 0.025,
          slots: false,
          // the 2,000 people (one square = 0.1%) come in while d09 names them
          cue: "d09",
          word: "聞いた",
          steps: [{ list: [0, 1, 2], color: "green", cue: "d10", word: "0.3%" }],
        },
        { kind: "text", x: 1622, y: 290, text: "1マス＝0.1%", font: "sans", size: 22, weight: 500, color: "soft", cue: "d09", word: "聞いた", delay: 20 },
        { kind: "ring", x: 872, y: 296, w: 120, h: 64, cue: "d10", word: "0.3%", delay: 10 },
        { kind: "text", x: 844, y: 790, text: "遺贈のことは、すでに遺言書に書いている", size: 34, cue: "d10", word: "0.3%" },
        { kind: "text", x: 844, y: 844, text: "0.3%", size: 80, color: "green", cue: "d10", word: "0.3%", delay: 8 },
        { kind: "text", x: 1094, y: 884, text: "（1,000人に3人）", font: "sans", size: 26, weight: 500, color: "soft", cue: "d10", word: "0.3%", delay: 14 },
        { kind: "source", text: "日本財団「遺言・遺贈に関する意識・実態把握調査」（2023年1月）", cue: "d09" },
      ],
    },
  },

  // 25 not wrong to leave it to family; but money flowing on without an ending decided
  {
    lines: ["d11", "d12", "d13"],
    scene: {
      bg: "photo",
      photos: [
        { photo: "bf_jp_autumn_village.jpg", motion: "in" },
        { photo: "bf_calm_water.jpg", motion: "left", cue: "d12" },
      ],
      items: [
        creditShade,
        { kind: "scrim", side: "bottom", strength: 0.62, size: 0.5, cue: "d12" },
        { kind: "text", x: 960, y: 790, text: "終わらせ方を、決めないまま", size: 80, align: "center", scrim: true, cue: "d12", word: "終わらせ方" },
      ],
    },
  },

  // 26 his 2024 letter: enough to do anything, not enough to do nothing
  {
    lines: ["e01", "e02", "e03"],
    scene: {
      bg: "split",
      side: "right",
      width: 680,
      photo: "bf_book_apple.jpg",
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
          cue: "e01",
          word: "2024年",
        },
        { kind: "text", x: 130, y: 600, text: "番組の訳", font: "sans", size: 21, weight: 700, tracking: 0.2, color: BRASS_PAPER, cue: "e02" },
        { kind: "text", x: 130, y: 634, text: "莫大な富を持つ親は、子どもに、", size: 42, cue: "e02" },
        { kind: "mark", x: 128, y: 741, w: 336, h: 22, cue: "e02", word: "何でも", delay: 2 },
        { kind: "text", x: 130, y: 706, text: "何でもできるだけのお金は、残すべきだ。", size: 42, cue: "e02", delay: 4 },
        { kind: "mark", x: 254, y: 813, w: 840, h: 22, cue: "e03", word: "何もしなくていい", delay: 2 },
        { kind: "text", x: 130, y: 778, text: "でも、何もしなくていいほどは、残すべきではない。", size: 42, cue: "e03" },
      ],
    },
  },

  // 27 two questions for you (still)
  {
    lines: ["e04", "e05"],
    scene: {
      bg: "photo",
      photo: "bf_empty_bench.jpg",
      motion: "still",
      dim: 0.25,
      items: [
        { kind: "scrim", side: "bottom", strength: 0.75, size: 0.6 },
        { kind: "text", x: 140, y: 660, text: "あなたなら、\nその線を、どこに引きますか。", size: 80, type: true, scrim: true, cue: "e04", until: "e05" },
        { kind: "text", x: 140, y: 660, text: "自分のお金の終わり方を、\nもう決めていますか。", size: 80, type: true, scrim: true, cue: "e05" },
      ],
    },
  },

  // 28 back to the envelope: how to make it, and how to end it
  {
    lines: ["e06", "e07", "e08"],
    overlay: { kind: "end" },
    scene: {
      bg: "photo",
      photo: "bf_wax_seal.jpg",
      motion: "out",
      items: [
        { kind: "scrim", side: "top", strength: 0.55, size: 0.5 },
        { kind: "text", x: 146, y: 92, text: "稼ぎ方", size: 54, color: "rgba(251,246,236,0.72)", scrim: true, cue: "e06", word: "稼ぎ方", until: "e08" },
        { kind: "text", x: 140, y: 164, text: "終わらせ方", size: 100, scrim: true, cue: "e06", word: "終わらせ方", until: "e08" },
      ],
    },
  },
];
