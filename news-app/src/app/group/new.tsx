import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { IconPicker, requireLogin } from '@/components/flows';
import { Page } from '@/components/Page';
import { openSheet } from '@/components/Sheet';
import { Btn, Field, Group, Header, Label, Note, Row } from '@/components/ui';
import { createRoom, getPeople, roleOf, useDataVersion } from '@/lib/data';
import type { Room } from '@/lib/data/types';
import { copy } from '@/lib/copy';
import { inviteUrl } from '@/constants/links';
import { t } from '@/i18n';
import { space } from '@theme';

export default function NewGroup() {
  useDataVersion();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(1);
  const [who, setWho] = useState<string[]>([]);
  const create = () =>
    requireLogin('chat', () => {
      const r = createRoom(name, icon, who, [
        t('group.made', { name: name.trim() }),
        ...(who.length ? [t('group.madeWith', { who: who.join('、') })] : []),
        t('group.madeLink'),
      ]);
      router.replace({ pathname: '/room/[id]', params: { id: r.id } });
      setTimeout(() => openMade(r), 350);
    });
  return (
    <Page>
      <Header title={t('group.new')} close />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: 20 }}>
        <View style={styles.face}>
          <Face who={name || '?'} icon={icon} size={88} square />
        </View>
        <Field
          label={t('group.name')}
          value={name}
          onChangeText={setName}
          maxLength={30}
          placeholder={t('group.namePh')}
        />
        <Label>{t('edit.icon')}</Label>
        <IconPicker square value={icon} onChange={setIcon} who={name || '?'} />
        <Group title={t('group.invite')}>
          {getPeople().map((p) => (
            <Row
              key={p}
              label={p}
              sub={roleOf(p)}
              selected={who.includes(p)}
              onPress={() => setWho((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]))}
            />
          ))}
        </Group>
        <Note style={{ marginTop: 10 }}>{t('group.inviteSub')}</Note>
      </ScrollView>
      <View style={{ paddingHorizontal: space.page, paddingTop: 8, paddingBottom: Math.max(insets.bottom, 14) }}>
        <Btn
          icon="check"
          label={who.length ? t('group.createN', { n: who.length }) : t('group.create')}
          disabled={!name.trim()}
          onPress={create}
        />
      </View>
    </Page>
  );
}

const openMade = (r: Room) =>
  openSheet({
    title: t('group.made', { name: r.name }),
    body: (close) => (
      <View style={{ gap: 12 }}>
        <Note>{t('group.madeLink')}</Note>
        <Btn icon="copy" label={t('group.copy')} onPress={() => close(() => copy(inviteUrl(r.code ?? r.id)))} />
        <Btn tone="soft" icon="chat" label={t('invite.open')} onPress={() => close()} />
      </View>
    ),
  });

const styles = StyleSheet.create({ face: { alignItems: 'center', paddingTop: 8 } });
