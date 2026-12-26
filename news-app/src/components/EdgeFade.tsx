import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import type { StyleProp, ViewStyle } from 'react-native';

/** 画面の上下の端で、本文をすっと暗く消す。重なったボタンと文字がぶつからないようにする */
export function EdgeFade({
  edge,
  style,
}: {
  edge: 'top' | 'bottom';
  style?: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
}) {
  const stops = ['rgba(0,0,0,0.98)', 'rgba(0,0,0,0.93)', 'rgba(0,0,0,0)'] as const;
  return (
    <Animated.View pointerEvents="none" style={[styles.box, edge === 'top' ? { top: 0 } : { bottom: 0 }, style]}>
      <LinearGradient
        colors={edge === 'top' ? stops : [stops[2], stops[1], stops[0]]}
        locations={edge === 'top' ? [0, 0.55, 1] : [0, 0.32, 1]}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute', left: 0, right: 0 } });
