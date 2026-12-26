import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { Icon, type IconName } from '@/components/Icon';
import { Page } from '@/components/Page';
import { Poster } from '@/components/Poster';
import { LookPreview, setLook, useBlocks, useLook } from '@/hooks/useLook';
import { getFeed, getTopVoice } from '@/lib/data';
import type { Article } from '@/lib/data/types';
import type { Look } from '@/lib/prefs';
import { t } from '@/i18n';
import { blockColors, colors, feedback, radius, space } from '@theme';

const LOOKS: Look[] = ['standard', 'blocks'];
const TABS: IconName[] = ['home', 'library', 'people', 'chat'];

// 設定。いまは「見た目」だけ。ほかの項目は screens.md の順に足していく
export default function Settings() {
  const insets = useSafeAreaInsets();
  const look = useLook();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const a = getFeed().find((x) => x.tag === `#${t('settings.sampleTopic')}`) ?? getFeed()[0];
  return (
    <Page>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={back} style={styles.btn}>
          <Icon name="back" size={18} />
        </Pressable>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <View style={styles.btn} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space.page, paddingBottom: insets.bottom + 40 }}>
        <Text style={styles.h} accessibilityRole="header">
          {t('settings.look')}
        </Text>
        <Text style={styles.hint}>{t('settings.lookHint')}</Text>
        <View style={styles.cards}>
          {LOOKS.map((k) => {
            const on = look === k;
            return (
              <Pressable
                key={k}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${t(`settings.${k}`)}、${t(`settings.${k}Sub`)}`}
                onPress={() => {
                  if (on) return;
                  Haptics.selectionAsync().catch(() => {});
                  setLook(k);
                }}
                style={({ pressed }) => [
                  styles.card,
                  on && styles.cardOn,
                  pressed && { opacity: feedback.pressedOpacity },
                ]}>
                <LookPreview look={k}>
                  <Sample a={a} />
                </LookPreview>
                <View style={styles.name}>
                  <Text style={styles.nameT}>{t(`settings.${k}`)}</Text>
                  {on ? <Text style={styles.using}>{t('settings.using')}</Text> : null}
                </View>
                <Text style={styles.sub}>{t(`settings.${k}Sub`)}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </Page>
  );
}

/** その見た目で描いた、小さな画面の見本（押せない） */
function Sample({ a }: { a: Article }) {
  const blocks = useBlocks();
  const voice = getTopVoice(a.id);
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.sample}>
      <Poster a={a} compact style={{ borderRadius: radius.thumbSm }} />
      <View style={styles.line}>
        <Face who={voice?.who ?? 'Orchard'} size={20} />
        <View style={styles.bars}>
          <View style={[styles.bar, { width: '90%' }]} />
          <View style={[styles.bar, { width: '60%' }]} />
        </View>
        <Icon name="upFilled" size={16} color={colors.accent} />
      </View>
      <View style={[styles.tabs, blocks && { backgroundColor: blockColors.bar }]}>
        {TABS.map((n, i) => (
          <View
            key={n}
            style={[styles.tab, i === 0 && { backgroundColor: blocks ? blockColors.cream : 'rgba(255,255,255,0.14)' }]}>
            <Icon
              name={n}
              size={14}
              color={i === 0 && blocks ? blockColors.ink : colors.text}
              dot={i ? undefined : blockColors.dot}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.page - 6,
  },
  btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  h: { color: colors.text, fontSize: 19, fontWeight: '700' },
  hint: { color: colors.muted, fontSize: 12.5, lineHeight: 19, marginTop: 4 },
  cards: { flexDirection: 'row', gap: 12, marginTop: 16 },
  card: { flex: 1, padding: 10, borderRadius: radius.card, borderWidth: 2, borderColor: colors.line },
  cardOn: { borderColor: colors.accent },
  name: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  nameT: { color: colors.text, fontSize: 15, fontWeight: '700' },
  using: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 11.5, lineHeight: 17, marginTop: 2 },
  sample: { gap: 10 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  bars: { flex: 1, gap: 4 },
  bar: { height: 5, borderRadius: 3, backgroundColor: colors.line },
  tabs: { flexDirection: 'row', padding: 3, borderRadius: 999, backgroundColor: colors.surface2 },
  tab: { flex: 1, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});
