import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { GuestGate } from '@/components/flows';
import { Icon, type IconName } from '@/components/Icon';
import { Page } from '@/components/Page';
import { openArticle } from '@/components/PostCard';
import { Poster } from '@/components/Poster';
import { openSheet } from '@/components/Sheet';
import { Chips, Empty, Header, MiniBtn, pressable, RoundBtn } from '@/components/ui';
import { NoticeKinds } from '@/components/settings/Choices';
import { getArticle, getNotices, getRoom, markNoticesRead, roomIcon, useLocal } from '@/lib/data';
import type { Notice } from '@/lib/data/types';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { blockColors, colors, radius, space } from '@theme';

const KINDS = {
  talk: ['reply', 'react', 'mention'],
  feed: ['post', 'breaking', 'note', 'deep'],
  group: ['group', 'invite', 'approve'],
} as const;
type Kind = 'all' | keyof typeof KINDS;

export default function Notifications() {
  const { me } = useLocal();
  const insets = useSafeAreaInsets();
  const [k, setK] = useState<Kind>('all');
  // 開いたときの未読の印は、この画面にいる間は残す。閉じたら既読にする（ベルの点も消える）
  const [seen, setSeen] = useState(false);
  useEffect(() => () => markNoticesRead(), []);
  const all = getNotices();
  const list = all.filter((n) => k === 'all' || (KINDS[k] as readonly string[]).includes(n.type));
  const days = [...new Set(list.map((n) => n.day))];
  const unread = !seen && all.some((n) => n.unread);
  return (
    <Page>
      <Header
        title={t('notice.title')}
        right={
          me ? (
            <RoundBtn
              icon="gear"
              label={t('notice.settings')}
              onPress={() => openSheet({ title: t('settings.kinds'), body: () => <NoticeKinds /> })}
            />
          ) : null
        }
      />
      {me ? (
        <Chips
          items={(['all', 'talk', 'feed', 'group'] as const).map((x) => ({ key: x, label: t(`notice.${x}`) }))}
          value={k}
          onChange={setK}
        />
      ) : null}
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {!me ? (
          <GuestGate why="plain" icon="bell" title={t('notice.guest')} sub={t('notice.guestSub')} />
        ) : list.length ? null : (
          <Empty icon="bell" title={t(all.length ? 'notice.emptyKind' : 'notice.empty')} />
        )}
        {unread && k === 'all' ? (
          <View style={styles.read}>
            <MiniBtn label={t('notice.readAll')} onPress={() => setSeen(true)} />
          </View>
        ) : null}
        {days.map((d) => (
          <View key={d}>
            <Text style={styles.day} accessibilityRole="header">
              {d}
            </Text>
            {list
              .filter((n) => n.day === d)
              .map((n, i) => (
                <Item key={`${d}${i}${n.text}`} n={n} unread={!seen && !!n.unread} />
              ))}
          </View>
        ))}
      </ScrollView>
    </Page>
  );
}

const go = (n: Notice) => {
  if (n.type === 'invite') router.push('/invite/london');
  else if (n.type === 'approve') router.dismissTo('/people');
  else if (n.room) router.push({ pathname: '/room/[id]', params: { id: n.room } });
  else if (n.art) openArticle(n.art, true);
};

function Item({ n, unread }: { n: Notice; unread: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${unread ? `${t('notice.unread')}、` : ''}${n.text}${n.q ? `、${n.q}` : ''}、${n.at}`}
      onPress={() => go(n)}
      style={pressable([styles.row, unread && styles.unread])}>
      <Lead n={n} />
      <View style={{ flex: 1 }}>
        <PhraseText style={styles.t} text={n.text} />
        {n.q ? <PhraseText style={styles.q} numberOfLines={2} text={n.q} tail /> : null}
        <Text style={styles.at}>{n.at}</Text>
      </View>
      {unread ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

/** 左の絵：人からの知らせは相手の顔、配信は表紙、グループはその印。右下に種類の小さな印を重ねる */
function Lead({ n }: { n: Notice }) {
  const a = getArticle(n.art ?? '');
  const r = getRoom(n.room ?? '');
  const mark: IconName =
    n.type === 'react'
      ? 'upFilled'
      : n.type === 'invite' || n.type === 'group'
        ? 'people'
        : n.type === 'approve'
          ? 'check'
          : 'reply';
  const feed = !n.who && !r && a;
  return (
    <View style={styles.lead}>
      {feed ? (
        <View style={styles.art}>
          <Poster a={a} img={`sq${a.img}`} mini />
        </View>
      ) : (
        <Face who={n.who ?? r?.name ?? 'Orchard'} size={42} square={!!r} {...(r ? roomIcon(r) : {})} />
      )}
      {feed ? null : (
        <View style={styles.mark}>
          <Icon name={mark} size={11} color={blockColors.ink} strokeWidth={2.4} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  read: { alignItems: 'flex-end', paddingHorizontal: space.page - 4 },
  day: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: space.page,
    paddingTop: 14,
    paddingBottom: 6,
  },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: space.page, paddingVertical: 12 },
  unread: { backgroundColor: 'rgba(255,255,255,0.03)' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent, marginTop: 7 },
  lead: { width: 46, height: 46 },
  art: { width: 42, height: 42, borderRadius: radius.thumbSm, overflow: 'hidden' },
  mark: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.bg,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  t: { color: colors.text, fontSize: 13.5, lineHeight: 20 },
  q: { color: colors.muted, fontSize: 12.5, lineHeight: 18, marginTop: 2 },
  at: { color: colors.muted, fontSize: 11, marginTop: 4 },
});
