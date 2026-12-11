"""Build src/talk/buffett4.lines.json from the v4 script markdown (run from keizai-video)."""
import json, re
md = open("research/buffett/script/台本_第4版_波.md", encoding="utf-8").read()
lines = []
for m in re.finditer(r"^- \*\*([a-z]\d+[a-z]?)\*\*　(.+)$", md, re.M):
    lid, text = m.group(1), m.group(2).strip()
    say = text.replace("|", "")
    for a, b in [("%", "パーセント"), ("遺言", "ゆいごん"), ("灌漑", "かんがい"), ("解かす", "とかす"),
                 ("解かさ", "とかさ"), ("1株", "ひとかぶ"), ("1日あたり", "いちにちあたり"),
                 ("A株", "エーかぶ"), ("B株", "ビーかぶ"), ("上位6件", "じょうい、ろっけん"), ("2日後", "ふつかご"), ("2日で", "ふつかで"), ("、2日。", "、ふつか。"), ("1人", "ひとり")]:
        say = say.replace(a, b)
    FIX = {"b02": "25兆円と聞くと、ぎんこうの、よきんみたいな、現金を思い浮かべませんか。", "c20": "ただ、ぜんいん、いっちには、困るところもあります。", "b09": "せんきゅうひゃくごじゅうはちねんに、さんまんせんごひゃくドルで買った家です。",
           "d23": "フォーブス・ウクライナによると、ことし9月までで、推定にせんおくえんを超えます。",
           "h05": "これから20年で、やく、にせんおくドルを使う見込みです。",
           "a02b": "バフェットさんは、バークシャー・ハサウェイという会社を、1965年から60年も、ひきいてきた投資家です。",
           "a10d": "長女が2つ、ちょうなんと、じなんが、1つずつ。何に使っているかは、あとで1つずつ見ていきますね。",
           "g06b": "子どもたちは、2004年に亡くなったお母さんの遺産から、ひとり、いっせんまんドルずつ受け取っています。"}
    say = FIX.get(lid, say)
    d = {"id": lid, "text": text}
    if say != text.replace("|", ""):
        d["say"] = say
    lines.append(d)
out = {
    "host": "gemini",
    "palette": "株・決算・マーケット",
    "title": "バフェットの遺産25兆円はどこへ？　4つの財団と、配る3人の子ども",
    "disclaimer": "※この動画は特定の銘柄の売買をすすめるものではありません。　※円の額は2026年12月1日のレート（1ドル159.62円）で計算しています。　※写真は資料写真です。",
    "lines": lines,
}
json.dump(out, open("src/talk/buffett4.lines.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(lines), "lines;", sum(1 for l in lines if "say" in l), "with say")
for l in lines:
    if "say" in l: print(l["id"], l["say"])
