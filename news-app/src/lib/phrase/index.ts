// 題名などを、言葉の切れ目で折り返す（「振り返／る」「です／。」のような1文字だけの行を出さない）。
// 切れ目の見つけ方と重み（model.json）は BudouX の日本語モデル。
// BudouX — Copyright 2021 Google LLC, Apache License 2.0（https://github.com/google/budoux）。
// npm の入口は HTML を読む部品も連れてきてスマホで動かないので、必要な計算だけをここに書き直した。
import model from './model.json';

type Group = Record<string, number>;
const M = model as Record<string, Group>;
const TOTAL = Object.values(M).reduce((n, g) => n + Object.values(g).reduce((p, q) => p + q, 0), 0);
// 名前の数字は見る文字の位置（BudouX と同じ）：[はじまり, 文字数]
const WINDOWS: Record<string, [number, number]> = {
  UW1: [-3, 1],
  UW2: [-2, 1],
  UW3: [-1, 1],
  UW4: [0, 1],
  UW5: [1, 1],
  UW6: [2, 1],
  BW1: [-2, 2],
  BW2: [-1, 2],
  BW3: [0, 2],
  TW1: [-3, 3],
  TW2: [-2, 3],
  TW3: [-1, 3],
  TW4: [0, 3],
};

// 重みの計算では切れてしまう言葉
const KEEP = [['据え', '置き']];

/** 文を、折り返してよいまとまりに分ける */
export const phrases = (text: string): string[] => {
  const ch = [...text];
  const out: string[] = [];
  let cur = '';
  ch.forEach((c, i) => {
    if (i) {
      let score = -TOTAL;
      for (const [name, [from, n]] of Object.entries(WINDOWS)) {
        const at = i + from;
        if (at >= 0 && at + n <= ch.length) score += 2 * (M[name]?.[ch.slice(at, at + n).join('')] ?? 0);
      }
      if (score > 0) {
        out.push(cur);
        cur = '';
      }
    }
    cur += c;
  });
  if (cur) out.push(cur);
  // 1文字だけのまとまりと、切ってはいけない言葉は、となりとつなぐ
  return out.reduce<string[]>((l, p) => {
    const prev = l[l.length - 1];
    const joined =
      prev !== undefined && ([...prev].length === 1 || KEEP.some(([a, b]) => prev.endsWith(a) && p.startsWith(b)));
    return joined ? [...l.slice(0, -1), prev + p] : [...l, p];
  }, []);
};

const JA = /[\u3040-\u30ff\u4e00-\u9fff]/;
const WJ = '\u2060'; // 見えない「ここで折り返さない」の印
const LONG = 12; // これより長いまとまりは、つなぐと行が大きく空くので、つながない
const TAIL = 4; // 最後の行に残す、最低の文字数

const glue = (s: string) =>
  [...s].reduce((o, c, i, all) => (i && !/\s/.test(c) && !/\s/.test(all[i - 1]) ? o + WJ + c : o + c), '');
const cache = new Map<string, string>();
const memo = (key: string, make: () => string) => {
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (cache.size > 400) cache.clear();
  const v = make();
  cache.set(key, v);
  return v;
};
/** 最後のまとまりが短すぎるときは、前のまとまりとつなぐ */
const joinTail = (list: string[]) => {
  const l = [...list];
  while (l.length > 1 && [...l[l.length - 1]].length < TAIL) l.splice(-2, 2, l[l.length - 2] + l[l.length - 1]);
  return l;
};

/** 題名・ひとこと・問い：まとまりの途中では折り返さない（日本語だけ。英語はそのまま） */
export const byPhrase = (text: string): string =>
  JA.test(text)
    ? memo(`p${text}`, () =>
        text
          .split('\n')
          .map((line) =>
            joinTail(phrases(line))
              .map((p) => ([...p].length > LONG ? p : glue(p)))
              .join('')
          )
          .join('\n')
      )
    : text;

/** 札や時刻のような短い言葉：途中では折り返さない */
export const oneLine = (text: string): string => glue(text);

/** 本文：最後の行に1〜3文字だけが残らないようにする（途中はふつうに折り返す） */
export const noOrphan = (text: string): string =>
  JA.test(text)
    ? memo(`t${text}`, () =>
        text
          .split('\n')
          .map((row) => {
            const l = joinTail(phrases(row));
            const last = l.pop() ?? '';
            return l.join('') + ([...last].length > LONG ? last : glue(last));
          })
          .join('\n')
      )
    : text;
