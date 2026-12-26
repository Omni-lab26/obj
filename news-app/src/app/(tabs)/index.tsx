import { Redirect, router, useScrollToTop } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Face } from '@/components/Face';
import { FeedCard } from '@/components/FeedCards';
import { GenreAsk } from '@/components/flows';
import { Icon } from '@/components/Icon';
import { Mark } from '@/components/Mark';
import { NextUp } from '@/components/NextUp';
import { Page } from '@/components/Page';
import { TopBar, useTopInset } from '@/components/TopBar';
import { Btn, Chips } from '@/components/ui';
import { useShrinkOnScroll } from '@/hooks/useTabBar';
import { getHomeFeed, getLocal, hasUnreadNotices, ME, setLocal, useLocal } from '@/lib/data';
import { kindOf } from '@/lib/format';
import { t } from '@/i18n';
import { colors, feedback, space } from '@theme';

type Chip = 'latest' | 'slot' | 'breaking' | 'note' | 'deep' | 'hot';
const CHIPS: Chip[] = ['latest', 'slot', 'breaking', 'note', 'deep', 'hot'];
const chipLabel = (c: Chip) => (c === 'latest' ? t('chips.latest') : c === 'hot' ? t('chips.hot') : t(`kind.${c}`));

let counted = false;

export default function Home() {
  const { me, welcomed, opens } = useLocal();
  const top = useTopInset();
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useScrollToTop(ref);
  const onScroll = useShrinkOnScroll();
  const [chip, setChip] = useState<Chip>('latest');
  const [brkClosed, setBrkClosed] = useState(false);
  // ホームを開いた回数は、起動ごとに1回だけ数える
  useEffect(() => {
    if (counted || !welcomed) return;
    counted = true;
    setLocal({ opens: getLocal().opens + 1 });
  }, [welcomed]);
  const feed = getHomeFeed();
  const breaking = feed.find((a) => a.brk);
  const unread = hasUnreadNotices();

  const list = (() => {
    // 初めて来た人には、いま議論がいちばん多い配信を先頭に見せる
    if (chip === 'latest' && !me && opens <= 1) {
      const hot = [...feed].sort((a, b) => b.c - a.c)[0];
      return [hot, ...feed.filter((a) => a !== hot)].slice(0, 8);
    }
    if (chip === 'latest') return feed.slice(0, 8);
    if (chip === 'hot') return [...feed].sort((a, b) => b.c - a.c).slice(0, 5);
    return feed.filter((a) => kindOf(a) === chip).slice(0, 8);
  })();

  if (!welcomed) return <Redirect href="/welcome" />;

  // 絵を大きく見せるのは、絵のある最初の1本だけ
  const lead = list.find((a) => a.type !== 'note')?.id;

  return (
    <Page>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: top, paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}>
        {breaking && !brkClosed ? (
          <View style={styles.brkWrap}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/article/[id]', params: { id: breaking.id, c: '1' } })}
              style={({ pressed }) => [styles.brk, pressed && styles.pressed]}>
              <Pulse />
              <View style={{ flex: 1 }}>
                <Text style={styles.brkK}>
                  {t('home.breaking')} · {breaking.tm}
                </Text>
                <Text style={styles.brkT} numberOfLines={2}>
                  {breaking.title}
                </Text>
                <Text style={styles.brkS}>{t('home.talking', { n: breaking.c })}</Text>
              </View>
              <Icon name="next" size={16} color={colors.muted} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('article.close')}
              hitSlop={10}
              onPress={() => setBrkClosed(true)}
              style={styles.brkX}>
              <Icon name="close" size={13} color={colors.muted} />
            </Pressable>
          </View>
        ) : null}

        <Chips items={CHIPS.map((c) => ({ key: c, label: chipLabel(c) }))} value={chip} onChange={setChip} />
        <GenreAsk />

        {list.length ? (
          list.map((a) => <FeedCard key={a.id} a={a} small={a.id !== lead} />)
        ) : (
          <Text style={styles.empty}>{t('home.empty')}</Text>
        )}
        {/* 終わりをはっきり見せる（いつまでも流さない） */}
        <View style={styles.end}>
          <View style={styles.endL}>
            <View style={styles.endLine} />
            <Text style={styles.endT}>{t('feed.end')}</Text>
            <View style={styles.endLine} />
          </View>
          <NextUp />
          <Btn tone="soft" icon="library" label={t('archive.open')} onPress={() => router.push('/archive')} />
        </View>
      </Animated.ScrollView>

      <TopBar>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.profile')}
          hitSlop={6}
          onPress={() => router.push('/me')}
          style={({ pressed }) => [styles.me, pressed && styles.pressed]}>
          {me ? <Face who={ME} size={30} /> : <Icon name="user" size={17} />}
        </Pressable>
        <View style={styles.wm}>
          <Mark height={15} />
          <Text style={styles.wmT}>Orchard</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={unread ? t('home.bellUnread') : t('notice.title')}
          hitSlop={8}
          onPress={() => router.push('/notifications')}
          style={styles.bell}>
          <Icon name="bell" size={21} />
          {unread ? <View style={styles.dot} /> : null}
        </Pressable>
      </TopBar>
    </Page>
  );
}

/** 速報の赤い点。ゆっくり脈打つ（「動きを減らす」のときは止める） */
function Pulse() {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!reduce) p.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1));
  }, [p, reduce]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.6 * (1 - p.get()), transform: [{ scale: 1 + p.get() * 1.6 }] }));
  return (
    <View>
      {reduce ? null : <Animated.View style={[styles.pulse, StyleSheet.absoluteFill, ring]} />}
      <View style={styles.pulse} />
    </View>
  );
}

const styles = StyleSheet.create({
  // 速報は上のバーのぼかしにかからないよう、少し下げる
  brkWrap: { marginHorizontal: space.page, marginTop: 14, marginBottom: 6 },
  brk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingLeft: 12,
    paddingRight: 34,
    borderRadius: 16,
    backgroundColor: 'rgba(255,59,48,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,59,48,0.45)',
  },
  pulse: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.alert },
  brkK: { color: colors.alertSoft, fontSize: 11, fontWeight: '700', letterSpacing: 0.6 },
  brkT: { color: colors.text, fontSize: 13, lineHeight: 19 },
  brkS: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  brkX: {
    position: 'absolute',
    right: 8,
    top: 8,
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  end: { gap: 16, paddingHorizontal: space.page, paddingTop: 30 },
  endL: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  endLine: { flex: 1, height: 1, backgroundColor: colors.hairline },
  endT: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  empty: { color: colors.muted, padding: 20 },
  me: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wm: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  wmT: { color: colors.text, fontSize: 18, fontWeight: '700' },
  bell: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  // 未読の点はオレンジ（赤は速報だけ。design.md）
  dot: { position: 'absolute', top: 6, right: 7, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
  pressed: { opacity: feedback.pressedOpacity },
});
