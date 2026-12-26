// 端末に残す値（保存・投票・▲・フォロー・設定・名前）。サーバーにつないだら、ログインした人の分はサーバーを正とする。
// 形が変わったら LOCAL_VERSION を上げ、readLocal で古い形を今の形に直す。保存キーに製品名を入れない。
export type NotifyKey = 'video' | 'breaking' | 'note' | 'deep' | 'reply' | 'react' | 'group';
export type AskKey = 'notify' | 'role' | 'icon' | 'genres';
export type Me = { name: string; role: string; showRole: boolean; bio: string; icon: number; via: string };

export type Local = {
  me: Me | null; // null はログインしていない
  welcomed: boolean; // ようこそを見た
  opens: number; // ホームを開いた回数（ジャンルを聞くタイミングに使う）
  writes: number; // 書いた回数（職種・アイコンを聞くタイミングに使う）
  asked: Record<AskKey, number>; // 同じことを聞いた回数（2回まで）
  saved: string[];
  votes: Record<string, number>;
  seen: Record<string, number>; // 議論を最後に見た時刻（ミリ秒）。「前に読んだ所」の線に使う
  liked: string[]; // 'c:107' はコメント、'p:p1' は投稿
  follows: string[];
  bells: string[];
  hidden: string[]; // 興味なしにしたジャンル
  blocked: string[];
  words: string[]; // ミュートした言葉
  recents: string[]; // 最近さがしたもの
  commentSort: 'top' | 'new';
  notifyOn: boolean; // お知らせを受け取ると答えた
  notify: Record<NotifyKey, boolean>;
  quiet: '' | '23:00-7:00' | '0:00-6:00' | '22:00-8:00';
  dm: 'group' | 'talked' | 'none';
  apply: 'none' | 'pending' | 'ok';
  lang: 'auto' | 'ja' | 'en';
};

export const LOCAL_KEY = 'app.local';
export const LOCAL_VERSION = 1;
export const DEFAULT_LOCAL: Local = {
  me: null,
  welcomed: false,
  opens: 0,
  writes: 0,
  asked: { notify: 0, role: 0, icon: 0, genres: 0 },
  saved: [],
  votes: {},
  seen: {},
  liked: [],
  follows: [],
  bells: [],
  hidden: [],
  blocked: [],
  words: [],
  recents: [],
  commentSort: 'top',
  notifyOn: false,
  notify: { video: true, breaking: true, note: false, deep: true, reply: true, react: false, group: true },
  quiet: '23:00-7:00',
  dm: 'group',
  apply: 'none',
  lang: 'auto',
};

const CHOICES: Partial<Record<keyof Local, readonly string[]>> = {
  commentSort: ['top', 'new'],
  quiet: ['', '23:00-7:00', '0:00-6:00', '22:00-8:00'],
  dm: ['group', 'talked', 'none'],
  apply: ['none', 'pending', 'ok'],
  lang: ['auto', 'ja', 'en'],
};
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
/** 決まった項目だけを、同じ種類の値のときに取りこむ */
const pick = <T extends Record<string, unknown>>(v: unknown, base: T): T =>
  Object.fromEntries(
    Object.entries(base).map(([k, d]) => [k, isObj(v) && typeof v[k] === typeof d ? v[k] : d])
  ) as unknown as T;

const EMPTY_ME: Me = { name: '', role: '', showRole: true, bio: '', icon: 0, via: '' };

/** 保存した文字列を読む。足りない項目・知らない値・こわれた中身は、はじめの値で補う */
export const readLocal = (raw: string | null): Local => {
  let p: Record<string, unknown> = {};
  try {
    const x: unknown = raw ? JSON.parse(raw) : null;
    if (isObj(x)) p = x;
  } catch {
    // こわれていたら、はじめの値で始める
  }
  const out = { ...DEFAULT_LOCAL } as Record<string, unknown>;
  for (const [k, d] of Object.entries(DEFAULT_LOCAL) as [keyof Local, unknown][]) {
    const v = p[k];
    if (k === 'me') {
      const me = pick(v, EMPTY_ME);
      out.me = me.name.trim() ? me : null;
    } else if (k === 'votes' || k === 'seen') {
      out[k] = isObj(v) ? Object.fromEntries(Object.entries(v).filter(([, n]) => typeof n === 'number')) : {};
    } else if (Array.isArray(d)) out[k] = strings(v);
    else if (isObj(d)) out[k] = pick(v, d);
    else if (CHOICES[k]) out[k] = CHOICES[k]?.includes(v as string) ? v : d;
    else out[k] = typeof v === typeof d ? v : d;
  }
  return out as Local;
};
export const writeLocal = (l: Local) => JSON.stringify({ v: LOCAL_VERSION, ...l });

/** 一覧に入れる・外す（入っていれば外す） */
export const flip = (list: string[], x: string): string[] =>
  list.includes(x) ? list.filter((y) => y !== x) : [...list, x];
