// データの出入り口。画面はここだけを通す（CLAUDE.md）。
// いまはデモデータ（demo.json）を返す。Supabase につないだら、同じ関数の中身を差し替える。
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import demo from './demo.json';
import { setLang } from '../../i18n';
import { arrangeFeed, hasMuted, topComment, type CommentSort } from '../format';
import { DEFAULT_LOCAL, flip, LOCAL_KEY, readLocal, writeLocal, type Local, type Me } from '../local';
import { GROUP_PEOPLE, INVITES, ME, NEXT, PEOPLE, POSTERS, SEEN } from './sample';
import type { Article, Comment, Genre, Message, Notice, Room, UserPost } from './types';

export { ICON_COUNT, INVITE_PEOPLE, ME } from './sample';

const articles = (demo.articles as unknown as Article[]).map(withVideo);
let posts = demo.posts as unknown as UserPost[];
let rooms = demo.rooms as unknown as Room[];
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

// ---- 変わる値。端末に残す分（local）と、サーバーがないと残らない分（state）に分ける
let local: Local = DEFAULT_LOCAL;
/** 端末に残す値を変える。変えたら画面に知らせて、保存する */
const keep = (p: Partial<Local>) => {
  local = { ...local, ...p };
  if (p.lang) setLang(p.lang);
  AsyncStorage.setItem(LOCAL_KEY, writeLocal(local)).catch(() => {});
  emit();
};
/** 起動時に1回読む。読めなくても、はじめの値で始める */
export const loadLocal = async () => {
  try {
    local = readLocal(await AsyncStorage.getItem(LOCAL_KEY));
  } catch {
    // 端末の保存が使えないときは、はじめの値のまま
  }
  setLang(local.lang);
  emit();
};
export const useLocal = (): Local => {
  useDataVersion();
  return local;
};
export const getLocal = (): Local => local;
export const setLocal = keep;

type State = { discussions: Record<string, Comment[]>; noticesRead: boolean };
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
  discussions: JSON.parse(JSON.stringify(demo.discussions)) as Record<string, Comment[]>,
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
const visible = (who: string, text: string) => !local.blocked.includes(who) && !hasMuted(text, local.words);
export const getPosts = (): UserPost[] => posts.filter((p) => p.who === ME || visible(p.who, p.t));
export const getPost = (id: string): UserPost | undefined => posts.find((p) => p.id === id);
export const getPostsBy = (who: string): UserPost[] => posts.filter((p) => p.who === who);
/** ログインしていない人には、チャットもお知らせもない */
export const getRooms = (): Room[] =>
  local.me
    ? rooms.filter((r) => r.kind === 'group' || !local.blocked.includes(r.name)).sort((a, b) => a.at - b.at)
    : [];
export const getRoom = (id: string): Room | undefined => getRooms().find((r) => r.id === id);
export const getNotices = (): Notice[] =>
  !local.me ? [] : state.noticesRead ? notices.map((n) => ({ ...n, unread: false })) : notices;
export const hasUnreadNotices = (): boolean => getNotices().some((n) => n.unread);
export const getGenres = (): Genre[] => genres;
export const getGenre = (name: string): Genre | undefined => genres.find((g) => g.name === name);
export const getGenreFeed = (g: Genre): Article[] =>
  articles.filter((a) => g.ids?.includes(a.id) || a.tag === `#${g.name}`);
export const firstGenreOf = (id: string): string | undefined => genresOf(id)[0];
export const getVideos = () => demo.videos as [id: string, title: string, len: string][];
export const getNext = () => NEXT;
/** ホームの並び。フォローしたジャンルを同じ日の中で先に、興味なしを後ろに回す */
export const getHomeFeed = (): Article[] =>
  arrangeFeed(
    articles,
    (a) => a.when.split('）')[0],
    (a) => genresOf(a.id).some((g) => local.follows.includes(g)),
    (a) =>
      genresOf(a.id).some((g) => local.hidden.includes(g)) && !genresOf(a.id).some((g) => local.follows.includes(g))
  );

