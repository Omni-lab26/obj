import { router, useScrollToTop } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { openApply, requireLogin } from '@/components/flows';
import { Icon } from '@/components/Icon';
import { Page } from '@/components/Page';
import { PostCard } from '@/components/PostCard';
import { StatusFade } from '@/components/StatusFade';
import { Chips, Empty, MiniBtn, pressable } from '@/components/ui';
import { useShrinkOnScroll } from '@/hooks/useTabBar';
import { getComments, getPosts, ME, setLocal, useLocal } from '@/lib/data';
import { countComments } from '@/lib/format';
import { t } from '@/i18n';
import { colors, radius, space } from '@theme';

// みんなの投稿。ページ左上の題名と説明は出さない（オーナー指定）。
export default function People() {
  const { me, apply } = useLocal();
  const insets = useSafeAreaInsets();
  const onScroll = useShrinkOnScroll();
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useScrollToTop(ref);
  const [f, setF] = useState('hot');
  const posts = getPosts();
  const tags = [...new Set(posts.map((p) => p.tag))];
  const heat = (id: string, up: number) => up + countComments(getComments(id)) * 2;
  const list = posts.filter((p) => f === 'hot' || f === 'new' || p.tag === f);
  if (f === 'hot') list.sort((a, b) => heat(b.id, b.up) - heat(a.id, a.up));
  else list.sort((a, b) => a.min - b.min);
  const state = me ? apply : 'none';
  return (
    <Page>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}>
        <Chips
          items={[
            { key: 'hot', label: t('post.hot') },
            { key: 'new', label: t('post.new') },
            ...tags.map((x) => ({ key: x, label: x.replace('#', '') })),
          ]}
          value={f}
          onChange={setF}
        />
        {state === 'ok' ? (
          <Pressable accessibilityRole="button" onPress={() => router.push('/compose')} style={pressable(styles.gate)}>
            <Face who={ME} size={34} />
            <Text style={styles.write}>{t('gate.okT')}</Text>
            <Icon name="pen" size={17} color={colors.accent} />
          </Pressable>
        ) : (
          <View style={styles.gate}>
            <View style={{ flex: 1 }}>
              <Text style={styles.gateT}>{t(state === 'pending' ? 'gate.pendingT' : 'gate.askT')}</Text>
              <Text style={styles.gateS}>{t(state === 'pending' ? 'gate.pendingS' : 'gate.askS')}</Text>
              {/* サーバーがない間だけ：認められたあとの画面も試せるようにする */}
              {state === 'pending' ? (
                <MiniBtn label={t('gate.preview')} onPress={() => setLocal({ apply: 'ok' })} />
              ) : null}
            </View>
            {state === 'none' ? (
              <MiniBtn on label={t('gate.ask')} onPress={() => requireLogin('write', openApply)} />
            ) : null}
          </View>
        )}
        {list.length ? (
          list.map((p) => <PostCard key={p.id} p={p} />)
        ) : (
          <Empty title={t(posts.length ? 'post.emptyTag' : 'people.empty')} />
        )}
      </Animated.ScrollView>
      <StatusFade />
    </Page>
  );
}

const styles = StyleSheet.create({
  gate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 60,
    marginHorizontal: space.page,
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  gateT: { color: colors.text, fontSize: 13.5, fontWeight: '700' },
  gateS: { color: colors.muted, fontSize: 11.5, lineHeight: 17, marginTop: 2 },
  write: { flex: 1, color: colors.muted, fontSize: 13.5 },
});
