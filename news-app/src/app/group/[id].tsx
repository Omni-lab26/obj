import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { Face } from '@/components/Face';
import { confirm, openPerson } from '@/components/flows';
import { Page } from '@/components/Page';
import { toast } from '@/components/Toast';
import { Btn, Group, Header, MiniBtn, Note, pressable, Row, SwitchRow } from '@/components/ui';
import {
  getMembers,
  getRoom,
  leaveRoom,
  ME,
  muteRoom,
  nameOf,
  openDm,
  renewCode,
  roleOf,
  roomIcon,
  useLocal,
} from '@/lib/data';
import { copy } from '@/lib/copy';
import { inviteUrl } from '@/constants/links';
import { t } from '@/i18n';
import { colors, fonts, radius, space } from '@theme';

export default function GroupInfo() {
  const { blocked } = useLocal();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const r = getRoom(id);
  if (!r)
    return (
      <Page>
        <Header title={t('group.info')} />
        <ErrorView title="room.missing" sub="room.missingSub" />
      </Page>
    );
  const dm = r.kind === 'dm';
  const people = getMembers(r);
  const total = r.members ?? people.length + 1;
  const rest = total - people.length - 1;
  const url = inviteUrl(r.code ?? r.id);
  const talk = (who: string) =>
    router.push({ pathname: '/room/[id]', params: { id: openDm(who, t('room.dmNote', { who })) } });
  return (
    <Page>
      <Header title={t(dm ? 'group.dmInfo' : 'group.info')} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + 40 }}>
        <View style={styles.top}>
          <Face who={r.name} size={84} square={!dm} {...roomIcon(r)} />
          <Text style={styles.name} accessibilityRole="header">
            {r.name}
          </Text>
          {dm ? null : <Text style={styles.count}>{t('group.count', { n: total })}</Text>}
        </View>
        {dm ? null : (
          <View style={styles.link}>
            <Text style={styles.linkH}>{t('group.link')}</Text>
            <Text style={styles.linkT} numberOfLines={1}>
              {url.replace('https://', '')}
            </Text>
            <Note>{t('group.linkSub')}</Note>
            <Btn icon="copy" label={t('group.copy')} onPress={() => copy(url)} style={{ marginTop: 6 }} />
            {r.mine ? (
              <Btn tone="soft" label={t('group.renew')} onPress={() => (renewCode(r.id), toast(t('group.renewed')))} />
            ) : null}
          </View>
        )}
        <Group title={t('group.members')}>
          <Member who={ME} sub={r.mine ? t('group.owner') : roleOf(ME) || t('group.you')} />
          {people.map((p) => (
            <Member key={p} who={p} sub={roleOf(p)} onTalk={dm || blocked.includes(p) ? undefined : () => talk(p)} />
          ))}
          {rest > 0 ? <Row label={t('group.more', { n: rest })} /> : null}
        </Group>
        <Group>
          <SwitchRow icon="bell" label={t('group.notify')} on={!r.quiet} onChange={() => muteRoom(r.id)} />
          {dm ? null : (
            <Row
              icon="exit"
              danger
              label={t('group.leave')}
              onPress={() =>
                confirm({
                  title: t('group.leaveQ', { name: r.name }),
                  sub: t('group.leaveSub'),
                  yes: t('group.leave'),
                  onYes: () => {
                    router.dismissTo('/chat');
                    leaveRoom(r.id);
                    toast(t('group.left'));
                  },
                })
              }
            />
          )}
        </Group>
      </ScrollView>
    </Page>
  );
}

function Member({ who, sub, onTalk }: { who: string; sub?: string; onTalk?: () => void }) {
  return (
    <View style={styles.member}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('comments.open', { who: nameOf(who) })}
        onPress={() => openPerson(who)}
        style={pressable(styles.memberIn)}>
        <Face who={who} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={styles.memberT} numberOfLines={1}>
            {nameOf(who)}
          </Text>
          {sub ? <Text style={styles.memberS}>{sub}</Text> : null}
        </View>
      </Pressable>
      {onTalk ? <MiniBtn label={t('group.talk')} onPress={onTalk} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  name: { color: colors.text, fontSize: 21, lineHeight: 28, fontWeight: '800', textAlign: 'center' },
  count: { color: colors.muted, fontSize: 12.5 },
  link: { gap: 8, padding: 16, borderRadius: radius.card, backgroundColor: colors.surface },
  linkH: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  linkT: { color: colors.text, fontSize: 16, fontFamily: fonts.monoBold },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  memberIn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  memberT: { color: colors.text, fontSize: 14, fontWeight: '700' },
  memberS: { color: colors.muted, fontSize: 11.5, marginTop: 1 },
});
