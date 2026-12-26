"""Build src/talk/buffett5.lines.json from the v5 script markdown (run from keizai-video)."""
import json, re
md = open("research/buffett/script/台本_第5版_バフェット後.md", encoding="utf-8").read()
lines = []
for m in re.finditer(r"^- \*\*([a-z]\d+[a-z]?)\*\*　(.+)$", md, re.M):
    lid, text = m.group(1), m.group(2).strip()
    say = text.replace("|", "")
    for a, b in [("%", "パーセント"), ("遺言", "ゆいごん"), ("灌漑", "かんがい"), ("解かす", "とかす"),
                 ("解かさ", "とかさ"), ("1株", "ひとかぶ"), ("1日あたり", "いちにちあたり"),
                 ("A株", "エーかぶ"), ("B株", "ビーかぶ"), ("上位6件", "じょうい、ろっけん"), ("2日後", "ふつかご"), ("2日で", "ふつかで"), ("、2日。", "、ふつか。"), ("1人", "ひとり"),
                 ("S&P500", "エスアンドピーごひゃく"), ("CEO", "シーイーオー"), ("CNBC", "シーエヌビーシー"), ("GE", "ジーイー"),
                 ("IPS", "アイピーエス"), ("AP通信", "エーピーつうしん"), ("1,500分の1", "せんごひゃくぶんのいち")]:
        say = say.replace(a, b)
    FIX = {}
    say = FIX.get(lid, say)
    d = {"id": lid, "text": text}
    if say != text.replace("|", ""):
        d["say"] = say
    lines.append(d)
out = {
    "host": "gemini",
    "palette": "株・決算・マーケット",
    "title": "バフェットがいない世界で、何が変わるのか　会社・日本・財団・わたしたちのお金",
    "disclaimer": "※この動画は特定の銘柄の売買をすすめるものではありません。　※円の額は2026年12月1日のレート（1ドル159.62円）で計算しています。　※写真と映像は資料です。",
    "lines": lines,
}
json.dump(out, open("src/talk/buffett5.lines.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(lines), "lines;", sum(1 for l in lines if "say" in l), "with say")
for l in lines:
    if "say" in l: print(l["id"], l["say"])
