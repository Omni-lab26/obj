import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams, useNavigation, type ErrorBoundaryProps } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { BlockView, FigureCtx } from '@/components/blocks/Blocks';
import { CommentSheet, type BarGeo } from '@/components/CommentSheet';
import { onSave } from '@/components/FeedCards';
import { openArticleMenu, openLang, openShare } from '@/components/flows';
import { EdgeFade } from '@/components/EdgeFade';
import { NextUp } from '@/components/NextUp';
import { ErrorView } from '@/components/ErrorView';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { Page } from '@/components/Page';
import { Poster } from '@/components/Poster';
import { Btn } from '@/components/ui';
import { useBlocks } from '@/hooks/useLook';
import { useScreen } from '@/hooks/useScreen';
import { useShrinkOnScroll, useTabBar } from '@/hooks/useTabBar';
import {
  firstGenreOf,
  getArticle,
  getComments,
  getLocal,
  getRelated,
  isSaved,
  nameOf,
  setLocal,
  useDataVersion,
} from '@/lib/data';
import type { Article } from '@/lib/data/types';
import { countComments, kindOf, readingMinutes, sortComments } from '@/lib/format';
import { onGrow, peekFrom, type From } from '@/lib/grow';
import { oneLine } from '@/lib/phrase';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { blockColors, colors, layout, motion, space, type } from '@theme';

// 記事の中で思わぬエラーが起きたとき。下のタブは残したまま、ここだけ出し直せるようにする
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <Page bg={colors.paper}>
      <ErrorView title="common.errorTitle" sub="common.errorSub" retry={retry} />
    </Page>
  );
}

export default function ArticleScreen() {
  const { id, c } = useLocalSearchParams<{ id: string; c?: string }>();
  const a = getArticle(id);
  if (!a) {
    return (
      <Page bg={colors.paper}>
        <ErrorView title="article.missing" sub="article.missingSub" />
      </Page>
    );
  }
  // 記事が変わったら中身を作り直す（前の記事のグラフの選択や書きかけを持ちこまない）
  return <ArticleBody key={a.id} a={a} c={c} />;
}

