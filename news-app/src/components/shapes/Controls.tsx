import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { blockColors, colors, fonts, motion } from '@theme';

import type { IconName } from '../Icon';
import { Icon } from '../Icon';
import { BlockIcon } from './BlockIcon';

// 着せ替え「つみき」の操作の部品。文字の面と丸を、細いすき間でつなぐ
const GAP = 2;
const BIG = 24;
const TIGHT = 5;

/** 文字の面＋丸いアイコン。押すと丸が弾む */
export function SlabButton({
  label,
  icon,
  onPress,
  size = 44,
  tone = 'cream',
  style,
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  size?: number;
  tone?: 'cream' | 'dark';
  style?: StyleProp<ViewStyle>;
}) {
  const s = useSharedValue(1);
  const reduce = useReducedMotion();
  const ball = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  const cream = tone === 'cream';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={Math.max(0, (44 - size) / 2)}
      onPressIn={() => !reduce && s.set(withTiming(0.86, { duration: motion.press }))}
      onPressOut={() => !reduce && s.set(withSpring(1, motion.bounce))}
      onPress={onPress}
      style={[styles.slab, style]}>
      <View style={[styles.words, { height: size, backgroundColor: cream ? blockColors.cream : blockColors.slab }]}>
        <Text style={[styles.label, size < 40 && styles.labelSm, { color: cream ? blockColors.ink : colors.text }]}>
          {label}
        </Text>
      </View>
      <Animated.View style={[styles.ball, { width: size, height: size, borderRadius: size / 2 }, ball]}>
        <BlockIcon name={icon} size={size * 0.44} color={blockColors.ink} dot={blockColors.cream} />
      </Animated.View>
    </Pressable>
  );
}

/** 切りかえ。となりとつながった面で、選んだ所だけクリームになり丸がつく */
export function JoinedChips<T extends string>({
  items,
  value,
  onChange,
  onLongPress,
  fill,
  style,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  onLongPress?: () => void;
  fill?: boolean; // 横いっぱいに等分する（図の中）
  style?: StyleProp<ViewStyle>;
}) {
  const row = items.map((it, i) => {
    const on = it.key === value;
    return (
      <Pressable
        key={it.key}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        onLongPress={onLongPress}
        onPress={() => {
          if (on) return;
          Haptics.selectionAsync().catch(() => {});
          onChange(it.key);
        }}
        style={[styles.chipHit, fill && { flex: 1 }]}>
        <View
          style={[
            styles.chip,
            i === 0 && styles.first,
            i === items.length - 1 && styles.last,
            on && styles.chipOn,
            fill && styles.chipFill,
          ]}>
          {on ? <View style={styles.pip} /> : null}
          <Text numberOfLines={1} style={[styles.chipT, on && { color: blockColors.ink }]}>
            {it.label}
          </Text>
        </View>
      </Pressable>
    );
  });
  if (fill) return <View style={[styles.chips, style]}>{row}</View>;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.noGrow}
      contentContainerStyle={[styles.chips, style]}>
      {row}
    </ScrollView>
  );
}

/** ▲を押したときの動き：印が小さく跳ね、数字が下から入れかわる（標準とつみきで同じ） */
function useVoteMotion(on: boolean, size: number) {
  const y = useSharedValue(0);
  const reduce = useReducedMotion();
  const [was, setWas] = useState(on);
  const [moved, setMoved] = useState(false);
  if (was !== on) {
    setWas(on);
    setMoved(true);
  }
  // 押してオンになったときだけ跳ねる（一覧を開いた時点でオンのものは跳ねない）
  const before = useRef(on);
  useEffect(() => {
    if (on && !before.current && !reduce)
      y.set(withSequence(withTiming(-size * 1.1, { duration: motion.press }), withSpring(0, motion.bounce)));
    before.current = on;
  }, [on, reduce, size, y]);
  const jump = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  return { jump, entering: moved && !reduce ? FadeInDown.duration(motion.number) : undefined };
}

/** 標準の▲ */
export function PlainVote({ on, n, size = 13 }: { on: boolean; n: string; size?: number }) {
  const { jump, entering } = useVoteMotion(on, size * 0.55);
  return (
    <View style={styles.plainVote}>
      <Animated.View style={jump}>
        <Icon name={on ? 'upFilled' : 'up'} size={size} color={on ? colors.accent : colors.muted} />
      </Animated.View>
      <Animated.Text
        key={n}
        entering={entering}
        style={[styles.plainVoteT, on && { color: colors.accent, fontFamily: fonts.monoBold }]}>
        {n}
      </Animated.Text>
    </View>
  );
}

/** つみきの▲。木と実の形。押すと実が跳ねる */
export function VoteMark({ on, n, size = 17 }: { on: boolean; n: string; size?: number }) {
  const { jump, entering } = useVoteMotion(on, size);
  const r = size / 8;
  const c = on ? blockColors.cream : colors.muted;
  return (
    <View style={styles.vote}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M11.5 2.5V15H2.5zM12.5 2.5V15H21.5z" fill={c} />
        </Svg>
        <Animated.View
          style={[
            {
              position: 'absolute',
              left: size / 2 - r,
              top: size * 0.8125 - r,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              backgroundColor: on ? blockColors.dot : c,
            },
            jump,
          ]}
        />
      </View>
      <Animated.Text
        key={n}
        entering={entering}
        style={[styles.voteT, on && { color: blockColors.cream, fontFamily: fonts.monoBold }]}>
        {n}
      </Animated.Text>
    </View>
  );
}

/** 丸いアイコンだけのボタンの面（押す部品は呼ぶ側が持つ） */
export function Ball({ size, color, children }: { size: number; color: string; children: ReactNode }) {
  return (
    <View style={[styles.ball, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  plainVote: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  plainVoteT: { color: colors.muted, fontSize: 11.5, fontFamily: fonts.mono },
  slab: { flexDirection: 'row', alignItems: 'center', gap: GAP },
  words: {
    justifyContent: 'center',
    paddingLeft: 17,
    paddingRight: 13,
    borderTopLeftRadius: BIG,
    borderBottomLeftRadius: BIG,
    borderTopRightRadius: TIGHT,
    borderBottomRightRadius: TIGHT,
  },
  label: { fontSize: 14, fontWeight: '800' },
  labelSm: { fontSize: 11.5, fontWeight: '700' },
  ball: { alignItems: 'center', justifyContent: 'center', backgroundColor: blockColors.dot },
  noGrow: { flexGrow: 0, flexShrink: 0 },
  chips: { flexDirection: 'row', gap: GAP },
  chipHit: { minHeight: 44, justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: TIGHT,
    backgroundColor: blockColors.slab,
  },
  chipFill: { paddingHorizontal: 4 },
  chipOn: { backgroundColor: blockColors.cream, borderRadius: 18 },
  first: { borderTopLeftRadius: 18, borderBottomLeftRadius: 18 },
  last: { borderTopRightRadius: 18, borderBottomRightRadius: 18 },
  pip: { width: 8, height: 8, borderRadius: 4, backgroundColor: blockColors.dot },
  chipT: { color: '#D7D8DC', fontSize: 12, fontWeight: '700' },
  vote: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  voteT: { color: colors.muted, fontSize: 12, fontFamily: fonts.mono },
});
