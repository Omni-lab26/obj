import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { Face } from '@/components/Face';
import { requireLogin } from '@/components/flows';
import { Page } from '@/components/Page';
import { toast } from '@/components/Toast';
import { Btn, goBack, Header, Note } from '@/components/ui';
import { getInvite, getRoom, INVITE_PEOPLE, joinInvite, useDataVersion } from '@/lib/data';
import { t } from '@/i18n';
import { colors, radius, space } from '@theme';

// 招待リンクから開いたとき。だれの招待か、入ると何が見えるかを見せてから決めてもらう
export default function Invite() {
  useDataVersion();
  const { code } = useLocalSearchParams<{ code: string }>();
  const insets = useSafeAreaInsets();
  const v = getInvite(code);
  if (!v)
    return (
      <Page>
        <Header title={t('invite.title')} close />
        <ErrorView title="invite.missing" sub="invite.missingSub" />
      </Page>
    );
  const joined = !!getRoom(code);
  const open = () => router.replace({ pathname: '/room/[id]', params: { id: code } });
  const join = () =>
    requireLogin('chat', () => {
      joinInvite(code, INVITE_PEOPLE, t('invite.joined'));
      toast(t('invite.joined'));
      open();
    });
  return (
    <Page>
      <Header title={t('invite.title')} close />
      <ScrollView contentContainerStyle={styles.body}>
        <Face who={v.name} size={112} square icon={v.icon} />
        <Text style={styles.name} accessibilityRole="header">
          {v.name}
        </Text>
        <Text style={styles.about}>{v.about}</Text>
        <View style={styles.faces}>
          {INVITE_PEOPLE.map((p, i) => (
            <View key={p} style={[styles.face, i > 0 && { marginLeft: -10 }]}>
              <Face who={p} size={38} />
            </View>
          ))}
        </View>
        <Text style={styles.by}>
          {t('invite.by', { who: v.by })} · {t('group.count', { n: v.members })}
        </Text>
        <Note style={styles.note}>{t('invite.note')}</Note>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {joined ? (
          <Btn icon="chat" label={t('invite.open')} onPress={open} />
        ) : (
          <>
            <Btn icon="check" label={t('invite.join')} onPress={join} />
            <Btn tone="soft" icon="close" label={t('invite.later')} onPress={goBack} />
          </>
        )}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl, gap: 12 },
  name: { color: colors.text, fontSize: 25, lineHeight: 32, fontWeight: '800', textAlign: 'center', marginTop: 8 },
  about: { color: colors.textSoft, fontSize: 14, lineHeight: 23, textAlign: 'center' },
  faces: { flexDirection: 'row', marginTop: 8 },
  face: { padding: 3, borderRadius: 24, backgroundColor: colors.bg },
  by: { color: colors.muted, fontSize: 12.5, textAlign: 'center' },
  note: { marginTop: 12, padding: 14, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.surface },
  foot: { paddingHorizontal: space.page, paddingTop: 8, gap: 10 },
});
