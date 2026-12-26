import React, { Fragment, useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useBlocks } from '@/hooks/useLook';
import {
  countNew,
  getComments,
  getCommentSort,
  getSeen,
  isLiked,
  isNewSince,
  markSeen,
  setCommentSort,
  useDataVersion,
} from '@/lib/data';
import { countComments, sortComments } from '@/lib/format';
import { t } from '@/i18n';
import { colors, motion, radius } from '@theme';

import { CommentItem, Composer, type Editing, type ReplyTo, type ViewRef } from './Comments';
import { requireLogin } from './flows';
import { Icon } from './Icon';
import { SlabButton } from './shapes/Controls';
import { isSheetOpen } from './Sheet';
import { Chips } from './ui';

export type BarGeo = { left: number; right: number; bottom: number; height: number };

type Props = {
  articleId: string;
  open: SharedValue<number>; // 0＝閉じている、1＝開いている（バーからふくらむ）
  visible: boolean;
  barFull: BarGeo; // タブを全部出しているときのバーの位置
  barMini: BarGeo; // タブが小さいときのバーの位置
  miniP: SharedValue<number>;
  height: number;
  onClose: () => void;
  quote: string | null;
  clearQuote: () => void;
};

const SORTS = ['top', 'new'] as const;

export function CommentSheet({
  articleId,
  open,
  visible,
  barFull,
  barMini,
  miniP,
  height,
  onClose,
  quote,
  clearQuote,
}: Props) {
  useDataVersion();
  const blocks = useBlocks();
  const insets = useSafeAreaInsets();
  const sort = getCommentSort();
  const [writing, setWriting] = useState(false);
  const [replyTo, setReplyTo] = useState<ReplyTo | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [focusKey, setFocusKey] = useState(0);
  const [fresh, setFresh] = useState<number>();
  const [mine, setMine] = useState<number[]>([]); // いま書いたコメントは、並び順にかかわらず上に出す
  const closeBtn = useRef<React.ComponentRef<typeof View>>(null);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const inside = useRef<ViewRef>(null);
  // 前に見た時刻は、開いたときの値で止めておく（読んでいる途中で線が動かないように）
  const [since, setSince] = useState<number>();
  const [was, setWas] = useState(false);
  if (was !== visible) {
    setWas(visible);
    if (visible) setSince(getSeen(articleId));
  }
  useEffect(() => {
    if (!visible) return;
    return () => markSeen(articleId);
  }, [visible, articleId]);
  const full = useSharedValue(0);
  const drag = useSharedValue(0);
  const all = getComments(articleId);
  const sorted = sortComments(all, sort, (c) => isLiked(c.id));
  const list = [...sorted.filter((c) => mine.includes(c.id)), ...sorted.filter((c) => !mine.includes(c.id))];
  const total = countComments(all);
  const news = countNew(articleId, since);
  // 新しい順では、前に読んだ所の手前に線を引く（全部が新しい・新しい声がないときは引かない）
  const seenAt = sort === 'new' && news ? list.findIndex((c) => !mine.includes(c.id) && !isNewSince(c, since)) : -1;
  /** いま書いた声が画面の外なら、見える所まで動かす */
  const reveal = (el: ViewRef) => {
    if (inside.current)
      el.measureLayout(inside.current, (_x, y) => scroller.current?.scrollTo({ y: Math.max(0, y - 90) }));
  };
  const halfH = Math.round(height * 0.66);
  const fullH = Math.round(height * 0.92);

  // 図を付けて開いたときは、全体に広げて入力欄を出す
  useEffect(() => {
    if (quote) full.set(withTiming(1, { duration: motion.sheet }));
  }, [quote, full]);
  const isWriting = writing || !!quote;

  const close = () => {
    Keyboard.dismiss();
    setWriting(false);
    setReplyTo(null);
    setEditing(null);
    full.set(withTiming(0, { duration: motion.morph - 60 }));
    onClose();
  };
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  // 開いている間は、Android の戻るボタンとパソコンの Esc でコメント欄だけを閉じる
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isSheetOpen()) return false;
      closeRef.current();
      return true;
    });
    const doc = Platform.OS === 'web' ? globalThis.document : undefined;
    const onKey = (e: KeyboardEvent) => {
      // 上に出ているシート（ログインやメニュー）だけを先に閉じる
      if (e.key === 'Escape' && !isSheetOpen()) closeRef.current();
    };
    doc?.addEventListener('keyup', onKey);
    // キーボードで操作している人のために、開いたら閉じるボタンへ移る
    if (Platform.OS === 'web') setTimeout(() => (closeBtn.current as unknown as HTMLElement | null)?.focus?.(), 60);
    return () => {
      sub.remove();
      doc?.removeEventListener('keyup', onKey);
    };
  }, [visible]);

  const pan = Gesture.Pan()
    .onChange((e) => {
      drag.set(e.translationY);
    })
    .onEnd((e) => {
      if (e.translationY > 90 || e.velocityY > 900) {
        if (full.get() === 1 && e.translationY < 260) full.set(withTiming(0, { duration: motion.sheet }));
        else scheduleOnRN(close);
      } else if (e.translationY < -60) full.set(withTiming(1, { duration: motion.sheet }));
      drag.set(withTiming(0, { duration: 200 }));
    });

  const sheet = useAnimatedStyle(() => {
    const o = open.get();
    const m = miniP.get();
    const g = {
      left: interpolate(m, [0, 1], [barFull.left, barMini.left]),
      right: interpolate(m, [0, 1], [barFull.right, barMini.right]),
      bottom: interpolate(m, [0, 1], [barFull.bottom, barMini.bottom]),
      height: interpolate(m, [0, 1], [barFull.height, barMini.height]),
    };
    const targetH = Math.min(fullH, interpolate(full.get(), [0, 1], [halfH, fullH]) - drag.get());
    const r = interpolate(o, [0, 1], [g.height / 2, radius.sheet]);
    return {
      left: interpolate(o, [0, 1], [g.left, 0]),
      right: interpolate(o, [0, 1], [g.right, 0]),
      bottom: interpolate(o, [0, 1], [g.bottom, 0]),
      height: interpolate(o, [0, 1], [g.height, Math.max(g.height, targetH)]),
      borderTopLeftRadius: r,
      borderTopRightRadius: r,
      borderBottomLeftRadius: interpolate(o, [0, 1], [g.height / 2, 0]),
      borderBottomRightRadius: interpolate(o, [0, 1], [g.height / 2, 0]),
      opacity: o > 0.01 ? 1 : 0,
    };
  });
  const inner = useAnimatedStyle(() => ({ opacity: interpolate(open.get(), [0.45, 1], [0, 1], 'clamp') }));
  const scrim = useAnimatedStyle(() => ({ opacity: open.get() }));

  const compose = (to: ReplyTo | null, edit: Editing | null = null) =>
    requireLogin('write', () => {
      setReplyTo(to);
      setEditing(edit);
      setWriting(true);
      full.set(withTiming(1, { duration: motion.sheet }));
      // 入力欄がすでに出ているとき（別の人に返信し直す）は、そこへ移る
      setFocusKey((n) => n + 1);
    });

  return (
    <>
      {visible ? (
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={close}
            accessibilityLabel={t('article.close')}
            tabIndex={-1}
          />
        </Animated.View>
      ) : null}
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        accessibilityViewIsModal={visible}
        style={[styles.sheet, sheet]}>
        {/* 閉じている間は中身を作らない（見えないボタンにキーボードで止まらない・伸び縮みで並べ直さない） */}
        {visible ? (
          <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={height - fullH} style={{ flex: 1 }}>
            <Animated.View style={[{ flex: 1 }, inner]}>
              <GestureDetector gesture={pan}>
                <View>
                  <View style={styles.grab}>
                    <View style={styles.grabI} />
                  </View>
                  <View style={styles.head}>
                    <Text style={styles.title} accessibilityRole="header">
                      {t('comments.title')} <Text style={styles.count}>{total}</Text>
                    </Text>
                    <Pressable
                      ref={closeBtn}
                      accessibilityRole="button"
                      accessibilityLabel={t('article.close')}
                      onPress={close}
                      style={styles.xHit}>
                      <View style={styles.x}>
                        <Icon name="close" size={16} />
                      </View>
                    </Pressable>
                  </View>
                  <Chips
                    items={SORTS.map((k) => ({ key: k, label: t(`comments.${k}`) }))}
                    value={sort}
                    onChange={setCommentSort}
                    style={{ paddingBottom: 4 }}
                  />
                </View>
              </GestureDetector>
              <ScrollView
                ref={scroller}
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 120 }}
                keyboardShouldPersistTaps="handled">
                <View ref={inside} collapsable={false} style={{ paddingHorizontal: 16 }}>
                  {list.length ? null : <Text style={styles.none}>{t('post.none')}</Text>}
                  {news && sort === 'top' ? (
                    <Pressable accessibilityRole="button" onPress={() => setCommentSort('new')} style={styles.news}>
                      <View style={styles.newsDot} />
                      <Text style={styles.newsT}>{t('comments.since', { n: news })}</Text>
                      <Icon name="next" size={13} color={colors.accent} />
                    </Pressable>
                  ) : null}
                  {list.map((c, i) => (
                    <Fragment key={c.id}>
                      {i === seenAt && i > 0 ? (
                        <View style={styles.seen} accessible accessibilityLabel={t('comments.before')}>
                          <View style={styles.seenL} />
                          <Text style={styles.seenT}>{t('comments.before')}</Text>
                          <View style={styles.seenL} />
                        </View>
                      ) : null}
                      <CommentItem
                        topic={articleId}
                        c={c}
                        onReply={compose}
                        onEdit={(e) => compose(null, e)}
                        replying={replyTo?.id}
                        fresh={fresh}
                        onArrive={reveal}
                        since={since}
                      />
                    </Fragment>
                  ))}
                </View>
              </ScrollView>
              {isWriting ? (
                <Composer
                  topic={articleId}
                  replyTo={replyTo}
                  editing={editing}
                  quote={quote}
                  focusKey={focusKey}
                  clear={(k) => (k === 'reply' ? setReplyTo(null) : k === 'edit' ? setEditing(null) : clearQuote())}
                  onSent={(id, reply) => {
                    if (!reply) setMine((m) => [id, ...m]);
                    setFresh(id);
                    setReplyTo(null);
                    setEditing(null);
                    clearQuote();
                    setWriting(false);
                  }}
                />
              ) : blocks ? (
                <SlabButton
                  label={t('comments.write')}
                  icon="pen"
                  size={48}
                  onPress={() => compose(null)}
                  style={{ position: 'absolute', right: 16, bottom: insets.bottom + 18 }}
                />
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('comments.write')}
                  onPress={() => compose(null)}
                  style={[styles.fab, { bottom: insets.bottom + 18 }]}>
                  <Icon name="pen" size={16} color={colors.white} strokeWidth={2} />
                  <Text style={styles.fabT}>{t('comments.write')}</Text>
                </Pressable>
              )}
            </Animated.View>
          </KeyboardAvoidingView>
        ) : null}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  news: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start' },
  newsDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  newsT: { color: colors.accent, fontSize: 12.5, fontWeight: '700' },
  seen: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16, marginBottom: 4 },
  seenL: { flex: 1, height: 1, backgroundColor: colors.accent, opacity: 0.5 },
  seenT: { color: colors.accent, fontSize: 11.5, fontWeight: '600' },
  scrim: { backgroundColor: colors.scrim, zIndex: 40 },
  sheet: {
    position: 'absolute',
    zIndex: 41,
    overflow: 'hidden',
    backgroundColor: 'rgba(28,29,33,0.98)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  grab: { paddingTop: 10, paddingBottom: 6, alignItems: 'center' },
  grabI: { width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 11,
    paddingBottom: 4,
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  count: { color: colors.muted, fontWeight: '500' },
  // 押せる範囲は 44 四方。見た目の丸は 34
  xHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  x: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 46,
    paddingLeft: 15,
    paddingRight: 18,
    borderRadius: 23,
    backgroundColor: colors.accent,
  },
  none: { color: colors.muted, fontSize: 13.5, lineHeight: 21, paddingVertical: 24, textAlign: 'center' },
  fabT: { color: colors.white, fontSize: 14, fontWeight: '700' },
});
