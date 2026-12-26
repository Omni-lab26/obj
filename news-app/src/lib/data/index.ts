// データの出入り口。画面はここだけを通す（CLAUDE.md）。
// いまはデモデータ（demo.json）を返す。Supabase につないだら、同じ関数の中身を差し替える。
import { useSyncExternalStore } from 'react';

import demo from './demo.json';
import { topComment, type CommentSort } from '../format';
import type { Article, Comment, Genre, Notice, Room, UserPost } from './types';

const articles = (demo.articles as unknown as Article[]).map(withVideo);
const posts = demo.posts as unknown as UserPost[];
const rooms = demo.rooms as unknown as Room[];
const notices = demo.notifications as unknown as Notice[];
const genres = demo.genres as unknown as Genre[];
const roles = demo.roles as Record<string, string>;
const bios = demo.bios as Record<string, string>;
const faces = demo.faces as Record<string, number>;

// YouTube の解説がある記事は、記事の上にも同じ動画を置く（2026-11-05 オーナー決定）
function withVideo(a: Article): Article {
  if (!a.vlen || !a.blocks || a.blocks.some((b) => b.t === 'video')) return a;
  return { ...a, blocks: [{ t: 'video', len: a.vlen, title: a.title, img: a.img }, ...a.blocks] };
}

// ---- 変わる値（保存・コメント・投票）は小さな入れ物に入れ、変わったら画面に知らせる
type State = {
  saved: Set<string>;
  votes: Record<string, number>;
  discussions: Record<string, Comment[]>;
  liked: Set<number>;
  commentSort: CommentSort; // コメントの並び順は、その人の好み（記事をまたいで覚えておく）
  noticesRead: boolean; // お知らせを開いたら、すべて既読にする
};
let cid = 1000;
const C = (who: string, t: string, up: number, min: number, kids: Comment[] = []): Comment => ({
  id: ++cid,
  who,
  t,
  up,
  min,
  kids,
});
const state: State = {
  saved: new Set(['boj']),
  votes: {},
  discussions: JSON.parse(JSON.stringify(demo.discussions)) as Record<string, Comment[]>,
  liked: new Set(),
  commentSort: 'top',
  noticesRead: false,
};
let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
/** データが変わったら描き直すための印 */
export const useDataVersion = () =>
  useSyncExternalStore(
    subscribe,
    () => version,
    () => version
  );

// ---- 読む
export const getFeed = (): Article[] => articles;
export const getArticle = (id: string): Article | undefined => articles.find((a) => a.id === id);
const genresOf = (id: string) => genres.filter((g) => g.ids?.includes(id)).map((g) => g.name);
/** あわせて読みたい：同じジャンルが多い順（同じなら新しい順）。ひとことと本文がまだの記事は出さない */
export const getRelated = (id: string, n = 4): Article[] => {
  const mine = genresOf(id);
  return articles
    .filter((a) => a.id !== id && a.type !== 'note' && !a.placeholder)
    .map((a, i) => ({ a, i, score: genresOf(a.id).filter((g) => mine.includes(g)).length }))
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .slice(0, n)
    .map((x) => x.a);
};
/** ジャンルの入口に出す記事：そのジャンルの並びで、本文がある記事を先に */
export const getGenreLead = (g: Genre): Article | undefined => {
  const list = (g.ids ?? [])
    .map((id) => articles.find((a) => a.id === id))
    .filter((a): a is Article => !!a && a.type !== 'note');
  return list.find((a) => !a.placeholder) ?? list[0];
};
/** 記事の YouTube の長さ（記事の上の動画から。なければ一覧用の値） */
export const videoLen = (a: Article): string | undefined => {
  const v = (a.blocks ?? []).find((b) => b.t === 'video');
  return (v?.t === 'video' ? v.len : undefined) ?? a.vlen;
};
export const getPosts = (): UserPost[] => posts;
export const getRooms = (): Room[] => rooms;
export const getNotices = (): Notice[] => (state.noticesRead ? notices.map((n) => ({ ...n, unread: false })) : notices);
export const hasUnreadNotices = (): boolean => getNotices().some((n) => n.unread);
export const getGenres = (): Genre[] => genres;
export const roleOf = (who: string): string => roles[who] ?? '';
export const bioOf = (who: string): string => bios[who] ?? '';
/** 人のアイコン（見本の画像の名前）。ないときは undefined */
export const faceOf = (who: string): string | undefined => (faces[who] ? `sq${faces[who]}` : undefined);

export const getComments = (id: string): Comment[] =>
  state.discussions[id] ??
  (state.discussions[id] = [
    C('k.mori', 'ここは素直に織り込み済みだと思う。', 14, 30, [C('s.tanaka', '同意。ただ債券の反応は鈍い', 5, 20)]),
    C('Mia Chen', 'Interesting read. Volumes were light though.', 8, 44),
    C('y.okada', '個人的には来週のデータが本番', 3, 60),
  ]);

/** ホームのカードに1行だけ出す、いちばん▲の多い声。議論がまだない記事では undefined */
export const getTopVoice = (id: string): Comment | undefined => {
  if (!(id in demo.discussions)) return undefined; // 仮の声（getComments の見本）は出さない
  return topComment(getComments(id), (c) => isLiked(c.id));
};

export const isSaved = (id: string) => state.saved.has(id);
export const voteOf = (pollId: string): number | undefined => state.votes[pollId];
export const isLiked = (commentId: number) => state.liked.has(commentId);
export const getCommentSort = (): CommentSort => state.commentSort;

// ---- 書く
export const toggleSave = (id: string): boolean => {
  if (state.saved.has(id)) state.saved.delete(id);
  else state.saved.add(id);
  emit();
  return state.saved.has(id);
};
export const vote = (pollId: string, i: number) => {
  state.votes[pollId] = i;
  emit();
};
export const toggleLike = (commentId: number) => {
  if (state.liked.has(commentId)) state.liked.delete(commentId);
  else state.liked.add(commentId);
  emit();
};
export const markNoticesRead = () => {
  if (state.noticesRead) return;
  state.noticesRead = true;
  emit();
};
export const setCommentSort = (by: CommentSort) => {
  state.commentSort = by;
  emit();
};
const findComment = (list: Comment[], id: number): Comment | undefined => {
  for (const c of list) {
    if (c.id === id) return c;
    const k = findComment(c.kids, id);
    if (k) return k;
  }
  return undefined;
};
/** コメントを書く。parentId があれば、その人への返信としてその下に付ける */
export const addComment = (id: string, text: string, parentId?: number): Comment => {
  const c = C('あなた', text, 0, 0);
  const parent = parentId == null ? undefined : findComment(getComments(id), parentId);
  if (parent) parent.kids.push(c);
  else getComments(id).unshift(c);
  emit();
  return c;
};
