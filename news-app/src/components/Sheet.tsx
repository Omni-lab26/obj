import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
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
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useScreen } from '@/hooks/useScreen';
import { useDataVersion } from '@/lib/data';
import { t } from '@/i18n';
import { colors, motion, radius, space, type } from '@theme';

import { Icon } from './Icon';

// 下から出るシート。どこからでも openSheet({...}) で出せる（ログイン・メニュー・通報・共有など）。
// 1枚だけ出す。出ている間にもう一度呼ぶと、中身が入れかわる。
type Close = (after?: () => void) => void;
type SheetDef = { title: string; body: (close: Close) => ReactNode; onDismiss?: () => void };

let show: ((d: SheetDef) => void) | null = null;
let shown = false;
let closing = false; // 閉じている途中に、もう一度閉じない
export const openSheet = (d: SheetDef) => show?.(d);
/** 下の画面の「戻る」が、シートと一緒に閉じないようにするための印 */
export const isSheetOpen = () => shown;

export function SheetHost() {
  const [cur, setCur] = useState<{ d: SheetDef; k: number } | null>(null);
  useEffect(() => {
    show = (d) => {
      shown = true;
      closing = false;
      Keyboard.dismiss();
      setCur((c) => ({ d, k: (c?.k ?? 0) + 1 }));
    };
    return () => {
      show = null;
    };
  }, []);
  // 閉じている間に別のシートが出ていたら、そちらは残す
  const gone = useCallback((k: number) => {
    setCur((c) => (c?.k === k ? null : c));
    if (closing) setTimeout(() => (shown = false));
  }, []);
  return cur ? <Frame d={cur.d} step={cur.k} gone={gone} /> : null;
}

function Frame({ d, step, gone }: { d: SheetDef; step: number; gone: (k: number) => void }) {
  useDataVersion();
  const insets = useSafeAreaInsets();
  const { width, height } = useScreen();
  const reduce = useReducedMotion();
  const y = useSharedValue(reduce ? 0 : 1); // 0＝出ている、1＝下に隠れている
  const drag = useSharedValue(0);
  const h = useSharedValue(height);
  const closeBtn = useRef<React.ComponentRef<typeof View>>(null);

  useEffect(() => {
    y.set(reduce ? 0 : withTiming(0, { duration: motion.sheet - 100 }));
  }, [reduce, y, step]);

  const close = useCallback<Close>(
    (after) => {
      if (closing) return;
      closing = true;
      Keyboard.dismiss();
      const end = () => {
        gone(step);
        // 閉じた直後に別のシートを出せるよう、片づけてから続ける
        if (after) setTimeout(after, 30);
      };
      if (reduce) return end();
      y.set(withTiming(1, { duration: 220 }));
      setTimeout(end, 230);
    },
    [gone, reduce, step, y]
  );
  const dismiss = useCallback(() => {
    d.onDismiss?.();
    close();
  }, [close, d]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    const doc = Platform.OS === 'web' ? globalThis.document : undefined;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    doc?.addEventListener('keyup', onKey);
    return () => {
      sub.remove();
      doc?.removeEventListener('keyup', onKey);
    };
  }, [dismiss]);
  // キーボードで操作している人のために、開いたら閉じるボタンへ移る
  useEffect(() => {
    if (Platform.OS === 'web')
      setTimeout(() => (closeBtn.current as unknown as HTMLElement | null)?.focus?.({ preventScroll: true }), 60);
  }, []);

  const pan = Gesture.Pan()
    .onChange((e) => {
      drag.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > 90 || e.velocityY > 900) scheduleOnRN(dismiss);
      else drag.set(withTiming(0, { duration: 180 }));
    });

  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() * h.get() + drag.get() }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: 1 - y.get() }));

  return (
    <View style={styles.host} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrim]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityLabel={t('common.close')}
          tabIndex={-1}
          onPress={dismiss}
        />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={styles.kav}>
        <Animated.View
          onLayout={(e) => h.set(e.nativeEvent.layout.height)}
          style={[styles.sheet, { width, maxHeight: height * 0.9 }, sheet]}>
          <GestureDetector gesture={pan}>
            <View>
              <View style={styles.grab}>
                <View style={styles.grabI} />
              </View>
              <View style={styles.head}>
                <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={type.headline.max}>
                  {d.title}
                </Text>
                <Pressable
                  ref={closeBtn}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.close')}
                  onPress={dismiss}
                  style={styles.xHit}>
                  <View style={styles.x}>
                    <Icon name="close" size={16} />
                  </View>
                </Pressable>
              </View>
            </View>
          </GestureDetector>
          <ScrollView
            key={step}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: Math.max(insets.bottom, 12) + 12 }}>
            {d.body(close)}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 60 },
  scrim: { backgroundColor: 'rgba(0,0,0,0.55)' },
  kav: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    flexShrink: 1,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  grab: { paddingTop: 10, paddingBottom: 6, alignItems: 'center' },
  grabI: { width: 40, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: space.page,
    paddingRight: 11,
    paddingBottom: 6,
  },
  title: { color: colors.text, fontSize: 17, fontWeight: '700', flexShrink: 1 },
  xHit: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  x: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
