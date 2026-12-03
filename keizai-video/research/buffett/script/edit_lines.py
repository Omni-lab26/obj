"""Edit src/talk/buffett.lines.json by final line ids, renumber within sections, add subtitle splits and check the rules.
    python edit_lines.py   (edits are listed in EDITS / AFTER / SAY below)
"""
import json, re, sys
from pathlib import Path
P = Path(__file__).resolve().parents[3] / "src/talk/buffett.lines.json"

def bar(t):
    t = t.replace("|", "")
    if len(t) <= 30: return t
    mid = len(t) / 2
    c = [i for i, ch in enumerate(t[:-2]) if ch == "、"]
    if not c: return t
    i = min(c, key=lambda i: abs(i + 1 - mid))
    return t[:i + 1] + "|" + t[i + 1:]

def apply(edits, after, say, drop_say=()):
    d = json.loads(P.read_text())
    out = []
    for l in d["lines"]:
        i = l["id"]
        if i in edits:
            l = {"id": i, "text": edits[i]}  # a changed line loses its old reading
        if i in say: l["say"] = say[i]
        if i in drop_say: l.pop("say", None)
        out.append(l)
        for t in after.get(i, []):
            out.append({"id": i + "+", "text": t})
    n = {}
    for l in out:
        s = l["id"][0]; n[s] = n.get(s, 0) + 1
        l["id"] = f"{s}{n[s]:02d}"
        l["text"] = l["text"] if "|" in l["text"] else bar(l["text"])
    d["lines"] = out
    P.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
    bad = []
    for l in out:
        t = l["text"].replace("|", "")
        for s in re.findall(r"[^。]+。?", t):
            if len(s) > 40: bad.append((l["id"], "long", len(s)))
        if t.rstrip("、").count("、") > 2: bad.append((l["id"], "commas"))
        for w in ["述べ", "伝えています", "としています", "といいます", "配信", "構え"]:
            if w in t: bad.append((l["id"], "news", w))
    ends = [re.sub(r"[。、]$", "", l["text"]) for l in out]
    for k in range(2, len(ends)):
        if all(x.endswith("んです") for x in ends[k - 2:k + 1]): bad.append((out[k]["id"], "3x んです"))
    chars = sum(len(l["text"].replace("|", "")) for l in out)
    print("lines", len(out), "chars", chars, "problems", bad)

if __name__ == "__main__":
    EDITS = {
        "b02": "答えから言うと、|ほぼ全部が、期限つきで寄付に回る計画です。",
        "c14": "理由の1つは、死んだ人の手に縛られないため、でした。",
        "d03": "日本総研の試算だと、|相続されるお金は、年に約46兆円だそうです。",
        "d04": "2022年には、|受け取る側の半分以上が、60歳以上でした。",
        "d05": "お金が、高齢の人から、|高齢の人へ渡ることが多いんです。",
        "d06": "寄付のほうも見てみると、|日本の個人の寄付は、2024年で約2兆円です。",
        "d08": "同じ年のアメリカの個人の寄付と比べると、|日本はその約30分の1です。",
        "d09": "日本財団が2022年に、|60歳から79歳の人に聞いた調査があります。",
        "e01": "バフェットさんは2024年の手紙で、|子どもに残すお金について、こう書いています。",
    }
    AFTER = {"b10": ["財団がいつまでに使い切るかは、|まだはっきりしないそうです。"]}
    SAY = {
        "d09": "にっぽんざいだんが2022年に、60歳から79歳の人に聞いた調査があります。",
        "b07": "ゆいごんも、誰でも読めるように、公開すると書いていました。",
        "c08": "去年の手紙に、こんないちぶんがあります。",
    }
    apply(EDITS, AFTER, SAY)