function ArticleBody({ a, c }: { a: Article; c?: string }) {
  useDataVersion();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width, height, side } = useScreen();
  const { mini, hidden } = useTabBar();
  const blocks = useBlocks();
  const y = useSharedValue(0);
  const onScroll = useShrinkOnScroll(y);
  // 一覧で押した絵の場所から、表紙まで広げる（0＝一覧の絵の位置、1＝表紙）
  const [first] = useState(() => peekFrom(a.id));
  const from = useSharedValue<From | null>(first);
  const grow = useSharedValue(first ? 0 : 1);
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const open = useSharedValue(0);
  const [sheet, setSheet] = useState(false);
  const [sheetGen, setSheetGen] = useState(0);
  const [quote, setQuote] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const autoOpen = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const underOverlay = useRef(false);
  const miniP = useDerivedValue(() => withTiming(mini.get(), { duration: motion.tabShrink }));
  // 端末で「動きを減らす」がオンのときは、ふくらむ動きをせず、そのまま出し入れする
  const reduce = useReducedMotion();

  // 共有リンクから記事を開いた人には、あとで「ようこそ」を出さない
  useEffect(() => {
    if (!getLocal().welcomed) setLocal({ welcomed: true });
  }, []);

  const openSheet = useCallback(() => {
    setSheet(true);
    hidden.set(1);
    open.set(reduce ? 1 : withTiming(1, { duration: motion.morph }));
  }, [hidden, open, reduce]);
  // 閉じ終わったときにだけ外す（途中で開き直したら、そのまま開いておく）
  const closeSheet = useCallback(() => {
    hidden.set(0);
    setQuote(null);
    if (reduce) {
      open.set(0);
      setSheet(false);
      return;
    }
    open.set(
      withTiming(0, { duration: motion.morph - 60 }, (done) => {
        if (done) scheduleOnRN(setSheet, false);
      })
    );
  }, [hidden, open, reduce]);

  useEffect(
    () =>
      onGrow(a.id, (f) => {
        from.set(f);
        grow.set(0);
      }),
    [a.id, from, grow]
  );
  // 開いたときは、タブを全部出して一番上から。「議論をのぞく」から来たら、コメント欄も開く。
  // 検索など上に重なる画面から戻ったときは、読んでいた位置とコメント欄をそのままにする。
  useFocusEffect(
    useCallback(() => {
      const backFromOverlay = underOverlay.current;
      underOverlay.current = false;
      if (!backFromOverlay) {
        mini.set(0);
        scrollRef.current?.scrollTo({ y: 0, animated: false });
        if (grow.get() < 1)
          grow.set(reduce ? 1 : withTiming(1, { duration: motion.grow, easing: Easing.out(Easing.cubic) }));
        if (c === '1') autoOpen.current = setTimeout(openSheet, 380);
      }
      return () => {
        clearTimeout(autoOpen.current);
        underOverlay.current = navigation.getParent()?.isFocused() === false;
        if (underOverlay.current) return;
        hidden.set(0);
        open.set(0);
        setSheet(false);
        setQuote(null);
        setMenu(null);
        setSheetGen((g) => g + 1);
      };
    }, [c, openSheet, navigation, mini, hidden, open, scrollRef, grow, reduce])
  );

  const k = kindOf(a);
  const total = countComments(getComments(a.id));
  const saved = isSaved(a.id);
  const posterH = width / (k === 'deep' ? 4 / 3 : 1);
  const poster = useAnimatedStyle(() => {
    const p = grow.get();
    const f = from.get();
    if (!f || p >= 1) return { transform: [], borderRadius: 0, zIndex: 0 };
    return {
      transform: [
        { translateX: (1 - p) * (f.x + f.w / 2 - (side + width / 2)) },
        { translateY: (1 - p) * (f.y + f.h / 2 - posterH / 2) },
        { scale: f.w / width + (1 - f.w / width) * p },
      ],
      borderRadius: (1 - p) * 30,
      zIndex: 2,
    };
  });
  const later = useAnimatedStyle(() => ({ opacity: interpolate(grow.get(), [0.45, 1], [0, 1], 'clamp') }));
  // 上の端は、表紙が上へ抜けるころから本文を消す。下の端は、バーの高さに合わせて消す
  const topFade = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [posterH * 0.45, posterH * 0.8], [0, 1], 'clamp'),
  }));

  // みんなの声のバー：タブを全部出しているときはタブの上、小さいときは小さいタブと検索の丸の間
  const tabBottom = insets.bottom + layout.tabBarBottom;
  // バーとコメント欄は Page（440 の列）の中に置くので、左右の余りは足さない
  const barFull: BarGeo = {
    left: 14,
    right: 14,
    bottom: tabBottom + layout.tabBarHeight + 10,
    height: layout.voiceBar,
  };
  const barMini: BarGeo = {
    left: 14 + 58 + 8,
    right: 14 + layout.tabBarMini + 8,
    bottom: tabBottom,
    height: layout.tabBarMini,
  };

  const bottomFade = useAnimatedStyle(() => ({
    height: interpolate(miniP.get(), [0, 1], [barFull.bottom + barFull.height, barMini.bottom + barMini.height]) + 44,
  }));

  return (
    <FigureCtx.Provider value={setMenu}>
      <Page bg={colors.paper}>
        <Animated.ScrollView
          ref={scrollRef}
          accessibilityElementsHidden={sheet}
          importantForAccessibility={sheet ? 'no-hide-descendants' : 'auto'}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 200 }}>
          {/* 記事の写真も、長押しでコメントに付けたり送ったりできる */}
          <Animated.View style={[styles.cover, poster]}>
            <Pressable accessible={false} delayLongPress={450} onLongPress={() => setMenu(t('blocks.photo'))}>
              <Poster
                a={a}
                img={k === 'deep' ? `th${a.img}` : `sq${a.img}`}
                aspect={k === 'deep' ? 4 / 3 : 1}
                padTop={insets.top + 64}
              />
              {/* サムネと地の境目は線を見せず、なめらかに黒へ */}
              <Animated.View style={[styles.fade, later]}>
                <LinearGradient
                  colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.8)', colors.paper]}
                  locations={[0, 0.4, 0.75, 1]}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            </Pressable>
          </Animated.View>
          <Animated.View style={later}>
            {a.brk || k === 'deep' ? (
              <View style={[styles.strip, { backgroundColor: a.brk ? colors.alert : '#6A4FD6' }]}>
                <Text style={styles.stripB}>{a.brk ? t('article.breakingBand') : t('article.deepBand')}</Text>
                <Text style={styles.stripT} numberOfLines={1}>
                  {a.tm} · {t('home.talking', { n: total })}
                </Text>
              </View>
            ) : null}
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <PhraseText style={styles.title} maxFontSizeMultiplier={type.title.max} text={a.title} />
                <Text style={styles.when}>
                  {a.when} · {oneLine(t('article.readMin', { n: readingMinutes(a) }))}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('article.save')}
                onPress={() => onSave(a.id)}
                style={[styles.round, saved && styles.roundOn, saved && blocks && styles.roundB]}>
                <Icon name={saved ? 'saved' : 'save'} size={18} color={saved ? '#111' : colors.text} />
              </Pressable>
            </View>

            <View style={styles.body}>
              {k === 'note' ? (
                <View style={styles.noteBody}>
                  <PhraseText style={styles.noteT} text={a.text ?? ''} tail />
                </View>
              ) : null}
              {(a.blocks ?? []).map((b, i) => (
                <BlockView key={i} b={b} />
              ))}
              {/* 読み終わったところで、議論へ案内する */}
              <View style={styles.end}>
                <Text style={styles.endK}>{t('feed.readEnd')}</Text>
                <Text style={styles.endT}>{t('feed.think')}</Text>
                <Text style={styles.endS}>{total ? t('feed.thinkSub', { n: total }) : t('feed.thinkFirst')}</Text>
                <Btn icon="talk" label={t('comments.title')} onPress={openSheet} style={{ marginTop: 12 }} />
              </View>
              <NextUp />
              {k !== 'note' ? (
                <View style={{ marginTop: 10 }}>
                  <Text style={styles.relH}>{t('article.related')}</Text>
                  {/* 横の並びは画面の端まで流す（本文の余白で途中が切れないように） */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    snapToInterval={192}
                    decelerationRate="fast"
                    style={{ marginHorizontal: -space.article }}
                    contentContainerStyle={{ gap: 12, paddingHorizontal: space.article }}>
                    {getRelated(a.id).map((r) => (
                      <Pressable
                        key={r.id}
                        onPress={() => router.replace({ pathname: '/article/[id]', params: { id: r.id } })}
                        style={styles.rel}>
                        <Poster a={r} img={`sq${r.img}`} aspect={4 / 3} compact />
                        <Text style={styles.relM} numberOfLines={1}>
                          {r.tm} · {r.tag}
                        </Text>
                        <PhraseText style={styles.relT} numberOfLines={3} text={r.title} />
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              ) : null}
              <Text style={styles.sample}>{t('article.sample')}</Text>
            </View>
          </Animated.View>
        </Animated.ScrollView>

        <EdgeFade edge="top" style={[{ height: insets.top + 84 }, topFade]} />
        <EdgeFade edge="bottom" style={bottomFade} />

        {/* 戻るボタンと右上のボタンは、スクロールしても動かさない */}
        <View
          pointerEvents="box-none"
          accessibilityElementsHidden={sheet}
          importantForAccessibility={sheet ? 'no-hide-descendants' : 'auto'}
          style={[styles.topBtns, { top: insets.top + 10 }]}>
          <View style={styles.glassBtn}>
            <Glass style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} interactive />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('article.close')}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              style={styles.closeIn}>
              <Icon name="down" size={20} />
            </Pressable>
          </View>
          <View style={styles.pill}>
            <Glass style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} interactive />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('article.share')}
              onPress={() => openShare({ art: a.id })}
              style={styles.pillBtn}>
              <Icon name="share" size={19} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('article.lang')}
              onPress={openLang}
              style={styles.pillBtn}>
              <Text style={styles.lang}>文A</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('common.more')}
              onPress={() => openArticleMenu(a.id, firstGenreOf(a.id))}
              style={styles.pillBtn}>
              <Icon name="more" size={19} />
            </Pressable>
          </View>
        </View>

        <VoiceBar a={a} total={total} barFull={barFull} barMini={barMini} onPress={openSheet} sheetOpen={sheet} />

        <CommentSheet
          key={sheetGen}
          articleId={a.id}
          open={open}
          visible={sheet}
          barFull={barFull}
          barMini={barMini}
          miniP={miniP}
          height={height}
          onClose={closeSheet}
          quote={quote}
          clearQuote={() => setQuote(null)}
        />

        {/* 図を長押ししたときのメニュー */}
        <Modal transparent visible={!!menu} animationType="fade" onRequestClose={() => setMenu(null)}>
          <Pressable style={styles.menuScrim} onPress={() => setMenu(null)}>
            <View style={[styles.menu, { width: width - 32, marginBottom: insets.bottom + 16 }]}>
              <Text style={styles.menuH}>{menu}</Text>
              {[
                [t('figure.talk'), () => (setQuote(menu), openSheet())],
                [t('figure.send'), () => openShare({ art: a.id, fig: menu ?? undefined })],
              ].map(([label, fn]) => (
                <Pressable
                  key={label as string}
                  accessibilityRole="button"
                  onPress={() => {
                    setMenu(null);
                    (fn as () => void)();
                  }}
                  style={styles.menuRow}>
                  <Text style={styles.menuT}>{label as string}</Text>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Modal>
      </Page>
    </FigureCtx.Provider>
  );
}

function VoiceBar({
  a,
  total,
  barFull,
  barMini,
  onPress,
  sheetOpen,
}: {
  a: Article;
  total: number;
  barFull: BarGeo;
  barMini: BarGeo;
  onPress: () => void;
  sheetOpen: boolean;
}) {
  const { mini } = useTabBar();
  const blocks = useBlocks();
  const { width } = useScreen();
  const p = useDerivedValue(() => withTiming(mini.get(), { duration: motion.tabShrink }));
  const geo = useAnimatedStyle(() => ({
    left: interpolate(p.get(), [0, 1], [barFull.left, barMini.left]),
    right: interpolate(p.get(), [0, 1], [barFull.right, barMini.right]),
    bottom: interpolate(p.get(), [0, 1], [barFull.bottom, barMini.bottom]),
    height: interpolate(p.get(), [0, 1], [barFull.height, barMini.height]),
  }));
  const sub = useAnimatedStyle(() => ({ opacity: 1 - p.get() }));
  // この記事でいちばん支持されている声を、ひとつだけ見せる
  const top = sortComments(getComments(a.id), 'top')[0];
  const label = width < 360 ? t('article.voicesShort', { n: total }) : t('article.voices', { n: total });
  return (
    // コメント欄はこのバーと同じ位置からふくらんで上にかぶさるので、バー自体は消さない
    <Animated.View
      accessibilityElementsHidden={sheetOpen}
      importantForAccessibility={sheetOpen ? 'no-hide-descendants' : 'auto'}
      style={[styles.bar, geo]}>
      <Glass style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} interactive />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('article.voices', { n: total })}
        onPress={onPress}
        style={styles.barIn}>
        <Icon name="talk" size={17} />
        <Text style={styles.barT} numberOfLines={1}>
          {label}
        </Text>
        {top ? (
          <Animated.Text style={[styles.barS, sub]} numberOfLines={1}>
            {t('article.teaser', { who: nameOf(top.who), text: top.t })}
          </Animated.Text>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <View style={[styles.barUp, blocks && { backgroundColor: colors.accent }]}>
          <Icon name="chevronUp" size={16} color={blocks ? blockColors.ink : undefined} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: { overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: space.article,
    marginTop: -26,
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  stripB: { color: colors.white, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  stripT: { color: colors.white, fontSize: 11.5, flex: 1 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingHorizontal: space.article, marginTop: 4 },
  title: { color: colors.text, fontSize: type.title.fontSize, lineHeight: type.title.lineHeight, fontWeight: '700' },
  when: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 6 },
  round: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundOn: { backgroundColor: colors.white, borderColor: colors.white },
  roundB: { backgroundColor: blockColors.cream, borderColor: blockColors.cream },
  body: { paddingHorizontal: space.article, paddingTop: 18, gap: 16 },
  noteBody: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: 'rgba(46,196,182,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(46,196,182,0.28)',
  },
  noteT: { color: colors.text, fontSize: 17, lineHeight: 29, fontWeight: '500' },
  relH: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '700', marginBottom: 10, letterSpacing: 0.5 },
  rel: { width: 180, borderRadius: 16, overflow: 'hidden', backgroundColor: colors.surface },
  relM: { color: colors.muted, fontSize: 11, paddingHorizontal: 10, paddingTop: 8 },
  relT: { color: colors.text, fontSize: 12.5, lineHeight: 18, paddingHorizontal: 10, paddingTop: 2, paddingBottom: 10 },
  sample: { color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 4 },
  topBtns: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  closeIn: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  glassBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: { flexDirection: 'row', borderRadius: 999, overflow: 'hidden', height: 42, paddingHorizontal: 4 },
  pillBtn: { width: 40, alignItems: 'center', justifyContent: 'center' },
  lang: { color: colors.text, fontSize: 14, fontWeight: '600' },
  bar: { position: 'absolute', borderRadius: 999, overflow: 'hidden' },
  barIn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 14, paddingRight: 5 },
  barT: { color: colors.text, fontSize: 12.5, fontWeight: '700', flexShrink: 0 },
  barS: { color: 'rgba(255,255,255,0.65)', fontSize: 12.5, flex: 1 },
  barUp: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  end: { marginTop: 22, padding: 18, borderRadius: 22, backgroundColor: colors.surface },
  endK: { color: colors.muted, fontSize: 11.5, fontWeight: '700' },
  endT: { color: colors.text, fontSize: 20, lineHeight: 28, fontWeight: '800', marginTop: 4 },
  endS: { color: colors.muted, fontSize: 12.5, lineHeight: 19, marginTop: 4 },
  menuScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  menu: {
    borderRadius: 22,
    backgroundColor: colors.surface,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.line,
  },
  menuH: { color: colors.muted, fontSize: 12, paddingHorizontal: 18, paddingVertical: 10 },
  menuRow: { paddingHorizontal: 18, paddingVertical: 15, borderTopWidth: 1, borderTopColor: colors.line },
  menuT: { color: colors.text, fontSize: 15 },
});
