import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { openLogin } from '@/components/flows';
import { Mark } from '@/components/Mark';
import { Page } from '@/components/Page';
import { Poster } from '@/components/Poster';
import { Btn, Note, pressable } from '@/components/ui';
import { useBlocks } from '@/hooks/useLook';
import { useScreen } from '@/hooks/useScreen';
import { getFeed, setLocal, useLocal, mostTalked, getVoices } from '@/lib/data';
import { noOrphan } from '@/lib/phrase';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { colors, space, type } from '@theme';

const GAP = 10;
const DRIFT = 90;
const start = () => {
  setLocal({ welcomed: true });
  router.replace('/');
};

// 初めて開いたときだけの画面。共有リンクから記事を開いた人には出さない
export default function Welcome() {
  const { lang } = useLocal();
  const insets = useSafeAreaInsets();
  const { width, height } = useScreen();
  const blocks = useBlocks();
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    p.set(withRepeat(withTiming(1, { duration: 26000, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [p, reduce]);
  const up = useAnimatedStyle(() => ({ transform: [{ translateY: -DRIFT * p.get() }] }));
  const down = useAnimatedStyle(() => ({ transform: [{ translateY: -DRIFT * (1 - p.get()) }] }));

  const art = getFeed().filter((a) => a.type !== 'note');
  const live = mostTalked(getFeed())[0];
  const w = (width - GAP * 2) / 3;
  return (
    <Page>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={[styles.wall, { height: height * 0.56 }]}>
        {[0, 1, 2].map((c) => (
          <Animated.View key={c} style={[{ width: w, gap: GAP }, c === 1 ? down : up]}>
            {art
              .filter((_, i) => i % 3 === c)
              .slice(0, 5)
              .map((a) => (
                <Poster
                  key={a.id}
                  a={a}
                  img={`sq${a.img}`}
                  aspect={0.8}
                  compact
                  style={{ width: w, borderRadius: 14 }}
                />
              ))}
          </Animated.View>
        ))}
        <LinearGradient
          colors={['rgba(17,18,20,0.45)', 'rgba(17,18,20,0.4)', colors.bg]}
          locations={[0, 0.4, 0.92]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <View style={styles.wm}>
          <Mark height={16} />
          <Text style={styles.wmT}>Orchard</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setLocal({ lang: t('welcome.other') === 'English' ? 'en' : 'ja' })}
          key={lang}
          style={pressable(styles.lang)}>
          <Text style={styles.langT}>{t('welcome.other')}</Text>
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.lead} accessibilityRole="header" maxFontSizeMultiplier={type.display.max}>
          {t('welcome.lead1')}
          {'\n'}
          {t('welcome.lead2')}
        </Text>
        <PhraseText style={styles.sub} text={t('welcome.sub')} tail />
        {live ? (
          <View style={styles.live}>
            <View style={styles.dot} />
            <PhraseText
              style={styles.liveT}
              numberOfLines={2}
              text={t('welcome.live', { n: getVoices(live.id).n, title: live.title })}
            />
          </View>
        ) : null}
        <Btn label={t('welcome.start')} icon={blocks ? 'next' : undefined} onPress={start} style={{ marginTop: 18 }} />
        <Note style={styles.startS}>{t('welcome.startSub')}</Note>
        <Btn tone="soft" icon="user" label={t('welcome.login')} onPress={() => openLogin('plain', start)} />
        <Text style={styles.agree}>
          {t('welcome.agreeA')}
          <Text accessibilityRole="link" style={styles.a} onPress={() => router.push('/doc/terms')}>
            {t('doc.terms')}
          </Text>
          {t('welcome.agreeB')}
          <Text accessibilityRole="link" style={styles.a} onPress={() => router.push('/doc/privacy')}>
            {t('doc.privacy')}
          </Text>
          {noOrphan(t('welcome.agreeC'))}
        </Text>
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  wall: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', gap: GAP, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.page },
  wm: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  wmT: { color: colors.text, fontSize: 19, fontWeight: '700' },
  lang: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  langT: { color: colors.text, fontSize: 13, fontWeight: '600' },
  body: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: space.page, paddingTop: 120 },
  lead: { color: colors.text, fontSize: 34, lineHeight: 46, fontWeight: '800' },
  sub: { color: colors.textSoft, fontSize: 14, lineHeight: 23, marginTop: 10 },
  live: { flexDirection: 'row', gap: 9, marginTop: 14 },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 7, backgroundColor: colors.accent },
  liveT: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 20 },
  startS: { textAlign: 'center', marginTop: 8, marginBottom: 14 },
  agree: { color: colors.muted, fontSize: 11.5, lineHeight: 19, textAlign: 'center', marginTop: 16 },
  a: { color: colors.text, textDecorationLine: 'underline' },
});
