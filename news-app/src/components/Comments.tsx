import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBlocks } from '@/hooks/useLook';
import {
  addComment,
  deleteComment,
  editComment,
  getLocal,
  isLiked,
  isNewSince,
  ME,
  nameOf,
  roleOf,
  toggleLike,
  useLocal,
} from '@/lib/data';
import type { Comment } from '@/lib/data/types';
import { ago, countComments, hasMuted, MAX_INDENT, replyLabel } from '@/lib/format';
import { copy } from '@/lib/copy';
import { t } from '@/i18n';
import { noOutline } from '@/lib/noOutline';
import { blockColors, colors, fonts, motion } from '@theme';

import { Face } from './Face';
import { askAfterWrite, confirm, openMenu, openPerson, requireLogin, safetyRows } from './flows';
import { Icon } from './Icon';
import { PlainVote, VoteMark } from './shapes/Controls';
import { toast } from './Toast';

// 議論の部品。記事のコメント欄（CommentSheet）と、みんなの投稿の議論（post/[id]）で同じものを使う
export type ReplyTo = { id: number; who: string };
export type ViewRef = React.ComponentRef<typeof View>;
export type Editing = { id: number; text: string };
const EDIT_MIN = 5;

type ItemProps = {
  topic: string; // 記事か投稿の ID
  c: Comment;
  depth?: number;
  parent?: string;
  onReply: (to: ReplyTo) => void;
  onEdit: (e: Editing) => void;
  replying?: number;
  fresh?: number; // いま書いた声。入力欄から飛んできて、少しの間だけ明るくなる
  onArrive?: (el: ViewRef) => void; // いま書いた声が並んだとき、見える所まで動かす
  since?: number; // 前に議論を見た時刻。それより新しい声に印を付ける
};

// 送った声は、下の入力欄の方から一覧へ飛んでくる。
// entering / exiting は使わない（ブラウザで、動いたあとの抜け殻が一覧に残ったため）
function useFly(on: boolean) {
  const [fly] = useState(on);
  const p = useSharedValue(fly ? 0 : 1);
  useEffect(() => {
    if (fly) p.set(withTiming(1, { duration: motion.fly, easing: Easing.out(Easing.cubic) }));
  }, [fly, p]);
  return useAnimatedStyle(() => {
    const v = p.get();
    if (v >= 1) return { opacity: 1, transform: [] };
    return {
      opacity: interpolate(v, [0, 0.35], [0, 1], 'clamp'),
      transform: [{ translateY: (1 - v) * 220 }, { scale: 0.94 + v * 0.06 }],
    };
  });
}

const contains = (c: Comment, id: number | undefined): boolean =>
  id !== undefined && c.kids.some((k) => k.id === id || contains(k, id));

const menuOf = ({ topic, c, onReply, onEdit }: ItemProps) => {
  const mine = c.who === ME && !!getLocal().me;
  openMenu(
    [
      { icon: 'reply', label: t('menu.reply'), onPress: () => onReply({ id: c.id, who: c.who }) },
      { icon: 'copy', label: t('menu.copy'), onPress: () => copy(c.t) },
      ...(mine
        ? [
            ...(c.min < EDIT_MIN
              ? [{ icon: 'pen' as const, label: t('menu.edit'), onPress: () => onEdit({ id: c.id, text: c.t }) }]
              : []),
            {
              icon: 'trash' as const,
              label: t('menu.del'),
              danger: true,
              onPress: () =>
                confirm({
                  title: t('menu.delQ'),
                  sub: t('menu.delSub'),
                  yes: t('menu.del'),
                  onYes: () => (deleteComment(topic, c.id), toast(t('menu.deleted'))),
                }),
            },
          ]
        : safetyRows(c.who)),
    ],
    { who: t('menu.commentOf', { who: nameOf(c.who) }), text: c.t }
  );
};

