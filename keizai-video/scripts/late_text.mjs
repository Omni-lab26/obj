// 場面の最初の行で、要点の文字や図がすぐ出るかを調べる。
// 使い方: node scripts/late_text.mjs buffett4
// 「その言葉を言った時に出す」指定（word）しかない行は、行のあいだ画面が空になりやすい。
import { build } from "esbuild";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
const ep = process.argv[2];
const out = `out/.late-${ep}.mjs`;
await build({ entryPoints: [`src/talk/${ep}.shots.ts`], bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
const mod = await import(pathToFileURL(fs.realpathSync(out)).href);
const shots = Object.values(mod).find((v) => Array.isArray(v) && v[0]?.lines);
const lines = Object.fromEntries(JSON.parse(fs.readFileSync(`src/talk/${ep}.lines.json`, "utf8")).lines.map((l) => [l.id, l.text]));
const big = (it) =>
  (it.kind === "text" && (it.size ?? 0) >= 36) || ["box", "clip", "count", "grid", "bar", "card", "letter", "pin", "region"].includes(it.kind);
let n = 0;
for (const s of shots) {
  const items = s.scene.items ?? [];
  const seen = new Set();
  for (const id of s.lines) {
    const here = items.filter((it) => it.cue === id && big(it));
    const now = here.filter((it) => !it.word);
    const carried = items.filter((it) => seen.has(it.cue) && big(it) && it.until !== id && !(it.until && seen.has(it.until)));
    if (now.length === 0 && carried.length === 0) {
      n++;
      const late = here.map((it) => `${it.text ?? it.kind}@${it.word}`).join(" / ");
      console.log(`${id}  bg=${s.scene.bg}  ${lines[id] ?? ""}\n      遅れて出る: ${late || "なし"}`);
    }
    seen.add(id);
  }
}
console.log(`最初に何も出ない行: ${n}`);
fs.unlinkSync(out);
