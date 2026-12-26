import { router, useScrollToTop } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { GuestGate } from '@/components/flows';
import { Page } from '@/components/Page';
import { StatusFade } from '@/components/StatusFade';
import { Chips, Empty, SlabOrFab } from '@/components/ui';
import { useShrinkOnScroll } from '@/hooks/useTabBar';
import { getRooms, roomIcon, useLocal } from '@/lib/data';
import { ago } from '@/lib/format';
import { t } from '@/i18n';
import { colors, feedback, fonts, layout, space } from '@theme';

const KINDS = ['all', 'dm', 'group'] as const;

// チャット。ページ左上の題名は出さない（オーナー指定）。上で「すべて・個人・グループ」を切りかえる。
export default function Chat() {
  const insets = useSafeAreaInsets();
  const { me } = useLocal();
  const onScroll = useShrinkOnScroll();
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useScrollToTop(ref);
  const [f, setF] = useState<'all' | 'dm' | 'group'>('all');
  const rooms = getRooms().filter((r) => f === 'all' || r.kind === f);
  return (
    <Page>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130 }}>
        {me ? (
          <Chips items={KINDS.map((k) => ({ key: k, label: t(`chat.${k}`) }))} value={f} onChange={setF} />
        ) : (
          <GuestGate why="chat" icon="chat" title={t('room.guest')} sub={t('room.guestSub')} />
        )}
        {!me || rooms.length ? null : (
          <Empty icon="chat" title={t(f === 'dm' ? 'room.noDm' : f === 'group' ? 'room.noGroup' : 'chat.empty')} />
        )}
        {rooms.map((r) => (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/room/[id]', params: { id: r.id } })}
            style={({ pressed }) => [styles.row, pressed && { opacity: feedback.pressedOpacity }]}>
            <Face who={r.name} size={48} square={r.kind === 'group'} {...roomIcon(r)} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>
                {r.name}
                {r.quiet ? <Text style={styles.quiet}> · {t('room.muted')}</Text> : null}
              </Text>
              <Text style={styles.sub} numberOfLines={1}>
                {r.sub}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <Text style={styles.at}>{ago(r.at)}</Text>
              {r.n ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeT}>{r.n}</Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        ))}
      </Animated.ScrollView>
      <StatusFade />
      {/* 下のタブの上に浮かせる */}
      {me ? (
        <SlabOrFab
          label={t('group.new')}
          onPress={() => router.push('/group/new')}
          bottom={insets.bottom + layout.tabBarBottom + layout.tabBarHeight + 14}
        />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: space.page, paddingVertical: 12 },
  name: { color: colors.text, fontSize: 14, fontWeight: '700' },
  quiet: { color: colors.muted, fontSize: 11, fontWeight: '400' },
  sub: { color: colors.muted, fontSize: 13, marginTop: 2 },
  at: { color: colors.muted, fontSize: 11, fontFamily: fonts.mono },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeT: { color: colors.white, fontSize: 11, fontWeight: '700' },
});
