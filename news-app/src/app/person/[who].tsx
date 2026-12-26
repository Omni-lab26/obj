import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { block, openMenu, openShareLink, requireLogin, safetyRows } from '@/components/flows';
import { MemberCard } from '@/components/MemberCard';
import { Page } from '@/components/Page';
import { PostCard } from '@/components/PostCard';
import { Btn, Chips, Empty, Header, Note, RoundBtn } from '@/components/ui';
import { WrittenRow } from '@/components/WrittenRow';
import { bioOf, canMessage, getCommentsBy, getPostsBy, openDm, useLocal } from '@/lib/data';
import { personUrl } from '@/constants/links';
import { t } from '@/i18n';
import { colors, space } from '@theme';

// ほかの人のプロフィール。書いた数や▲の合計は出さない（人を数字で並べない）
export default function Person() {
  const { who } = useLocalSearchParams<{ who: string }>();
  const { blocked, me } = useLocal();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<'comments' | 'posts'>('comments');
  const off = blocked.includes(who);
  const written = getCommentsBy(who);
  const posts = getPostsBy(who);
  const message = () =>
    requireLogin('chat', () => {
      if (!canMessage(who)) return;
      router.push({ pathname: '/room/[id]', params: { id: openDm(who, t('room.dmNote', { who })) } });
    });
  return (
    <Page>
      <Header
        title={who}
        right={
          <RoundBtn
            icon="more"
            label={t('common.more')}
            onPress={() =>
              openMenu([
                { icon: 'share', label: t('menu.share'), onPress: () => openShareLink(who, personUrl(who)) },
                ...safetyRows(who),
              ])
            }
          />
        }
      />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <View style={styles.top}>
          <MemberCard who={who} />
          {off ? null : <Text style={styles.bio}>{bioOf(who) || t('person.noBio')}</Text>}
          {off ? null : !me || canMessage(who) ? (
            <Btn icon="chat" label={t('person.message')} onPress={message} />
          ) : (
            <Note style={{ textAlign: 'center' }}>{t('person.noMessage')}</Note>
          )}
        </View>
        {off ? (
          <Empty
            icon="block"
            title={t('person.blocked')}
            sub={t('person.blockedSub')}
            action={t('person.unblock')}
            onAction={() => block(who)}
          />
        ) : (
          <>
            <Chips
              items={[
                { key: 'comments', label: t('me.comments') },
                { key: 'posts', label: t('person.posts') },
              ]}
              value={tab}
              onChange={setTab}
            />
            {tab === 'comments' ? (
              written.length ? (
                written.map((x) => <WrittenRow key={x.c.id} x={x} />)
              ) : (
                <Empty title={t('person.noComments')} />
              )
            ) : posts.length ? (
              posts.map((p) => <PostCard key={p.id} p={p} />)
            ) : (
              <Empty title={t('person.noPosts')} />
            )}
          </>
        )}
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.page, paddingBottom: 14, gap: 14 },
  bio: { color: colors.text, fontSize: 14, lineHeight: 22, paddingHorizontal: 4 },
});