// ---- 人
export const getPeople = (): string[] => PEOPLE.filter((p) => !local.blocked.includes(p));
export const isPoster = (who: string) => (who === ME ? local.apply === 'ok' : POSTERS.includes(who));
/** 画面に出す名前（自分は、決めた表示名） */
export const nameOf = (who: string): string => (who === ME ? (local.me?.name ?? ME) : who);
export const roleOf = (who: string): string =>
  who === ME ? (local.me?.showRole ? local.me.role : '') : (roles[who] ?? '');
export const bioOf = (who: string): string => (who === ME ? (local.me?.bio ?? '') : (bios[who] ?? ''));
/** 人のアイコン（見本の画像の名前）。ないときは undefined */
export const faceOf = (who: string): string | undefined => (who !== ME && faces[who] ? `sq${faces[who]}` : undefined);
/** 自分で選んだサンプルのアイコンの番号（0 は選んでいない） */
export const iconOf = (who: string): number => (who === ME ? (local.me?.icon ?? 0) : 0);
const walk = (list: Comment[], fn: (c: Comment) => void) =>
  list.forEach((c) => {
    fn(c);
    walk(c.kids, fn);
  });
export type Written = { c: Comment; at: { id: string; title: string; post?: boolean } };
/** 議論に書かれた声を、記事・投稿の題名といっしょに集める */
export const getWritten = (): Written[] => {
  const out: Written[] = [];
  for (const [id, list] of Object.entries(state.discussions)) {
    const a = getArticle(id);
    const p = a ? undefined : getPost(id);
    if (!a && !p) continue;
    const title = a?.title ?? p?.t.split('\n')[0] ?? '';
    walk(list, (c) => !c.gone && out.push({ c, at: { id, title, post: !!p } }));
  }
  return out;
};
export const getCommentsBy = (who: string): Written[] =>
  getWritten()
    .filter((x) => x.c.who === who)
    .sort((a, b) => a.c.min - b.c.min);
/** 自分の予想（投票した記事）。本人だけに見せる */
export const getMyVotes = () =>
  articles.flatMap((a) =>
    (a.blocks ?? []).flatMap((b) =>
      b.t === 'poll' && local.votes[b.id] !== undefined
        ? [{ a, q: b.q, pick: b.opts[local.votes[b.id]]?.[0] ?? '' }]
        : []
    )
  );
const membersOf = (r: Room): string[] => (r.kind === 'dm' ? [r.name] : (r.people ?? GROUP_PEOPLE[r.id] ?? []));
export const getMembers = membersOf;
/** 部屋のアイコン。作ったグループ・招待のグループは番号の模様、見本のグループは見本の画像 */
export const roomIcon = (r: Room): { icon?: number; img?: string } =>
  r.kind === 'dm' || !r.icon ? {} : r.people ? { icon: r.icon } : { img: `sq${r.icon}` };
/** 1対1で話せるのは、同じグループにいる人だけ */
export const canMessage = (who: string): boolean =>
  !!local.me && !local.blocked.includes(who) && rooms.some((r) => r.kind === 'group' && membersOf(r).includes(who));
export const getInvite = (code: string) => INVITES[code];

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
  return topComment(
    getComments(id).filter((c) => !c.gone && visible(c.who, c.t)),
    (c) => isLiked(c.id)
  );
};

/** 記事の声の数と、もらった▲の合計。どの画面でもこの数を出す（一覧と開いた先で数が食い違わないように） */
export const getVoices = (id: string): { n: number; up: number } => {
  let n = 0;
  let up = 0;
  walk(getComments(id), (c) => {
    n++;
    up += c.up + (isLiked(c.id) ? 1 : 0);
  });
  return { n, up };
};
/** 声の多い順（同じなら元の並び＝新しい順） */
export const mostTalked = (list: Article[]): Article[] =>
  list
    .map((a) => ({ a, n: getVoices(a.id).n }))
    .sort((x, y) => y.n - x.n)
    .map((x) => x.a);

const START = Date.now(); // 見本の「○分前」は、アプリを開いた時刻から数える
/** 議論を前に見た時刻。はじめての記事では undefined（線を出さない） */
export const getSeen = (id: string): number | undefined =>
  local.seen[id] ?? (SEEN[id] === undefined ? undefined : START - SEEN[id] * 60000);
