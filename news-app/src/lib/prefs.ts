// 端末に覚えておく設定。形が変わったら PREFS_VERSION を上げ、readPrefs で古い形を今の形に直す。
// 保存キーに製品名を入れない（改名で設定が消えるため）。
export type Look = 'standard' | 'blocks';
export type Prefs = { look: Look };

export const PREFS_KEY = 'app.prefs';
export const PREFS_VERSION = 1;
export const DEFAULT_PREFS: Prefs = { look: 'standard' };

/** 保存した文字列を読む。足りない項目・知らない値・こわれた中身は、はじめの値で補う */
export const readPrefs = (raw: string | null): Prefs => {
  if (!raw) return DEFAULT_PREFS;
  try {
    const p = JSON.parse(raw) as { look?: unknown } | null;
    return { look: p?.look === 'blocks' ? 'blocks' : DEFAULT_PREFS.look };
  } catch {
    return DEFAULT_PREFS;
  }
};
export const writePrefs = (p: Prefs) => JSON.stringify({ v: PREFS_VERSION, ...p });
