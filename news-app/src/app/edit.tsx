import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconPicker, RolePicker } from '@/components/flows';
import { Page } from '@/components/Page';
import { toast } from '@/components/Toast';
import { Btn, Field, goBack, Group, Header, Label, SwitchRow } from '@/components/ui';
import { updateMe, useLocal } from '@/lib/data';
import { NAME_MAX } from '@/lib/format';
import { t } from '@/i18n';
import { space } from '@theme';

export default function Edit() {
  const { me } = useLocal();
  const insets = useSafeAreaInsets();
  const [d, setD] = useState(me);
  if (!me || !d) return <Redirect href="/me" />;
  const set = (p: Partial<typeof d>) => setD({ ...d, ...p });
  const save = () => {
    updateMe({ ...d, name: d.name.trim(), role: d.role.trim(), bio: d.bio.trim() });
    goBack();
    toast(t('edit.saved'));
  };
  return (
    <Page>
      <Header title={t('edit.title')} close />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + 40 }}>
        <Label>{t('edit.icon')}</Label>
        <IconPicker none value={d.icon} onChange={(icon) => set({ icon })} who={d.name || me.name} />
        <Field label={t('edit.name')} value={d.name} maxLength={NAME_MAX} onChangeText={(name) => set({ name })} />
        <Label>{t('edit.role')}</Label>
        <RolePicker value={d.role} onChange={(role) => set({ role })} />
        <Group>
          <SwitchRow
            label={t('edit.showRole')}
            sub={t('edit.showRoleSub')}
            on={d.showRole}
            onChange={(showRole) => set({ showRole })}
          />
        </Group>
        <Field
          label={t('edit.bio')}
          value={d.bio}
          multiline
          maxLength={120}
          placeholder={t('edit.bioPh')}
          onChangeText={(bio) => set({ bio })}
        />
        <View style={{ height: 20 }} />
        <Btn icon="check" label={t('edit.save')} disabled={!d.name.trim()} onPress={save} />
      </ScrollView>
    </Page>
  );
}
