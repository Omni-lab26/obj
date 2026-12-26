import { blockColors as c } from '@theme';

// 写真のない人の顔：名前から決まる、面と丸の組み合わせ（同じ名前なら、いつも同じ形と色）
const PAIRS: [string, string][] = [
  [c.cream, c.dot],
  [c.blue, c.cream],
  [c.lime, c.green],
  [c.violet, c.cream],
  [c.green, c.cream],
  [c.peach, c.blue],
  [c.cream, c.blue],
  [c.lime, c.peach],
];
const CELLS = [
  (x: number, y: number) => `M${x} ${y}h11.5a11.5 11.5 0 0 1-11.5 11.5z`,
  (x: number, y: number) => `M${x + 11.5} ${y}v11.5a11.5 11.5 0 0 1-11.5-11.5z`,
  (x: number, y: number) => `M${x} ${y + 11.5}v-11.5a11.5 11.5 0 0 1 11.5 11.5z`,
  (x: number, y: number) => `M${x} ${y + 11.5}a11.5 11.5 0 0 1 11.5-11.5v11.5z`,
  (x: number, y: number) => `M${x} ${y}h11.5v11.5h-11.5z`,
];
const AT: [number, number][] = [
  [0, 0],
  [12.5, 0],
  [0, 12.5],
  [12.5, 12.5],
];

export const quiltOf = (name: string) => {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  const next = (n: number) => {
    h = (Math.imul(h ^ (h >>> 13), 1274126177) + 97) >>> 0;
    return (h >>> 7) % n;
  };
  const [ink, dot] = PAIRS[next(PAIRS.length)];
  const at = next(4);
  const d = AT.map(([x, y], i) => (i === at ? '' : CELLS[next(CELLS.length)](x, y))).join('');
  return { ink, dot, d, cx: AT[at][0] + 5.75, cy: AT[at][1] + 5.75 };
};
