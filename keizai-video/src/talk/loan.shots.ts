import { Shot } from "./shots";

// Episode "loan": variable-rate home loans, the 5-year rule and the 125% rule.
// No show name and no host introduction. Every photo is used once.
// All amounts are worked out from 40,000,000 yen, 35 years, equal monthly payments, made-up rates.
const CALC = "4,000万円・35年・元利均等で計算（金利は説明のための仮の数字）";
const RULES = "三菱UFJ銀行・auじぶん銀行の商品説明、全国銀行協会の解説（銀行と契約によって違う）";

export const LOAN_SHOTS: Shot[] = [
  // つかみ
  { photo: "y_boj.jpg", move: "in", lines: ["a01"] },
  {
    photo: "h_apartments.jpg",
    dim: 0.3,
    lines: ["a02", "a03"],
    overlay: { kind: "big", at: "a03", delay: 60, lead: "多くの人は、来月の引き落とし額が", text: "変わらない", size: 12, top: 12 },
  },
  { photo: "living_night.jpg", move: "out", lines: ["a04"] },
  {
    photo: "h_namiki.jpg",
    dim: 0.3,
    move: "in",
    lines: ["a05", "a06"],
    overlay: { kind: "big", at: "a05", delay: 70, lead: "変わるのは", text: "借金の減り方", size: 12, top: 12 },
  },
  { photo: "kitchen.jpg", move: "right", lines: ["b02", "b03"] },

  // 1　0.25%上がると、月いくら？
  {
    photo: "y_tokyo_sunset.jpg",
    dim: 0.55,
    lines: ["c01"],
    overlay: { kind: "chapter", no: "1", kicker: "よく聞く計算", title: "0.25%上がると、月いくら？" },
  },
  {
    photo: "windows.jpg",
    dim: 0.35,
    lines: ["c02"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "c02",
        delay: 15,
        label: "計算の前提",
        title: "説明のための仮の数字",
        body: [{ text: "借りている額　4,000万円" }, { text: "35年・元利均等で返す" }, { text: "金利　0.68% → 0.93%" }],
      },
    },
  },
  {
    photo: "alley.jpg",
    dim: 0.3,
    lines: ["c03"],
    overlay: {
      kind: "graph",
      graph: { kind: "note", at: "c03", delay: 70, title: "元利均等って？", body: [{ text: "毎月の返済額が、一定になる返し方" }] },
    },
  },
  {
    photo: "tokyo_dawn.jpg",
    dim: 0.35,
    lines: ["c04"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "bars",
        title: "毎月の返済額",
        max: 120000,
        rows: [
          { label: "金利 0.68%", value: 107047, text: "10万7,047円", tone: "cool", at: "c04", delay: 20 },
          { label: "金利 0.93%", value: 111614, text: "11万1,614円", tone: "accent", at: "c04", delay: 80 },
        ],
        source: CALC,
      },
    },
  },
  {
    photo: "y_coin100.jpg",
    dim: 0.35,
    lines: ["c05"],
    overlay: { kind: "big", at: "c05", delay: 10, lead: "毎月の返済の差", text: "+4,567", unit: "円", size: 15, top: 11 },
  },
  { photo: "crossing.jpg", move: "left", lines: ["c06"] },
  { photo: "tokyo_dusk.jpg", move: "out", lines: ["c07"] },
  { photo: "h_house.jpg", move: "in", lines: ["c08"] },
  {
    photo: "h_towers.jpg",
    dim: 0.35,
    lines: ["c09", "c10"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        width: 980,
        at: "c09",
        delay: 30,
        label: "理由は2つ",
        title: "多くの人は、来月すぐには変わらない",
        body: [
          { text: "1　新しい金利が返済に反映されるまで、数か月かかる", at: "c09", delay: 60 },
          { text: "2　返済額を5年ごとにしか見直さない決まり", at: "c10", delay: 30 },
        ],
        source: "見直しの時期と反映のしかたは、銀行と契約によって違う",
      },
    },
  },

  // 2　返済の封筒
  {
    photo: "h_keys.jpg",
    dim: 0.5,
    lines: ["d01"],
    overlay: { kind: "chapter", no: "2", kicker: "たとえ", title: "返済の封筒" },
  },
  {
    photo: "living.jpg",
    dim: 0.35,
    lines: ["d02", "d03", "d04"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "bars",
        title: "封筒の中身（最初の月・金利0.68%）",
        max: 110000,
        rows: [
          { label: "利息", value: 22667, text: "2万2,667円", tone: "cool", at: "d03", delay: 10 },
          { label: "元本", value: 84380, text: "8万4,380円", tone: "accent", at: "d04", delay: 10 },
        ],
        note: { at: "d04", delay: 90, text: "封筒の厚さ（毎月の返済額）は 10万7,047円" },
        source: CALC,
      },
    },
  },
  {
    photo: "y_boj2.jpg",
    dim: 0.35,
    lines: ["d05", "d06"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "d05",
        delay: 30,
        title: "5年ルール",
        body: [
          { text: "元利均等で返す変動金利で、返済額を5年ごとにしか見直さない決まり（多くの銀行）" },
          { text: "5年は、借りた日から数える", at: "d06", delay: 40 },
        ],
        source: RULES,
      },
    },
  },
  {
    photo: "y_coins_moss.jpg",
    dim: 0.35,
    lines: ["d07", "d08", "d09"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "bars",
        title: "封筒の中身（最初の月・金利0.93%、厚さは同じ）",
        max: 110000,
        rows: [
          { label: "利息", value: 31000, text: "3万1,000円", tone: "down", at: "d08", delay: 40 },
          { label: "元本", value: 76047, text: "7万6,047円", tone: "accent", at: "d09", delay: 60 },
        ],
        note: { at: "d09", delay: 140, text: "利息が 8,333円ふえ、元本が 8,333円へる" },
        source: CALC,
      },
    },
  },
  {
    photo: "y_night_store.jpg",
    dim: 0.35,
    lines: ["d10", "d11"],
    overlay: { kind: "big", at: "d10", delay: 70, lead: "出ていく額は同じ。でも", text: "減り方が遅くなる", size: 11, top: 12 },
  },

  // 3　5年後に残るもの
  {
    photo: "y_kasumi_street.jpg",
    dim: 0.55,
    lines: ["e01"],
    overlay: { kind: "chapter", no: "3", kicker: "5年後", title: "引き落とし額は同じ。残りは？" },
  },
  {
    photo: "y_scale2.jpg",
    dim: 0.4,
    lines: ["e02", "e03", "e04"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "bars",
        title: "5年後の借金の残り（返済額は同じまま）",
        max: 4000,
        rows: [
          { label: "0.68%のまま", value: 3485, text: "約3,485万円", tone: "cool", at: "e03", delay: 20 },
          { label: "0.93%", value: 3533, text: "約3,533万円", tone: "down", at: "e03", delay: 120 },
        ],
        note: { at: "e04", delay: 10, text: "差は 約48万円" },
        source: CALC,
      },
    },
  },
  {
    photo: "y_vault.jpg",
    dim: 0.4,
    lines: ["e05"],
    overlay: { kind: "big", at: "e05", delay: 90, lead: "5年後の借金の残り", text: "+48", unit: "万円", size: 15, top: 11, tone: "down" },
  },
  {
    photo: "y_asakusa_night.jpg",
    dim: 0.35,
    lines: ["e06"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "e06",
        delay: 40,
        title: "5年目の見直しで",
        stat: { at: "e06", delay: 120, lead: "新しい返済額", text: "約11万2,500", unit: "円" },
        source: CALC,
      },
    },
  },

  // 4　封筒の上限
  {
    photo: "h_danchi.jpg",
    dim: 0.55,
    lines: ["f01"],
    overlay: { kind: "chapter", no: "4", kicker: "もう1つの決まり", title: "封筒は1.25倍まで" },
  },
  {
    photo: "h_oldhouse.jpg",
    dim: 0.35,
    lines: ["f02", "f03", "f04"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "f02",
        delay: 30,
        title: "125%ルール",
        body: [{ text: "見直しのとき、返済額はそれまでの1.25倍までしか増やせない" }],
        source: RULES,
      },
    },
  },
  {
    photo: "h_balcony.jpg",
    dim: 0.4,
    lines: ["f05"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "bars",
        title: "5年で減る借金（返済額は同じまま）",
        max: 600,
        rows: [
          { label: "0.68%のまま", value: 515, text: "約515万円", tone: "cool", at: "f05", delay: 30 },
          { label: "2.68%", value: 114, text: "約114万円", tone: "down", at: "f05", delay: 110 },
        ],
        source: CALC,
      },
    },
  },
  {
    photo: "h_hillside.jpg",
    dim: 0.4,
    lines: ["f06"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "bars",
        title: "5年後の返済額（2.68%の例）",
        max: 170000,
        rows: [
          { label: "計算どおり", value: 157200, text: "約15万7,200円", tone: "cool", at: "f06", delay: 30 },
          { label: "上限（1.25倍）", value: 133800, text: "約13万3,800円", tone: "accent", at: "f06", delay: 140 },
        ],
        source: CALC,
      },
    },
  },
  {
    photo: "aisle.jpg",
    // product names and shelf prices should not be readable
    dim: 0.6,
    lines: ["f07", "f08"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "f07",
        delay: 30,
        title: "入りきらない分は？",
        body: [
          { text: "消えずに、あとに積み残される" },
          { text: "最後まで残れば、最終回にまとめて払う決まりの銀行も", at: "f08", delay: 20 },
        ],
        source: "三井住友銀行・三菱UFJ銀行の説明（最後まで残った分は、最終回にまとめて返済）",
      },
    },
  },

  // 5　公平に言うと
  {
    photo: "h_bridge.jpg",
    dim: 0.55,
    lines: ["g01"],
    overlay: { kind: "chapter", no: "5", kicker: "反対側も", title: "公平に言うと" },
  },
  {
    photo: "h_sakura.jpg",
    dim: 0.4,
    lines: ["g02", "g03", "g04", "g05"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "g02",
        label: "公平に言うと",
        title: "5年ルールの、もう半分",
        body: [
          { text: "1　家計が急に苦しくならないための守り", at: "g02", delay: 20 },
          { text: "2　ルールがない銀行もある", at: "g03", delay: 20 },
          { text: "3　今日の計算は、単純な仮の話", at: "g04", delay: 20 },
          { text: "4　預金の利息も上がるが、上がり幅はローンより小さいことが多い", at: "g05", delay: 20 },
        ],
      },
    },
  },

  // 本当に言いたいこと
  { photo: "h_support.jpg", dim: 0.3, move: "in", lines: ["h01", "h02"] },
  {
    photo: "h_sunrise.jpg",
    dim: 0.3,
    lines: ["h03", "h04"],
    overlay: { kind: "big", at: "h04", delay: 60, lead: "見てほしいのは", text: "封筒の中身", size: 12, top: 12 },
  },

  // 今日できること
  {
    photo: "h_papers.jpg",
    dim: 0.4,
    lines: ["i01", "i02", "i02b", "i03", "i04", "i04b"],
    overlay: {
      kind: "graph",
      graph: {
        kind: "note",
        at: "i01",
        label: "今日できること",
        title: "見る場所は2つ",
        body: [
          { text: "1　返済予定表の「元金」にあたる数字（封筒の「元本」のこと）", at: "i02", delay: 30 },
          { text: "2　契約書や商品説明書の、返済額の見直しの所", at: "i04", delay: 30 },
          { text: "「5年ごと」「125%」とあれば、5年ルールあり", at: "i04b", delay: 20 },
        ],
      },
    },
  },
  { photo: "y_daikon.jpg", dim: 0.2, move: "left", lines: ["i05", "i06"] },

  // 終わり
  { photo: "h_orchard.jpg", dim: 0.55, move: "out", lines: ["j01", "j02", "j03"], overlay: { kind: "end" } },
];