export const isNewSince = (c: Comment, since: number | undefined): boolean =>
  since !== undefined && !c.gone && c.who !== ME && START - c.min * 60000 > since;
export const countNew = (id: string, since: number | undefined): number => {
  let n = 0;
  walk(getComments(id), (c) => isNewSince(c, since) && n++);
  return n;
};
/** 議論を見終わった時刻を残す（新しい 200 件ぶんだけ） */
export const markSeen = (id: string) => {
  const rest = Object.entries(local.seen).filter(([k]) => k !== id);
  keep({ seen: Object.fromEntries([...rest, [id, Date.now()] as const].slice(-200)) });
};
/** 最新の配信を確かめる。サーバーにつないだら、ここで取りに行く */
export const refreshFeed = async () => {
  await new Promise((r) => setTimeout(r, 900));
  emit();
};

export const isSaved = (id: string) => local.saved.includes(id);
export const voteOf = (pollId: string): number | undefined => local.votes[pollId];
export const isLiked = (commentId: number) => local.liked.includes(`c:${commentId}`);
export const isPostLiked = (id: string) => local.liked.includes(`p:${id}`);
export const getCommentSort = (): CommentSort => local.commentSort;

// ---- 書く（端末に残る）
export const toggleSave = (id: string): boolean => {
  keep({ saved: flip(local.saved, id) });
  return isSaved(id);
};
export const vote = (pollId: string, i: number) => keep({ votes: { ...local.votes, [pollId]: i } });
export const toggleLike = (commentId: number) => keep({ liked: flip(local.liked, `c:${commentId}`) });
export const togglePostLike = (id: string) => keep({ liked: flip(local.liked, `p:${id}`) });
export const setCommentSort = (by: CommentSort) => keep({ commentSort: by });
/** フォローと興味なしは、どちらか一方だけ */
export const toggleFollow = (g: string): boolean => {
  keep({ follows: flip(local.follows, g), hidden: local.hidden.filter((x) => x !== g) });
  return local.follows.includes(g);
};
export const toggleHidden = (g: string): boolean => {
  keep({ hidden: flip(local.hidden, g), follows: local.follows.filter((x) => x !== g) });
  return local.hidden.includes(g);
};
export const toggleBell = (g: string): boolean => {
  keep({ bells: flip(local.bells, g) });
  return local.bells.includes(g);
};
export const toggleBlock = (who: string): boolean => {
  keep({ blocked: flip(local.blocked, who) });
  return local.blocked.includes(who);
};
export const addRecent = (q: string) => {
  const s = q.trim();
  if (s) keep({ recents: [s, ...local.recents.filter((x) => x !== s)].slice(0, 8) });
};
export const signIn = (name: string, via: string) =>
  keep({ me: { name: name.trim(), role: '', showRole: true, bio: '', icon: 0, via }, welcomed: true });
export const updateMe = (p: Partial<Me>) => local.me && keep({ me: { ...local.me, ...p } });
/** ログアウト。保存やフォローは端末に残す */
export const signOut = () => keep({ me: null, welcomed: false });
/** アカウントの削除。端末に残した値も全部消す（書いたコメントの名前は消えた人になる） */
export const deleteAccount = () => {
  Object.values(state.discussions).forEach((l) => walk(l, (c) => c.who === ME && (c.who = '')));
  keep({ ...DEFAULT_LOCAL });
};

