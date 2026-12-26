import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { colors, motion } from '@theme';

/**
 * 動くロゴの印。引いている間は2本の棒の長さが入れかわり、最新を確かめている間は値動きのように伸び縮みする。
 */
export function LiveMark({ height = 15, pull, busy }: { height?: number; pull: SharedValue<number>; busy: boolean }) {
  const reduce = useReducedMotion();
  const a = useSharedValue(0);
  const b = useSharedValue(0);
  useEffect(() => {
    const beat = { duration: motion.beat, easing: Easing.inOut(Easing.quad) };
    if (busy && !reduce) {
      a.set(withRepeat(withTiming(1, beat), -1, true));
      b.set(withDelay(motion.beat / 3, withRepeat(withTiming(1, beat), -1, true)));
    } else {
      a.set(withTiming(0, { duration: motion.number }));
      b.set(withTiming(0, { duration: motion.number }));
    }
  }, [busy, reduce, a, b]);
  const w = Math.max(2.5, height / 5);
  const long = useAnimatedStyle(() => ({ height: height * (1 - 0.55 * Math.max(pull.get(), a.get())) }));
  const short = useAnimatedStyle(() => ({ height: height * (0.5 + 0.6 * Math.max(pull.get(), b.get())) }));
  const bar = { width: w, backgroundColor: colors.accent, borderRadius: 1 };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: w * 0.7, height }}>
      <Animated.View style={[bar, long]} />
      <Animated.View style={[bar, short]} />
    </View>
  );
}
