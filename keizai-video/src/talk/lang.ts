import buffett from "./buffett.lines.json";
import buffettVoice from "./buffett.voice-manifest.json";
import buffett3 from "./buffett3.lines.json";
import buffett3Voice from "./buffett3.voice-manifest.json";
import buffett4 from "./buffett4.lines.json";
import buffett4Voice from "./buffett4.voice-manifest.json";
import buffett5 from "./buffett5.lines.json";
import buffett5Voice from "./buffett5.voice-manifest.json";
import scenedemo from "./scenedemo.lines.json";
import scenedemoVoice from "./scenedemo.voice-manifest.json";
import enyasu from "./enyasu.lines.json";
import enyasuVoice from "./enyasu.voice-manifest.json";
import { BUFFETT, BUFFETT3, BUFFETT4, BUFFETT5, ENYASU, LOAN, SCENEDEMO } from "./episode";
import loan from "./loan.lines.json";
import loanVoice from "./loan.voice-manifest.json";
import en from "./lines.en.json";
import ja from "./lines.json";
import enVoice from "./voice-manifest.en.json";
import jaVoice from "./voice-manifest.json";

/**
 * Language of the video. Chosen when rendering:
 *   REMOTION_LANG=en npx remotion render DenkidaiTalk …
 */
export const EN = process.env.REMOTION_LANG === "en";

if (EN && (ENYASU || LOAN || BUFFETT || BUFFETT3 || BUFFETT4 || BUFFETT5 || SCENEDEMO)) {
  throw new Error("Only the first episode has an English version");
}

type Line = { id: string; text: string; say?: string; voice?: string };
type Script = {
  host: string;
  /** Topic palette, by id or name (palettes.json) */
  palette?: string;
  title?: string;
  /** End-card notice; episodes without one use the default text */
  disclaimer?: string;
  lines: Line[];
};
export const script: Script = BUFFETT5
  ? buffett5
  : BUFFETT4
  ? buffett4
  : BUFFETT3
  ? buffett3
  : BUFFETT
  ? buffett
  : SCENEDEMO
    ? scenedemo
    : LOAN
    ? loan
    : ENYASU
      ? enyasu
      : EN
        ? en
        : ja;
// The demo's manifest holds estimated lengths only; it has no recordings.
export const voiceSeconds: Record<string, number> = BUFFETT5
  ? buffett5Voice
  : BUFFETT4
  ? buffett4Voice
  : BUFFETT3
  ? buffett3Voice
  : BUFFETT
  ? buffettVoice
  : SCENEDEMO
    ? scenedemoVoice
    : LOAN
  ? loanVoice
  : ENYASU
  ? enyasuVoice
  : EN
    ? enVoice
    : jaVoice;
export const voiceDir = BUFFETT5
  ? "talk/voice-buffett5"
  : BUFFETT4
  ? "talk/voice-buffett4"
  : BUFFETT3
  ? "talk/voice-buffett3"
  : BUFFETT
  ? "talk/voice-buffett"
  : SCENEDEMO
    ? "talk/voice-scenedemo"
    : LOAN
  ? "talk/voice-loan"
  : ENYASU
  ? "talk/voice-enyasu"
  : EN
    ? "talk/voice-en"
    : "talk/voice";