export function CommentItem(p: ItemProps) {
  const { c, depth = 0, parent, onReply, replying, fresh } = p;
  const { blocked, words } = useLocal();
  const blocks = useBlocks();
  const [peek, setPeek] = useState(false);
  const lit = replying === c.id;
  const path = lit || contains(c, replying); // 返信の相手から元の声まで、線をたどって光らせる
  const reduce = useReducedMotion();
  const box = useRef<ViewRef>(null);
  const isFresh = fresh === c.id;
  const fly = useFly(isFresh && c.min === 0 && !c.edited && !reduce);
  const arrive = useRef(p.onArrive);
  useEffect(() => {
    arrive.current = p.onArrive;
  });
  useEffect(() => {
    if (isFresh && box.current) arrive.current?.(box.current);
  }, [isFresh]);
  const liked = isLiked(c.id);
  const ups = c.up + (liked ? 1 : 0);
  const indent = depth > 0 && depth <= MAX_INDENT;
  const to = replyLabel(depth, parent === undefined ? undefined : nameOf(parent), c.t);
  const name = c.who ? nameOf(c.who) : t('person.gone');
  // 消した声・ブロックした人・ミュートした言葉は、返信を残したまま1行にたたむ
  const folded = c.gone
    ? t('comments.gone')
    : blocked.includes(c.who)
      ? t('block.hidden')
      : !peek && c.who !== ME && hasMuted(c.t, words)
        ? t('block.word')
        : null;
  return (
    <Animated.View
      ref={box}
      style={[
        indent && styles.kidWrap,
        indent && blocks && styles.kidB,
        indent && path && styles.kidLit,
        contains(c, fresh) && styles.above,
        isFresh && styles.above,
        fly,
      ]}>
      {/* 着せ替え：返信している相手の線を、オレンジの丸とともに光らせる */}
      {indent && blocks ? <View style={[styles.knot, path && { backgroundColor: colors.accent }]} /> : null}
      {folded ? (
        <View style={styles.fold}>
          <Text style={styles.foldT}>{folded}</Text>
          {!c.gone && !blocked.includes(c.who) ? (
            <Pressable accessibilityRole="button" onPress={() => setPeek(true)} style={styles.act}>
              <Text style={[styles.fT, { color: colors.link }]}>{t('block.show')}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable accessible={false} delayLongPress={420} onLongPress={() => menuOf(p)} style={styles.cm}>
          {isFresh ? <Glow /> : null}
          <View style={styles.top}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('comments.open', { who: name })}
              hitSlop={{ top: 12, bottom: 10, left: 8, right: 8 }}
              onPress={() => openPerson(c.who)}
              style={[styles.cmH, blocks && styles.cmHB]}>
              {blocks ? <Face who={c.who || name} size={22} /> : null}
              <Text style={styles.who}>{name}</Text>
              <Text style={styles.meta}>
                {roleOf(c.who) ? `${roleOf(c.who)} · ` : ''}
                {ago(c.min)}
                {c.edited ? ` · ${t('comments.edited')}` : ''}
              </Text>
              {isNewSince(c, p.since) ? (
                <View accessible accessibilityLabel={t('comments.fresh')} style={styles.newDot} />
              ) : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('comments.menu', { who: name })}
              hitSlop={8}
              onPress={() => menuOf(p)}
              style={styles.more}>
              <Icon name="more" size={16} color={colors.muted} />
            </Pressable>
          </View>
          {/* 人の文には印を入れず、iPhone の折り返しの機能で1文字だけの行を減らす */}
          <Text style={styles.cmT} lineBreakStrategyIOS="push-out">
            {to ? <Text style={styles.to}>{to} </Text> : null}
            {c.t}
          </Text>
          <View style={styles.cmF}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('comments.like', { n: ups })}
              accessibilityState={{ selected: liked }}
              onPress={() =>
                requireLogin('vote', () => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  toggleLike(c.id);
                })
              }
              style={styles.act}>
              {blocks ? <VoteMark on={liked} n={String(ups)} /> : <PlainVote on={liked} n={String(ups)} />}
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => onReply({ id: c.id, who: c.who })} style={styles.act}>
              <Text style={[styles.fT, lit && { color: colors.accent }]}>{t('comments.reply')}</Text>
            </Pressable>
            {c.kids.length ? (
              <Text style={styles.fT}>{t('comments.replies', { n: countComments(c.kids) })}</Text>
            ) : null}
          </View>
        </Pressable>
      )}
      {c.kids.map((k) => (
        <CommentItem key={k.id} {...p} c={k} depth={depth + 1} parent={c.who} />
      ))}
    </Animated.View>
  );
}

/** いま書いた声の後ろを、少しの間だけ明るくする */
function Glow() {
  const o = useSharedValue(1);
  useEffect(() => {
    o.set(withDelay(1400, withTiming(0, { duration: 900 })));
  }, [o]);
  const style = useAnimatedStyle(() => ({ opacity: o.get() }));
  return <Animated.View pointerEvents="none" style={[styles.glow, style]} />;
}

