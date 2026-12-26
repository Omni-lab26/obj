import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBlocks } from '@/hooks/useLook';
import { blockColors, colors, layout } from '@theme';

// 下（タブと「みんなの声」のバーの上）に短く出る知らせ。どこからでも toast('…') で出せる。
// 上に出すと、記事の戻るボタンや右上のボタンにかぶるため下に置く。読み上げにも伝える。
type Action = { label: string; onPress: () => void }; // 「元に戻す」など
let show: ((s: string, a?: Action) => void) | null = null;
export const toast = (s: string, a?: Action) => show?.(s, a);

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const blocks = useBlocks();
  const [msg, setMsg] = useState<{ s: string; k: number; a?: Action } | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    show = (s, a) => {
      setMsg({ s, a, k: Date.now() });
      AccessibilityInfo.announceForAccessibility(s);
      clearTimeout(timer);
      timer = setTimeout(() => setMsg(null), a ? 4500 : 1900);
    };
    return () => {
      show = null;
      clearTimeout(timer);
    };
  }, []);
  if (!msg) return null;
  return (
    <Animated.View
      key={msg.k}
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(200)}
      pointerEvents={msg.a ? 'auto' : 'none'}
      style={[
        styles.wrap,
        msg.a && styles.withA,
        blocks && styles.wrapB,
        { bottom: insets.bottom + layout.tabBarBottom + layout.tabBarHeight + 10 + layout.voiceBar + 12 },
      ]}>
      {blocks ? <View style={styles.ball} /> : null}
      <Text style={[styles.t, blocks && styles.tB]}>{msg.s}</Text>
      {msg.a ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setMsg(null);
            msg.a?.onPress();
          }}
          style={styles.a}>
          <Text style={[styles.aT, blocks && { color: blockColors.ink }]}>{msg.a.label}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: layout.maxWidth - 32,
    marginHorizontal: 16,
    zIndex: 100,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(40,41,46,0.97)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  wrapB: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 12,
    borderWidth: 0,
    backgroundColor: blockColors.cream,
  },
  ball: { width: 14, height: 14, borderRadius: 7, backgroundColor: blockColors.dot },
  tB: { color: blockColors.ink, fontWeight: '700', flexShrink: 1 },
  t: { color: colors.text, fontSize: 12.5, lineHeight: 18, fontWeight: '600', flexShrink: 1 },
  withA: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 2, paddingRight: 4 },
  a: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  aT: { color: colors.accent, fontSize: 12.5, fontWeight: '700' },
});
