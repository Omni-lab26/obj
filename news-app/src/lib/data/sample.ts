// サーバーにつなぐまでの見本（人・招待・次の予告）。demo.json は mock から作った記事と議論なので、画面のために足す分はここに置く。
export const ME = 'あなた'; // 自分を表す内部の名前。画面には nameOf() で表示名を出す

export const PEOPLE = ['s.tanaka', 'Mia Chen', 'k.mori', 'y.okada', 'David Ruiz', 'a.ishii', 'h.kato', 'n.sato'];
/** 投稿を認められた人 */
export const POSTERS = ['s.tanaka', 'Mia Chen', 'y.okada', 'k.mori', 'n.sato', 'h.kato', 'David Ruiz'];
export const GROUP_PEOPLE: Record<string, string[]> = {
  macro: ['y.okada', 's.tanaka', 'k.mori', 'a.ishii', 'h.kato', 'n.sato'],
  fx: ['Mia Chen', 'k.mori', 'h.kato'],
};
export const INVITES: Record<string, { name: string; by: string; members: number; icon: number; about: string }> = {
  london: {
    name: 'London macro desk',
    by: 'David Ruiz',
    members: 9,
    icon: 4,
    about: 'ロンドンの朝に、欧州の金利と為替の話をするグループです。英語と日本語どちらでも。',
  },
};
export const INVITE_PEOPLE = ['David Ruiz', 'Mia Chen', 'h.kato', 'a.ishii'];
/** 次の配信の予告（オーナーが任意で入れる。ないときは null にすると何も出ない） */
export const NEXT: { title: string; when: string } | null = {
  title: '来週の米CPI、どこを見ればいい？',
  when: '11月12日ごろ',
};
/** 選べるアイコンの数（見本の画像がないときは、名前と番号から決まる模様になる） */
export const ICON_COUNT = 12;
/** 前に議論を見たのが何分前か（「前に読んだ所」の線の見本。一度見た記事は、本当に見た時刻を使う） */
export const SEEN: Record<string, number> = { boj: 11 };
