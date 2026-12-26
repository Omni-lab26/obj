import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { confirm, openApply, openLogin } from '@/components/flows';
import { Icon, type IconName } from '@/components/Icon';
import { Page } from '@/components/Page';
import { Poster } from '@/components/Poster';
import { Blocked, HiddenGenres, NoticeKinds, openRemove, Words } from '@/components/settings/Choices';
import { openSheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Group, Header, Row, SwitchRow } from '@/components/ui';
import { LookPreview, setLook, useBlocks, useLook } from '@/hooks/useLook';
import { getFeed, getLocal, getTopVoice, setLocal, signOut, useLocal } from '@/lib/data';
import type { Article } from '@/lib/data/types';
import type { Local } from '@/lib/local';
import type { Look } from '@/lib/prefs';
import { t } from '@/i18n';
import { blockColors, colors, feedback, radius, space } from '@theme';

const LOOKS: Look[] = ['standard', 'blocks'];
const TABS: IconName[] = ['home', 'library', 'people', 'chat'];

// 設定。選ぶものは下からのシートで出し、画面を増やさない
export default function Settings() {
  const l = useLocal();
  const insets = useSafeAreaInsets();
  const off = t('settings.off');
  const sheet = (title: string, body: () => ReactNode) => () => openSheet({ title, body });
  // 1つ選ぶと閉じるシート
  const choose =
    <K extends keyof Local>(title: string, key: K, items: { v: Local[K]; label: string; sub?: string }[]) =>
    () =>
      openSheet({
        title,
        body: (close) => (
          <Group>
            {items.map((x) => (
              <Row
                key={String(x.v)}
                label={x.label}
                sub={x.sub}
                selected={getLocal()[key] === x.v}
                onPress={() => close(() => setLocal({ [key]: x.v }))}
              />
            ))}
          </Group>
        ),
      });
  const quiets = (['', '22:00-8:00', '23:00-7:00', '0:00-6:00'] as const).map((v) => ({
    v,
    label: v ? v.replace('-', ' – ') : off,
  }));
  const dms = [
    { v: 'group' as const, label: t('settings.dmGroup') },
    { v: 'talked' as const, label: t('settings.dmTalked') },
    { v: 'none' as const, label: t('settings.dmNone'), sub: t('settings.dmNoneSub') },
  ];
  const langs = [
    { v: 'auto' as const, label: t('settings.langAuto') },
    { v: 'ja' as const, label: t('lang.ja') },
    { v: 'en' as const, label: t('lang.en') },
  ];
  const sorts = (['top', 'new'] as const).map((v) => ({ v, label: t(`comments.${v}`) }));
  const now = <T,>(list: { v: T; label: string }[], v: T) => list.find((x) => x.v === v)?.label;
  const via = { apple: t('settings.viaApple'), google: t('settings.viaGoogle'), mail: t('settings.viaMail') };
  return (
    <Page>
      <Header title={t('settings.title')} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + 40 }}>
        <Group title={t('settings.account')}>
          {l.me ? (
            <>
              <Row icon="user" label={t('me.edit')} sub={l.me.name} onPress={() => router.push('/edit')} />
              <Row label={t('settings.loginBy')} value={via[l.me.via as keyof typeof via] ?? ''} />
              <Row
                label={t('settings.apply')}
                value={t(
                  l.apply === 'ok'
                    ? 'settings.applyOk'
                    : l.apply === 'pending'
                      ? 'settings.applyPending'
                      : 'settings.applyNone'
                )}
                onPress={l.apply === 'none' ? openApply : undefined}
              />
            </>
          ) : (
            <Row icon="user" label={t('login.title')} sub={t('login.reason.plain')} onPress={() => openLogin()} />
          )}
        </Group>

        <Looks />

        {l.me ? (
          <Group title={t('settings.notices')}>
            <SwitchRow
              icon="bell"
              label={t('settings.receive')}
              on={l.notifyOn}
              onChange={(notifyOn) => setLocal({ notifyOn })}
            />
            <Row
              label={t('settings.kinds')}
              sub={t('settings.kindsSub')}
              onPress={sheet(t('settings.kinds'), () => (
                <NoticeKinds />
              ))}
            />
            <Row
              icon="moon"
              label={t('settings.quiet')}
              sub={t('settings.quietSub')}
              value={now(quiets, l.quiet)}
              onPress={choose(t('settings.quiet'), 'quiet', quiets)}
            />
          </Group>
        ) : null}

        <Group title={t('settings.safety')}>
          {l.me ? (
            <Row
              icon="chat"
              label={t('settings.dm')}
              sub={now(dms, l.dm)}
              onPress={choose(t('settings.dm'), 'dm', dms)}
            />
          ) : null}
          <Row
            icon="hide"
            label={t('settings.words')}
            value={t('settings.count', { n: l.words.length })}
            onPress={sheet(t('settings.words'), () => (
              <Words />
            ))}
          />
          <Row
            icon="block"
            label={t('settings.blocked')}
            value={t('settings.people', { n: l.blocked.length })}
            onPress={sheet(t('settings.blocked'), () => (
              <Blocked />
            ))}
          />
          <Row icon="flag" label={t('settings.reportHow')} onPress={() => router.push('/doc/contact')} />
        </Group>

        <Group title={t('settings.display')}>
          <Row
            icon="globe"
            label={t('settings.lang')}
            value={now(langs, l.lang)}
            onPress={choose(t('settings.lang'), 'lang', langs)}
          />
          <Row
            icon="talk"
            label={t('settings.sort')}
            value={now(sorts, l.commentSort)}
            onPress={choose(t('settings.sort'), 'commentSort', sorts)}
          />
          <Row
            icon="library"
            label={t('settings.hiddenG')}
            value={t('settings.count', { n: l.hidden.length })}
            onPress={sheet(t('settings.hiddenG'), () => (
              <HiddenGenres />
            ))}
          />
        </Group>

        <Group title={t('settings.others')}>
          {(['terms', 'privacy', 'rules', 'contact'] as const).map((k) => (
            <Row
              key={k}
              icon={k === 'contact' ? 'mail' : 'doc'}
              label={t(`doc.${k}`)}
              onPress={() => router.push({ pathname: '/doc/[kind]', params: { kind: k } })}
            />
          ))}
        </Group>

        {l.me ? (
          <Group>
            <Row
              icon="exit"
              label={t('settings.logout')}
              right={<View />}
              onPress={() =>
                confirm({
                  title: t('settings.logoutQ'),
                  sub: t('settings.logoutSub'),
                  yes: t('settings.logout'),
                  onYes: () => {
                    signOut();
                    router.dismissTo('/');
                    toast(t('settings.logoutDone'));
                  },
                })
              }
            />
            <Row icon="trash" danger label={t('settings.remove')} onPress={openRemove} />
          </Group>
        ) : null}
      </ScrollView>
    </Page>
  );
}

/** 見た目（標準・つみき）。実際の部品で描いた小さな見本から選ぶ */
function Looks() {
  const look = useLook();
  const a = getFeed().find((x) => x.tag === '#株式') ?? getFeed()[0];
  return (
    <View style={{ marginTop: 26 }}>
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
    </View>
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
  h: { color: colors.muted, fontSize: 12, fontWeight: '700' },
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
