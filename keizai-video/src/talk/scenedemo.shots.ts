import type { LonLat } from "./sceneGeo";
import { Shot } from "./shots";

// Episode "scenedemo": a silent demo of the scene system (Scene.tsx) on a placeholder script
// about how a fortune is designed to end. Photo-led scenes, the letter excerpt, the lower third,
// and diagrams on about a third of the scenes; every item type and ground is used at least once.
// Photos are placeholders from public/line/photos.
//   node scripts/talk_stills.mjs scenedemo out/stills 0.5 359 723 1323 1692 2072 2370 2839 3322
// Colours are given by palette name ("navy", "brass" …), see COLORS in Scene.tsx.

const OMAHA: LonLat = [-95.94, 41.26];
const TOKYO: LonLat = [139.69, 35.69];

// S4: bars for money growing 10% a year (1.1^n), 31 px per "1"
const PX = 31;
const BASE = 880;

export const SCENEDEMO_SHOTS: Shot[] = [
  // S1 つかみ: a vault, the opening line typed over a soft scrim
  {
    lines: ["a01", "a02"],
    scene: {
      bg: "photo",
      photo: "y_vault.jpg",
      motion: "in",
      focus: "35% 50%",
      items: [
        { kind: "scrim", side: "left", strength: 0.8, size: 0.75 },
        { kind: "text", x: 140, y: 300, text: "財産の、\n終わり方。", size: 116, type: true, speed: 3, cue: "a01", word: "財産" },
        { kind: "rule", from: [146, 640], to: [700, 640], color: "brass", cue: "a01", delay: 50 },
        { kind: "text", x: 146, y: 676, text: "いつまでに", size: 46, color: "brass", cue: "a02", word: "いつまでに" },
        { kind: "text", x: 414, y: 676, text: "誰が", size: 46, color: "brass", cue: "a02", word: "誰が" },
        { kind: "text", x: 552, y: 676, text: "どう使い切るか", size: 46, color: "brass", cue: "a02", word: "どう" },
      ],
    },
  },

  // S2 who: a band of photos (hard cut on the year), the name, and a timeline
  {
    lines: ["a03", "a04"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "photos",
          x: 0,
          y: 0,
          w: 1920,
          h: 660,
          dim: 0.12,
          list: [
            { photo: "nyse.jpg", motion: "in", focus: "50% 35%" },
            { photo: "wallst.jpg", cue: "a04", word: "アメリカ", cut: true, motion: "left" },
          ],
        },
        { kind: "text", x: 960, y: 430, text: "ウォーレン・バフェット", size: 112, align: "center", reveal: true, scrim: true, cue: "a03", word: "ウォーレン" },
        {
          kind: "timeline",
          x: 200,
          y: 940,
          w: 1520,
          from: 1930,
          to: 2030,
          minor: 10,
          cue: "a03",
          delay: 30,
          events: [
            { at: 1930, label: "生まれる", cue: "a03", delay: 40 },
            { at: 1965, label: "会社を率いる", cue: "a04", word: "1965年" },
            { at: 2025, label: "CEOを退く", cue: "a04", word: "率いて" },
          ],
          spans: [{ from: 1965, to: 2025, label: "60年", cue: "a04", word: "60年" }],
        },
      ],
    },
  },

  // S3 手紙: papers on a desk, then the letter excerpt typed on a sheet
  {
    lines: ["a05", "b01", "b02", "b03"],
    scene: {
      chapter: "手紙",
      bg: "photo",
      photo: "h_papers.jpg",
      motion: "out",
      dim: 0.1,
      items: [
        { kind: "lower", label: "株主への手紙", text: "毎年、株主に向けて", cue: "a05", until: "b02" },
        { kind: "veil", opacity: 0.55, cue: "b01" },
        {
          kind: "letter",
          x: 460,
          y: 150,
          w: 1000,
          size: 50,
          head: "1988年　株主への手紙より",
          text: "私たちが好きな保有期間は、永遠です。",
          sign: "ウォーレン・バフェット",
          foot: "日本語訳は番組によるもの",
          underline: "永遠",
          cue: "b02",
          delay: -26,
        },
        { kind: "text", x: 960, y: 800, text: "時間が、味方になる。", size: 64, align: "center", scrim: true, cue: "b03", word: "時間" },
      ],
    },
  },

  // S4 複利: coins in moss on the left, bars on paper on the right
  {
    lines: ["b04", "b05"],
    scene: {
      bg: "split",
      photo: "y_coins_moss.jpg",
      motion: "right",
      side: "left",
      width: 800,
      items: [
        { kind: "text", x: 900, y: 90, text: "年10%で増えるお金", size: 60, fixed: true, cue: "b04" },
        { kind: "rule", from: [930, BASE], to: [1830, BASE], color: "soft", cue: "b04", delay: 10 },
        { kind: "bar", x: 990, y: BASE, w: 110, h: PX, label: "いま", cue: "b04", word: "10%" },
        { kind: "bar", x: 1190, y: BASE, w: 110, h: PX, label: "10年後", cue: "b05", word: "10年" },
        { kind: "bar", x: 1190, y: BASE - PX, w: 110, h: PX * 1.59, hatch: true, color: "orange", value: "約2.6倍", cue: "b05", word: "10年", delay: 10 },
        { kind: "bar", x: 1390, y: BASE, w: 110, h: PX, label: "20年後", cue: "b05", word: "30年", delay: -14 },
        { kind: "bar", x: 1390, y: BASE - PX, w: 110, h: PX * 5.73, hatch: true, color: "orange", value: "約6.7倍", cue: "b05", word: "30年", delay: -6 },
        { kind: "bar", x: 1590, y: BASE, w: 110, h: PX, label: "30年後", cue: "b05", word: "30年" },
        { kind: "bar", x: 1590, y: BASE - PX, w: 110, h: PX * 16.45, hatch: true, color: "orange", value: "約17倍", grow: 36, cue: "b05", word: "30年", delay: 8 },
        { kind: "text", x: 1720, y: 560, text: "増えた分", size: 30, font: "sans", color: "orange", cue: "b05", word: "17倍" },
        { kind: "text", x: 1720, y: 836, text: "元のお金", size: 26, font: "sans", color: "navy", cue: "b05", word: "17倍", delay: 8 },
        { kind: "arrow", from: [1345, 770], to: [1575, 392], bow: 0.16, color: "shu", cue: "b05", word: "30年", delay: 24 },
        { kind: "ring", x: 1645, y: 304, w: 230, h: 88, cue: "b05", word: "17倍", delay: 6 },
        { kind: "text", x: 900, y: 186, text: "増えた分が、また増える", size: 38, band: true, cue: "b05", word: "17倍", delay: 30 },
        { kind: "source", text: "年10%で増え続けた場合の計算（イメージ）", cue: "b04" },
      ],
    },
  },

  // S5 オマハから東京へ: the home map; the camera arrives on Japan with the word
  {
    lines: ["c01", "c02"],
    scene: {
      chapter: "オマハから東京へ",
      bg: "map",
      map: { center: [-158, 36], scale: 690 },
      moves: [{ cue: "c02", word: "商社", x: 300, y: 470, s: 2.3, dur: 50 }],
      items: [
        { kind: "text", x: 120, y: 64, text: "オマハから、東京へ", size: 60, fixed: true, cue: "c01" },
        { kind: "region", ids: [840], color: "navy", opacity: 0.32, cue: "c01", word: "アメリカ" },
        // regions first, then the route, then the pins on top
        { kind: "region", ids: [392], color: "green", cue: "c02", word: "日本" },
        { kind: "route", from: OMAHA, to: TOKYO, bow: -0.14, head: true, draw: 56, cue: "c02" },
        { kind: "pin", at: OMAHA, label: "オマハ", sub: "ネブラスカ州", side: "left", cue: "c01", word: "オマハ" },
        { kind: "pin", at: TOKYO, label: "東京", side: "right", cue: "c02", word: "日本", delay: 10 },
        { kind: "card", photo: "tse.jpg", x: 1180, y: 290, w: 600, h: 450, rotate: 2, caption: "東京の取引所", fixed: true, cue: "c02", word: "株" },
        { kind: "source", text: "Natural Earth（地図）", cue: "c01" },
      ],
    },
  },

  // S6 what he owns: a collage, then a question typed over a veil
  {
    lines: ["c03", "c04"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "collage",
          x: 220,
          y: 150,
          w: 1480,
          h: 720,
          photos: [
            { photo: "h_keys.jpg", caption: "保険", cue: "c03", word: "保険", focus: "50% 60%" },
            { photo: "towers_orange.jpg", caption: "電力", cue: "c03", word: "電力" },
            { photo: "y_containers.jpg", caption: "物流", cue: "c03", word: "物流" },
          ],
        },
        { kind: "veil", opacity: 0.66, cue: "c04" },
        { kind: "text", x: 960, y: 380, text: "そのお金は、\n最後にどこへ？", size: 90, align: "center", type: true, cue: "c04", word: "そのお金" },
      ],
    },
  },

  // S7 寄付と期限: the hundred squares (the fortune) flow out to giving
  {
    lines: ["d01", "d02", "d03"],
    scene: {
      chapter: "寄付と期限",
      bg: "paper",
      photo: "h_orchard.jpg",
      wash: 0.9,
      items: [
        { kind: "text", x: 120, y: 64, text: "財産を、100マスで", size: 60, fixed: true, cue: "d01" },
        {
          kind: "grid",
          x: 140,
          y: 210,
          cell: 50,
          gap: 10,
          color: "navy",
          cue: "d01",
          word: "100個",
          steps: [
            { cue: "d02", word: "99%", from: 1, color: "green", stagger: 0.4 },
            { cue: "d02", word: "寄付", delay: 12, from: 1, out: [760, 0], stagger: 0.5 },
          ],
        },
        { kind: "ring", x: 165, y: 235, w: 96, h: 96, cue: "d02", word: "寄付", delay: 60 },
        { kind: "box", x: 236, y: 204, w: 290, h: 62, text: "手元に残る分", size: 28, outline: true, dashed: true, cue: "d02", word: "寄付", delay: 70 },
        { kind: "box", x: 930, y: 250, w: 370, h: 170, text: "寄付", sub: "慈善団体などへ", color: "green", size: 56, cue: "d02", word: "寄付" },
        { kind: "arrow", from: [760, 470], to: [918, 360], bow: 0.12, color: "green", cue: "d02", word: "寄付", delay: 4 },
        { kind: "count", x: 1115, y: 440, to: 99, suffix: "%以上", size: 96, align: "center", color: "green", cue: "d02", word: "99%" },
        {
          kind: "clip",
          x: 1366,
          y: 250,
          w: 480,
          size: 32,
          rotate: 1.5,
          color: "green",
          kicker: "2010年　寄付の誓約への手紙",
          text: "私の財産の99%以上は、慈善に使われます。",
          mark: "99%以上",
          foot: "日本語訳は番組によるもの",
          cue: "d02",
          delay: 40,
        },
        { kind: "bar", x: 1000, y: 700, w: 40, h: 560, dir: "right", hatch: true, color: "orange", label: "期限", value: "使い切るまで", cue: "d03", word: "期限" },
        { kind: "rule", from: [1560, 670], to: [1560, 770], color: "shu", width: 3, dashed: true, cue: "d03", word: "期限", delay: 28 },
        { kind: "mark", x: 996, y: 828, w: 372, h: 22, cue: "d03", word: "つけて" },
        { kind: "text", x: 1000, y: 800, text: "期限つきで使い切る", size: 40, cue: "d03", word: "使い切る" },
        { kind: "source", text: "Giving Pledge への手紙（2010年）", cue: "d02" },
      ],
    },
  },

  // S9 関係図: the web of people and companies around one man (WebItem)
  {
    lines: ["f01", "f02"],
    scene: {
      bg: "dark",
      items: [
        {
          kind: "web",
          cue: "f01",
          nodes: [
            { id: "wb", x: 960, y: 470, label: "バフェット", sub: "1930–2026", photo: "bf3_buffett_2015.jpg", r: 110, color: "brass" },
            { id: "brk", x: 420, y: 230, label: "バークシャー", sub: "保険・鉄道・電力", color: "navy", cue: "f01", word: "会社" },
            { id: "fd", x: 1500, y: 230, label: "4つの財団", sub: "3人の子どもが率いる", photo: "bf3_howard_2016.jpg", cue: "f01", word: "財団" },
            { id: "jp", x: 420, y: 760, label: "日本の5大商社", sub: "約1割ずつ保有", color: "shu", cue: "f01", word: "日本" },
            { id: "gf", x: 1500, y: 760, label: "ゲイツ財団", sub: "2045年に閉じる", photo: "bf3_gates_fdn_hq.jpg", cue: "f01", word: "商社", delay: 20 },
          ],
          edges: [
            { from: "wb", to: "brk", label: "議決権 約3割", cue: "f01", word: "会社", delay: 14 },
            { from: "wb", to: "fd", label: "株を寄付", head: true, cue: "f01", word: "財団", delay: 14 },
            { from: "brk", to: "jp", label: "長く持つ", color: "shu", dashed: true, cue: "f01", word: "日本", delay: 14 },
            { from: "wb", to: "gf", label: "寄付は終了", dashed: true, cue: "f01", word: "商社", delay: 34 },
          ],
          focus: [
            { ids: ["wb", "brk", "jp"], cue: "f02" },
            { ids: [], cue: "f02", word: "どう" },
          ],
        },
      ],
    },
  },

  // S8 終わりに: a sunset, then back to the first picture for the end card
  {
    lines: ["e01", "e02", "e03", "e04"],
    overlay: { kind: "end" },
    scene: {
      bg: "photo",
      photos: [
        { photo: "h_sunrise.jpg", motion: "left" },
        { photo: "y_vault.jpg", cue: "e04", motion: "out", focus: "35% 50%" },
      ],
      dim: 0.1,
      items: [
        { kind: "text", x: 960, y: 330, text: "財産にも、手紙にも、", size: 84, align: "center", scrim: true, cue: "e01", until: "e03" },
        { kind: "text", x: 960, y: 456, text: "終わりの日付がある。", size: 84, align: "center", scrim: true, cue: "e02", until: "e03" },
        { kind: "lower", label: "この動画のテーマ", text: "財産の、終わり方", cue: "e03", until: "e04" },
      ],
    },
  },
];
