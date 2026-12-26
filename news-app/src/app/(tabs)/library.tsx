import { router, useScrollToTop } from 'expo-router';
import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GenreTile } from '@/components/GenreTile';
import { Icon } from '@/components/Icon';
import { Page } from '@/components/Page';
import { Poster } from '@/components/Poster';
import { StatusFade } from '@/components/StatusFade';
import { Btn, Sec } from '@/components/ui';
import { useShrinkOnScroll } from '@/hooks/useTabBar';
import { getArticle, getFeed, getGenres, getVideos, isSaved, useDataVersion } from '@/lib/data';
import { t } from '@/i18n';
import { colors, feedback, fonts, space } from '@theme';

// ライブラリ。ページ左上の題名と説明は出さない（オーナー指定）。
export default function Library() {
  useDataVersion();
  const insets = useSafeAreaInsets();
  const onScroll = useShrinkOnScroll();
  const ref = useRef<React.ComponentRef<typeof Animated.ScrollView>>(null);
  useScrollToTop(ref);
  const feed = getFeed().filter((a) => a.type !== 'note');
  const saved = getFeed().filter((a) => isSaved(a.id));
  const open = (id: string) => router.push({ pathname: '/article/[id]', params: { id } });

  return (
    <Page>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}>
        <Sec title={t('library.genres')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {getGenres().map((g) => (
            <GenreTile key={g.name} name={g.name} />
          ))}
        </ScrollView>

        <Sec title={t('library.latest')} action={t('archive.seeAll')} onAction={() => router.push('/archive')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {feed.slice(0, 6).map((a) => (
            <Pressable key={a.id} style={pressedStyle(styles.big)} onPress={() => open(a.id)}>
              <Poster a={a} img={`sq${a.img}`} />
              <View style={{ padding: 10 }}>
                <Text style={styles.small}>{a.when.split(' · ')[0]}</Text>
                <Text style={styles.bigT} numberOfLines={2}>
                  {a.title}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>

        <Sec title={t('library.videos')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
          {getVideos().map(([id, title, len]) => {
            const a = getArticle(id);
            return a ? (
              <Pressable
                key={id}
                accessibilityRole="link"
                accessibilityLabel={`${t('library.videosAll')}、${title}、${len}`}
                style={pressedStyle(styles.vid)}
                onPress={() => open(id)}>
                <View style={styles.vidI}>
                  <Poster a={a} img={`th${a.img}`} aspect={16 / 9} compact />
                  <View style={styles.play}>
                    <Icon name="play" size={18} color={colors.white} />
                  </View>
                  <Text style={styles.len}>{len}</Text>
                </View>
                <Text style={styles.cellT} numberOfLines={2}>
                  {title}
                </Text>
              </Pressable>
            ) : null;
          })}
        </ScrollView>

        <Sec title={t('library.saved')} />
        {saved.length ? null : <Text style={styles.empty}>{t('library.savedEmpty')}</Text>}
        <View style={styles.grid}>
          {saved.map((a) => (
            <Pressable key={a.id} style={pressedStyle(styles.cell)} onPress={() => open(a.id)}>
              <Poster a={a} img={`th${a.img}`} aspect={16 / 10} compact style={{ borderRadius: 12 }} />
              <Text style={styles.cellT} numberOfLines={2}>
                {a.title}
              </Text>
            </Pressable>
          ))}
        </View>
        <Btn
          tone="soft"
          icon="library"
          label={t('archive.open')}
          onPress={() => router.push('/archive')}
          style={{ marginHorizontal: space.page, marginTop: 28 }}
        />
      </Animated.ScrollView>
      <StatusFade />
    </Page>
  );
}

const pressedStyle =
  <T,>(base: T) =>
  ({ pressed }: { pressed: boolean }) => [base, pressed && { opacity: feedback.pressedOpacity }];

const styles = StyleSheet.create({
  row: { gap: 10, paddingHorizontal: space.page },
  big: { width: 232, borderRadius: 18, overflow: 'hidden', backgroundColor: colors.surface },
  bigT: { color: colors.text, fontSize: 12.5, lineHeight: 18 },
  small: { color: colors.muted, fontSize: 11, marginBottom: 3 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: space.page },
  cell: { width: '47%' },
  cellT: { color: colors.text, fontSize: 12.5, lineHeight: 18, marginTop: 6 },
  vid: { width: 232 },
  vidI: { borderRadius: 14, overflow: 'hidden' },
  play: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    margin: 'auto',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
    borderWidth: 3, // 絵の文字と混ざらないように、地の色でふちを取る
    borderColor: colors.bg,
  },
  len: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    overflow: 'hidden',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    color: colors.white,
    fontFamily: fonts.mono,
    fontSize: 11,
    backgroundColor: 'rgba(12,12,14,0.72)',
  },
  empty: { color: colors.muted, fontSize: 13, lineHeight: 20, paddingHorizontal: space.page },
});