// On-screen strings are written in Japanese in shots.ts; this maps them to English.
const DICT: Record<string, string> = {
  // tags and chapter cards
  "1か所目": "STOP 1",
  "2か所目": "STOP 2",
  "3か所目": "STOP 3",
  "1か所目　アメリカの食卓": "STOP 1 · THE KITCHEN TABLE",
  "2か所目　投票所": "STOP 2 · THE POLLING PLACE",
  "3か所目　株式市場": "STOP 3 · THE STOCK MARKET",
  アメリカの食卓: "The American\nkitchen table",
  投票所: "The polling place",
  株式市場: "The stock market",
  "ここからは、\nボクなりの読み": "From here,\nmy own read",
  ボクなりの読み: "MY READ",
  今日の道のり: "TODAY'S ROUTE",
  最後に1個だけ: "ONE LAST THING",
  // maps
  アメリカ: "USA",
  日本: "JAPAN",
  カナダ: "CANADA",
  メキシコ: "MEXICO",
  大西洋: "ATLANTIC",
  太平洋: "PACIFIC OCEAN",
  オハイオ: "Ohio",
  オハイオ州: "Ohio",
  オハイオ州ほか: "Ohio and elsewhere",
  ワシントン: "Washington",
  ニューヨーク: "New York",
  東京: "Tokyo",
  "東京・兜町": "Kabutocho, Tokyo",
  食卓: "Kitchen table",
  // short labels for the map, where the chapter titles would not fit
  "map:投票所": "Polls",
  "map:株式市場": "Stock market",
  住民投票: "Local votes",
  議会の選挙: "Congress election",
  請求書と住民投票: "Bills & local votes",
  半導体株: "Chip stocks",
  日経平均: "Nikkei 225",
  ここは点線: "a dotted line here",
  "47件のうち21件": "21 of the 47 measures",
  "11月5日": "Nov. 5",
  "11月6日": "Nov. 6",
  // big words and charts
  電気代: "Power bills",
  "1割以上": "+10%",
  "家庭の電気料金　2024年から": "Home electricity prices since 2024",
  "米エネルギー情報局の統計（ロイター報道）":
    "U.S. EIA data, as reported by Reuters",
  データセンターが押し上げた分: "Pushed up by data centers",
  "卸電力価格への影響（ダラス連銀の試算）":
    "Effect on wholesale power prices (Dallas Fed estimate)",
  アメリカの半導体株指数: "U.S. semiconductor index",
  "11月5日、1日の下落率（外為どっとコム）":
    "One-day fall on Nov. 5 (Gaitame.com)",
  "日経平均株価（終値）": "Nikkei 225 (closing price)",
  "−3,643円": "−¥3,643",
  "+3,385円": "+¥3,385",
  "11月6日は過去3番目の下げ幅（日本経済新聞）":
    "Nov. 6 was the third-largest point drop on record (Nikkei)",
  "11月12日の終値まで（日本経済新聞、株探）":
    "Through the close on Nov. 12 (Nikkei, Kabutan)",
  "「AIのせいで電気代が上がる」と心配している人":
    "People who worry AI will make electricity cost more",
  "ロイター／イプソス世論調査（2026年6月、約4,500人）":
    "Reuters/Ipsos poll (June 2026, about 4,500 people)",
  "住民投票で、建設を制限する側が勝った数":
    "Local votes won by the side restricting construction",
  件: "",
  データセンターを投票の決め手にした人:
    "Voters who called data centers crucial to their vote",
  "4人に1人": "1 in 4",
  AP通信の有権者調査: "AP voter survey",
  "同じ週の月曜〜木曜、どれだけ下がった？":
    "Same week, Monday to Thursday: how far did each fall?",
  "6倍近い差": "Nearly a sixfold gap",
  "11月2日〜5日、終値から計算": "Nov. 2–5, calculated from closing prices",
  "6万円": "¥60,000",
  // side notes
  ちなみに: "BY THE WAY",
  ほかの見方: "OTHER VIEWS",
  "データセンターって？": "What is a data center?",
  "AIを動かすコンピューターを、大量に並べた建物":
    "A building packed with the computers that run AI",
  "AI向けの大型施設、1か所が使う電気":
    "Electricity used by one large AI-focused site",
  "10万世帯分": "100,000 homes",
  "国際エネルギー機関（IEA）の報告書「Energy and AI」":
    "International Energy Agency, “Energy and AI”",
  "心配ごとは、電気代だけじゃない": "The power bill isn't the only worry",
  "地元の水への影響を「強く心配」している人":
    "Extremely or very concerned about local water",
  "コンピューターの冷却に、大量の水を使うため":
    "Cooling the computers takes a lot of water",
  "AP通信・NORC／シカゴ大学の世論調査（2026年7月）":
    "AP-NORC / University of Chicago poll (July 2026)",
  "中間選挙って？": "What are the midterms?",
  "大統領の任期（4年）の真ん中にある、議会の選挙":
    "Congressional elections held halfway through a president's four-year term",
  大統領選挙: "Presidential",
  中間選挙: "Midterms",
  "下院は全議席、上院はおよそ3分の1が改選":
    "All House seats and about a third of the Senate are up",
  "残りの1件：ノースダコタ州ハーウッド（人口約850人）":
    "The one exception: Harwood, North Dakota (pop. about 850)",
  "開票が済んだ45件（AP通信が伝えた集計）、ブルームバーグ":
    "Of 45 measures counted (tally reported by the AP); Bloomberg",
  "SOX（フィラデルフィア半導体株指数）": "SOX (PHLX Semiconductor Index)",
  "半導体に関わる、約30社の株価をまとめた指数":
    "An index of about 30 chip-related companies",
  "エヌビディア、ブロードコム、AMD など": "Nvidia, Broadcom, AMD and others",
  アメリカ市場に上場する半導体関連株が対象:
    "Covers chip-related stocks listed in the U.S.",
  "株が下がった理由は、1つじゃない": "There wasn't just one reason stocks fell",
  "① データセンター規制への警戒": "1. Fear of data center restrictions",
  "② アメリカの金利が上がりそう": "2. U.S. interest rates look set to rise",
  "③ 半導体の会社の決算が物足りない": "3. Chip-company earnings fell short",
  "OANDA証券、外為どっとコムなどの市場解説":
    "Market commentary from OANDA Japan, Gaitame.com and others",
  // quotations
  スティーブン・サンダースさん: "Stephen Sanders",
  "テキサス州ラボック　データセンター反対グループの共同設立者（共和党員）":
    "Co-founder of a data center protest group in Lubbock, Texas (Republican)",
  "AP通信の取材に（2026年11月）": "To the Associated Press, November 2026",
  ダン・ディオリオさん: "Dan Diorio",
  "業界団体「データセンター連合」":
    "Data Center Coalition, an industry association",
  建設の一時停止を公約して当選した人たちについて:
    "On election winners who pledged moratoriums",
  "AP通信のインタビューで（2026年11月）":
    "In an interview with the Associated Press, November 2026",
  ドミニク・トゥブランさん: "Dominique Toublan",
  "バークレイズ　米国クレジット戦略責任者":
    "Head of U.S. credit strategy, Barclays",
  "11月4日付のレポート（CNBCが報道）":
    "Research note dated Nov. 4, as reported by CNBC",
  // end card and credits
  "写真：": "Photo: ",
  "バラバラのニュースを、1本の線に。":
    "Scattered news, connected into one line.",
  "※この動画は特定の金融商品の売買を勧めるものではありません。　※写真は資料写真で、ニュースの現場を写したものではありません。":
    "This video is not a recommendation to buy or sell any financial product. Photos are stock images, not pictures of the events described.",
};

const JAPANESE = /[぀-ヿ一-鿿]/;

/** Translate an on-screen string. In English mode a missing entry is an error, so nothing slips through in Japanese. */
export const t = (s: string, where?: "map"): string => {
  if (!EN) return s;
  const hit = (where ? DICT[`${where}:${s}`] : undefined) ?? DICT[s];
  if (hit !== undefined) return hit;
  if (JAPANESE.test(s)) throw new Error(`No English text for: ${s}`);
  return s;
};
