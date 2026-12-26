import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { block, hideGenre } from '@/components/flows';
import { openSheet } from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { Btn, Field, Group, MiniBtn, Note, Para, SwitchRow } from '@/components/ui';
import { deleteAccount, getLocal, setLocal, useLocal } from '@/lib/data';
import type { NotifyKey } from '@/lib/local';
import { t } from '@/i18n';
import { colors, space } from '@theme';

// 設定の、シートの中身
const FEED: [NotifyKey, string, string?][] = [
  ['video', 'nVideo'],
  ['breaking', 'nBreaking', 'nBreakingSub'],
  ['note', 'nNote'],
  ['deep', 'nDeep'],
];
const TALK: [NotifyKey, string][] = [
  ['reply', 'nReply'],
  ['react', 'nReact'],
  ['group', 'nGroup'],
];

/** お知らせの種類 */
export function NoticeKinds() {
  const { notify, notifyOn } = useLocal();
  const row = ([k, label, sub]: [NotifyKey, string, string?]) => (
    <SwitchRow
      key={k}
      label={t(`settings.${label}` as 'settings.nVideo')}
      sub={sub ? t(`settings.${sub}` as 'settings.nBreakingSub') : undefined}
      on={notify[k]}
      onChange={(v) => setLocal({ notify: { ...getLocal().notify, [k]: v } })}
    />
  );
  return (
    <View>
      <Group>
        <SwitchRow
          icon="bell"
          label={t('settings.receive')}
          on={notifyOn}
          onChange={(v) => setLocal({ notifyOn: v })}
        />
      </Group>
      <View style={!notifyOn && { opacity: 0.45 }} pointerEvents={notifyOn ? 'auto' : 'none'}>
        <Group title={t('settings.nFeedH')}>{FEED.map(row)}</Group>
        <Group title={t('settings.nTalkH')}>{TALK.map(row)}</Group>
      </View>
    </View>
  );
}

/** 外せるものの一覧（ミュートした言葉・ブロックした人・興味なしのジャンル） */
function List({ items, action, onPress }: { items: string[]; action: string; onPress: (x: string) => void }) {
  if (!items.length) return <Note style={styles.none}>{t('settings.none')}</Note>;
  return (
    <Group>
      {items.map((x) => (
        <View key={x} style={styles.row}>
          <Text style={styles.t} numberOfLines={1}>
            {x}
          </Text>
          <MiniBtn label={action} onPress={() => onPress(x)} />
        </View>
      ))}
    </Group>
  );
}
export const Blocked = () => <List items={useLocal().blocked} action={t('person.unblock')} onPress={block} />;
export const HiddenGenres = () => <List items={useLocal().hidden} action={t('settings.bring')} onPress={hideGenre} />;
export function Words() {
  const { words } = useLocal();
  const [w, setW] = useState('');
  const add = () => {
    const x = w.trim();
    if (x && !words.includes(x)) setLocal({ words: [...words, x] });
    setW('');
  };
  return (
    <View style={{ gap: 10 }}>
      <Note>{t('settings.wordsSub')}</Note>
      <Field value={w} onChangeText={setW} maxLength={20} placeholder={t('settings.wordsPh')} onSubmitEditing={add} />
      <Btn icon="plus" label={t('settings.add')} disabled={!w.trim()} onPress={add} />
      <List
        items={words}
        action={t('search.clear')}
        onPress={(x) => setLocal({ words: getLocal().words.filter((y) => y !== x) })}
      />
    </View>
  );
}

/** アカウントの削除。まちがって押さないよう、言葉を打ってもらう */
export const openRemove = () => openSheet({ title: t('settings.remove'), body: (close) => <Remove close={close} /> });
function Remove({ close }: { close: (after?: () => void) => void }) {
  const [s, setS] = useState('');
  const word = t('settings.removeWord');
  return (
    <View style={{ gap: 12 }}>
      <Para>{t('settings.removeSub')}</Para>
      <Field
        label={t('settings.removeType', { word })}
        value={s}
        onChangeText={setS}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Btn
        tone="danger"
        icon="trash"
        label={t('settings.remove')}
        disabled={s.trim().toLowerCase() !== word.toLowerCase()}
        onPress={() =>
          close(() => {
            deleteAccount();
            router.dismissTo('/');
            toast(t('settings.removeDone'));
          })
        }
      />
      <Btn tone="soft" icon="close" label={t('menu.cancel')} onPress={() => close()} />
    </View>
  );
}

const styles = StyleSheet.create({
  none: { textAlign: 'center', paddingVertical: space.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  t: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
});