// ---- 書く（サーバーにつなぐまでは、アプリを閉じると消える）
export const markNoticesRead = () => {
  if (state.noticesRead || !local.me) return;
  state.noticesRead = true;
  emit();
};
const findComment = (list: Comment[], id: number): Comment | undefined => {
  let hit: Comment | undefined;
  walk(list, (c) => c.id === id && (hit = c));
  return hit;
};
/** コメントを書く。parentId があれば、その人への返信としてその下に付ける */
export const addComment = (id: string, text: string, parentId?: number): Comment => {
  const c = C(ME, text, 0, 0);
  const parent = parentId == null ? undefined : findComment(getComments(id), parentId);
  if (parent) parent.kids.push(c);
  else getComments(id).unshift(c);
  keep({ writes: local.writes + 1 });
  return c;
};
export const editComment = (id: string, commentId: number, text: string) => {
  const c = findComment(getComments(id), commentId);
  if (!c) return;
  c.t = text;
  c.edited = true;
  emit();
};
/** 消す。返信がある声は「削除されたコメント」として残し、ない声は一覧から外す */
export const deleteComment = (id: string, commentId: number) => {
  const drop = (l: Comment[]): Comment[] =>
    l
      .filter((c) => !(c.id === commentId && !c.kids.length))
      .map((c) => (c.id === commentId ? { ...c, gone: true } : { ...c, kids: drop(c.kids) }));
  state.discussions[id] = drop(getComments(id));
  emit();
};
let seq = 0;
export const addPost = (p: { t: string; tag: string; url?: string; quote?: string }): UserPost => {
  const dom = p.url?.replace(/^https?:\/\//, '').split('/')[0];
  const post: UserPost = {
    id: `my${++seq}`,
    who: ME,
    min: 0,
    up: 0,
    tag: p.tag,
    t: p.t,
    quote: p.quote,
    link: dom ? { dom, title: p.url ?? dom, url: p.url } : undefined,
  };
  posts = [post, ...posts];
  state.discussions[post.id] = [];
  keep({ writes: local.writes + 1 });
  return post;
};
export const deletePost = (id: string) => {
  posts = posts.filter((p) => p.id !== id);
  emit();
};

const editRoom = (id: string, fn: (r: Room) => Room) => {
  rooms = rooms.map((r) => (r.id === id ? fn(r) : r));
  emit();
};
const lineOf = (m: Message) => m.t || getArticle(m.share ?? '')?.title || getPost(m.post ?? '')?.t || '';
export const sendMessage = (id: string, m: Omit<Message, 'me'>) =>
  editRoom(id, (r) => ({ ...r, at: 0, sub: lineOf(m), msgs: [...r.msgs, { ...m, me: 1, at: 0 }] }));
export const readRoom = (id: string) => getRoom(id)?.n && editRoom(id, (r) => ({ ...r, n: 0 }));
export const muteRoom = (id: string) => editRoom(id, (r) => ({ ...r, quiet: !r.quiet }));
export const deleteMessage = (id: string, i: number) =>
  editRoom(id, (r) => ({ ...r, msgs: r.msgs.filter((_, k) => k !== i) }));
const newCode = () => Math.random().toString(36).slice(2, 8).padEnd(6, '0');
export const renewCode = (id: string) => editRoom(id, (r) => ({ ...r, code: newCode() }));
export const leaveRoom = (id: string) => {
  rooms = rooms.filter((r) => r.id !== id);
  emit();
};
export const createRoom = (name: string, icon: number, people: string[], notes: string[]): Room => {
  const r: Room = {
    id: `g${++seq}`,
    kind: 'group',
    icon,
    name: name.trim(),
    at: 0,
    sub: notes[0] ?? '',
    n: 0,
    members: people.length + 1,
    people,
    mine: true,
    code: newCode(),
    msgs: notes.map((sys) => ({ sys, t: '' })),
  };
  rooms = [r, ...rooms];
  emit();
  return r;
};
/** その人との1対1を開く。なければ作る */
export const openDm = (who: string, note: string): string => {
  const id = `dm-${who}`;
  if (!rooms.some((r) => r.id === id)) {
    rooms = [{ id, kind: 'dm', name: who, at: 0, sub: '', n: 0, msgs: [{ sys: note, t: '' }] }, ...rooms];
    emit();
  }
  return id;
};
export const joinInvite = (code: string, people: string[], note: string): string => {
  const v = INVITES[code];
  if (v && !rooms.some((r) => r.id === code)) {
    rooms = [
      {
        id: code,
        kind: 'group',
        icon: v.icon,
        name: v.name,
        at: 0,
        sub: note,
        n: 0,
        members: v.members + 1,
        people,
        msgs: [{ sys: note, t: '' }],
      },
      ...rooms,
    ];
    emit();
  }
  return code;
};
