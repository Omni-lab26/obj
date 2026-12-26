import { router } from 'expo-router';
import type { RefObject } from 'react';
import type { View } from 'react-native';

// 一覧の絵が、そのまま広がって記事の表紙になる動き。押した絵の場所を記事の画面へ渡す。
export type From = { x: number; y: number; w: number; h: number };
const FRESH = 1500; // これより前に押した分は使わない（あとで別の道から開いたときに動かさない）
let last: { id: string; at: number; from: From } | null = null;
const waiting = new Map<string, (f: From) => void>();

/** 絵の場所を測ってから記事を開く。測れなければ、そのまま開く */
export const openGrowing = (id: string, ref: RefObject<React.ComponentRef<typeof View> | null>) => {
  const go = () => router.push({ pathname: '/article/[id]', params: { id } });
  const el = ref.current;
  if (!el) return go();
  el.measureInWindow((x, y, w, h) => {
    if (w > 0 && h > 0) {
      const from = { x, y, w, h };
      last = { id, at: Date.now(), from };
      waiting.get(id)?.(from); // 前に開いた画面が残っているときは、見える前に小さくしておく
    }
    go();
  });
};
export const peekFrom = (id: string): From | null =>
  last && last.id === id && Date.now() - last.at < FRESH ? last.from : null;
export const onGrow = (id: string, fn: (f: From) => void) => {
  waiting.set(id, fn);
  return () => {
    if (waiting.get(id) === fn) waiting.delete(id);
  };
};