/** 書く・返信する・直す。送ったら onSent に、付いた声の番号を渡す */
export function Composer({
  topic,
  replyTo,
  editing,
  quote,
  clear,
  onSent,
  focusKey,
  autoFocus = true,
}: {
  topic: string;
  replyTo: ReplyTo | null;
  editing: Editing | null;
  quote?: string | null;
  clear: (what: 'reply' | 'edit' | 'quote') => void;
  onSent: (id: number, reply: boolean) => void;
  focusKey?: unknown; // 変わるたびに入力欄へ移る
  autoFocus?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const blocks = useBlocks();
  const [text, setText] = useState('');
  const [inputH, setInputH] = useState(42);
  const [kb, setKb] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);

  // 直すときは、元の文を入れて始める
  const [was, setWas] = useState<number | undefined>(undefined);
  if (editing?.id !== was) {
    setWas(editing?.id);
    setText(editing?.text ?? '');
  }
  useEffect(() => {
    if (focusKey) input.current?.focus();
  }, [focusKey]);

  // キーボードが出ている間は、入力欄の下の余白（ホームバーの分）を小さくする
  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', () => setKb(true));
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setKb(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const send = () => {
    const body = [quote ? `〔${t('comments.figure', { title: quote })}〕` : '', text.trim()].filter(Boolean).join('\n');
    if (!text.trim()) return;
    requireLogin('write', () => {
      Keyboard.dismiss();
      setText('');
      setInputH(42);
      if (editing) {
        editComment(topic, editing.id, text.trim());
        toast(t('comments.changed'));
        onSent(editing.id, true);
        return;
      }
      const c = addComment(topic, body, replyTo?.id);
      toast(t(getLocal().notifyOn ? 'comments.posted' : 'comments.postedQuiet'));
      onSent(c.id, !!replyTo);
      askAfterWrite();
    });
  };

  const tags: { k: 'reply' | 'edit' | 'quote'; s: string; x: string }[] = [
    ...(quote
      ? [{ k: 'quote' as const, s: t('comments.figure', { title: quote }), x: t('comments.removeFigure') }]
      : []),
    ...(replyTo
      ? [
          {
            k: 'reply' as const,
            s: t('comments.replyTo', { who: replyTo.who ? nameOf(replyTo.who) : t('person.gone') }),
            x: t('comments.cancelReply'),
          },
        ]
      : []),
    ...(editing ? [{ k: 'edit' as const, s: t('comments.editing'), x: t('comments.cancelEdit') }] : []),
  ];

  return (
    <View style={[styles.composer, { paddingBottom: kb ? 12 : Math.max(insets.bottom, 12) }]}>
      {tags.map((g) => (
        <View key={g.k} style={styles.quote}>
          <Text style={styles.quoteT} numberOfLines={1}>
            {g.s}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={g.x} hitSlop={14} onPress={() => clear(g.k)}>
            <Icon name="close" size={13} color={colors.muted} />
          </Pressable>
        </View>
      ))}
      <View style={styles.row}>
        <TextInput
          ref={input}
          autoFocus={autoFocus}
          multiline
          value={text}
          onChangeText={setText}
          // スマホは文に合わせて自分で伸びる。ブラウザだけ高さを渡す（120 まで）
          onContentSizeChange={(e) =>
            setInputH(Math.max(42, Math.min(120, Math.ceil(e.nativeEvent.contentSize.height))))
          }
          placeholder={quote ? t('comments.figurePh') : t('comments.placeholder')}
          placeholderTextColor={colors.muted}
          style={[styles.input, Platform.OS === 'web' ? { height: inputH } : null]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('comments.send')}
          accessibilityState={{ disabled: !text.trim() }}
          onPress={send}
          style={[styles.send, !text.trim() && { opacity: 0.45 }]}>
          <Icon name="send" size={17} color={blocks ? blockColors.ink : colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  kidWrap: { marginLeft: 4, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: colors.line },
  kidB: { marginLeft: 10, paddingLeft: 14, borderLeftWidth: 4 },
  kidLit: { borderLeftColor: colors.accent },
  above: { zIndex: 2 },
  newDot: { width: 6, height: 6, borderRadius: 3, alignSelf: 'center', backgroundColor: colors.accent },
  knot: {
    position: 'absolute',
    left: -8,
    top: 14,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.line,
  },
  cmHB: { alignItems: 'center' },
  cm: { paddingTop: 10 },
  cmH: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap', flexShrink: 1 },
  who: { color: colors.text, fontSize: 12.5, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11.5 },
  cmT: { color: colors.text, fontSize: 13.5, lineHeight: 21, marginTop: 3 },
  to: { color: colors.link, fontWeight: '600' },
  cmF: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -8 },
  // ▲と「返信する」は、見た目は小さいまま押せる高さを 44 にする
  act: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44, paddingHorizontal: 8 },
  fT: { color: colors.muted, fontSize: 11.5, fontFamily: fonts.mono },
  composer: {
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: 'rgba(28,29,33,1)',
  },
  quote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.surface2,
  },
  quoteT: { color: colors.text, fontSize: 12, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: {
    ...noOutline,
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface2,
    color: colors.text,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  more: { marginLeft: 'auto', width: 30, height: 24, alignItems: 'center', justifyContent: 'center' },
  fold: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginTop: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  foldT: { color: colors.muted, fontSize: 12.5, flexShrink: 1 },
  glow: {
    position: 'absolute',
    left: -10,
    right: -10,
    top: 2,
    bottom: 0,
    borderRadius: 14,
    backgroundColor: '#38261E', // 下の声が透けない濃さ,
  },
});
