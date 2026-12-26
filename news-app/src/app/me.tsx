import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { GuestGate } from '@/components/flows';
import { MemberCard } from '@/components/MemberCard';
import { Page } from '@/components/Page';
import { ArticleRow, PostCard } from '@/components/PostCard';
import { Btn, Chips, Empty, Header, Note, pressable, RoundBtn, Row } from '@/components/ui';
import { WrittenRow } from '@/components/WrittenRow';
import {
  bioOf,
  getCommentsBy,
  getFeed,
  getMyVotes,
  getPost,
  getPostsBy,
  getRooms,
  ME,
  roomIcon,
  useLocal,
  mostTalked,
} from '@/lib/data';
import { t } from '@/i18n';
import { colors, fonts, radius, space } from '@theme';

const TABS = ['comments', 'saved', 'votes', 'groups'] as const;
type Tab = (typeof TABS)[number];
const SORTS = ['Saved', 'Date', 'Hot'] as const;

// 自分のプロフィール。数字と予想は、ここ（本人）にだけ出す
export default function Me() {
  const { me } = useLocal();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>(me ? 'comments' : 'saved');
  const written = getCommentsBy(ME);
  const groups = getRooms().filter((r) => r.kind === 'group');
  const posts = getPostsBy(ME);
  const ups = [...written.map((x) => x.c.up), ...posts.map((p) => p.up)].reduce((n, x) => n + x, 0);
  return (
    <Page>
      <Header
        title={t('me.title')}
        right={<RoundBtn icon="gear" label={t('settings.title')} onPress={() => router.push('/settings')} />}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {me ? (
          <View style={styles.top}>
            <MemberCard who={ME} />
            <Text style={[styles.bio, !me.bio && { color: colors.muted }]}>{bioOf(ME) || t('me.noBio')}</Text>
            <View style={styles.stats}>
              {[
                [written.length, t('me.comments')],
                [ups, t('me.ups')],
                [groups.length, t('me.groups')],
              ].map(([n, label]) => (
                <View key={label} style={styles.stat} accessible accessibilityLabel={`${label} ${n}`}>
                  <Text style={styles.statN}>{n}</Text>
                  <Text style={styles.statT}>{label}</Text>
                </View>
              ))}
            </View>
            <Note style={{ textAlign: 'center' }}>{t('me.only')}</Note>
            <Btn icon="pen" label={t('me.edit')} onPress={() => router.push('/edit')} />
          </View>
        ) : (
          <GuestGate why="plain" icon="user" title={t('me.guest')} sub={t('me.guestSub')} />
        )}
        <Chips
          items={TABS.filter((k) => me || k === 'saved').map((k) => ({ key: k, label: t(`me.${k}`) }))}
          value={me ? tab : 'saved'}
          onChange={setTab}
        />
        {!me || tab === 'saved' ? (
          <Saved />
        ) : tab === 'comments' ? (
          written.length || posts.length ? (
            <>
              {posts.map((p) => (
                <PostCard key={p.id} p={p} />
              ))}
              {written.map((x) => (
                <WrittenRow key={x.c.id} x={x} />
              ))}
            </>
          ) : (
            <Empty title={t('me.noComments')} />
          )
        ) : tab === 'votes' ? (
          getMyVotes().length ? (
            getMyVotes().map(({ a, q, pick }) => (
              <Pressable
                key={`${a.id}${q}`}
                accessibilityRole="link"
                onPress={() => router.push({ pathname: '/article/[id]', params: { id: a.id } })}
                style={pressable(styles.vote)}>
                <Text style={styles.voteQ}>{q}</Text>
                <Text style={styles.voteP}>
                  {t('me.myPick')}：<Text style={{ color: colors.accent, fontWeight: '700' }}>{pick}</Text>
                </Text>
                <Text style={styles.voteA} numberOfLines={1}>
                  {a.when.split(' · ')[0]} · {a.title}
                </Text>
              </Pressable>
            ))
          ) : (
            <Empty title={t('me.noVotes')} />
          )
        ) : groups.length ? (
          <View style={styles.list}>
            {groups.map((r) => (
              <Row
                key={r.id}
                label={r.name}
                sub={t('group.count', { n: r.members ?? 1 })}
                right={<Face who={r.name} size={36} square {...roomIcon(r)} />}
                onPress={() => router.push({ pathname: '/room/[id]', params: { id: r.id } })}
              />
            ))}
          </View>
        ) : (
          <Empty title={t('me.noGroups')} action={t('group.new')} onAction={() => router.push('/group/new')} />
        )}
      </ScrollView>
    </Page>
  );
}

/** 保存した記事と投稿。並べ方を選べる */
function Saved() {
  const { saved } = useLocal();
  const [by, setBy] = useState<(typeof SORTS)[number]>('Saved');
  const at = (id: string) => saved.indexOf(id);
  const kept = getFeed().filter((a) => saved.includes(a.id));
  const list = by === 'Hot' ? mostTalked(kept) : kept;
  if (by === 'Saved') list.sort((a, b) => at(b.id) - at(a.id));
  const posts = [...saved].reverse().flatMap((id) => getPost(id) ?? []);
  if (!list.length && !posts.length) return <Empty icon="save" title={t('library.savedEmpty')} />;
  return (
    <>
      {list.length > 1 ? (
        <Chips items={SORTS.map((k) => ({ key: k, label: t(`me.sort${k}`) }))} value={by} onChange={setBy} />
      ) : null}
      {list.map((a) => (
        <ArticleRow key={a.id} a={a} />
      ))}
      {posts.map((p) => (
        <PostCard key={p.id} p={p} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.page, paddingBottom: 14, gap: 14 },
  bio: { color: colors.text, fontSize: 14, lineHeight: 22, paddingHorizontal: 4 },
  stats: { flexDirection: 'row', borderRadius: radius.card, backgroundColor: colors.surface, paddingVertical: 14 },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statN: { color: colors.text, fontSize: 20, fontFamily: fonts.monoBold },
  statT: { color: colors.muted, fontSize: 11 },
  list: { paddingHorizontal: 2 },
  vote: {
    paddingHorizontal: space.page,
    paddingVertical: 14,
    gap: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  voteQ: { color: colors.text, fontSize: 14.5, lineHeight: 21, fontWeight: '700' },
  voteP: { color: colors.textSoft, fontSize: 13 },
  voteA: { color: colors.muted, fontSize: 11.5 },
});
