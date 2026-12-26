import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { Face } from '@/components/Face';
import { confirm, openMenu, openPerson, safetyRows } from '@/components/flows';
import { Icon } from '@/components/Icon';
import { Page } from '@/components/Page';
import { openPost, QuoteCard } from '@/components/PostCard';
import { goBack, Header, pressable, RoundBtn } from '@/components/ui';
import { useBlocks } from '@/hooks/useLook';
import { useScreen } from '@/hooks/useScreen';
import { deleteMessage, getArticle, getPost, getRoom, nameOf, readRoom, sendMessage, useDataVersion } from '@/lib/data';
import type { Message, Room } from '@/lib/data/types';
import { copy } from '@/lib/copy';
import { t } from '@/i18n';
import { noOutline } from '@/lib/noOutline';
import { blockColors, colors, space, type } from '@theme';

export default function RoomScreen() {
  useDataVersion();
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = getRoom(id);
  if (!r)
    return (
      <Page>
        <Header title={t('chat.title')} />
        <ErrorView title="room.missing" sub="room.missingSub" />
      </Page>
    );
  return <Talk r={r} />;
}

function Talk({ r }: { r: Room }) {
  const insets = useSafeAreaInsets();
  const blocks = useBlocks();
  const [text, setText] = useState('');
  const [inputH, setInputH] = useState(42);
  const list = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useEffect(() => {
    readRoom(r.id);
  }, [r.id, r.n]);
  const send = () => {
    if (!text.trim()) return;
    sendMessage(r.id, { t: text.trim() });
    setText('');
    setInputH(42);
  };
  return (
    <Page>
      <Header
        title={r.name}
        onBack={goBack}
        right={
          <RoundBtn
            icon="more"
            label={t(r.kind === 'dm' ? 'group.dmInfo' : 'group.info')}
            onPress={() => router.push({ pathname: '/group/[id]', params: { id: r.id } })}
          />
        }
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          ref={list}
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
          contentContainerStyle={styles.list}>
          {r.msgs.map((m, i) => (
            <Bubble key={i} r={r} m={m} i={i} />
          ))}
        </ScrollView>
        <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <TextInput
            multiline
            value={text}
            onChangeText={setText}
            onContentSizeChange={(e) =>
              setInputH(Math.max(42, Math.min(120, Math.ceil(e.nativeEvent.contentSize.height))))
            }
            placeholder={t('room.ph')}
            placeholderTextColor={colors.muted}
            style={[styles.input, Platform.OS === 'web' ? { height: inputH } : null]}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('room.send')}
            accessibilityState={{ disabled: !text.trim() }}
            onPress={send}
            style={[styles.send, !text.trim() && { opacity: 0.45 }]}>
            <Icon name="send" size={17} color={blocks ? blockColors.ink : colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Page>
  );
}

function Bubble({ r, m, i }: { r: Room; m: Message; i: number }) {
  const blocks = useBlocks();
  const { width } = useScreen();
  if (m.sys) return <Text style={styles.sys}>{m.sys}</Text>;
  const a = getArticle(m.share ?? '');
  const p = getPost(m.post ?? '');
  const prev = r.msgs[i - 1];
  const first = !m.me && prev?.who !== m.who;
  const cardW = Math.round(width * 0.72);
  const menu = () =>
    openMenu(
      [
        ...(m.t ? [{ icon: 'copy' as const, label: t('menu.copy'), onPress: () => copy(m.t) }] : []),
        ...(m.me
          ? [
              {
                icon: 'trash' as const,
                label: t('menu.del'),
                danger: true,
                onPress: () =>
                  confirm({
                    title: t('menu.delMsgQ'),
                    sub: t('menu.delSub2'),
                    yes: t('menu.del'),
                    onYes: () => deleteMessage(r.id, i),
                  }),
              },
            ]
          : safetyRows(m.who ?? '')),
      ],
      m.t ? { who: t('menu.messageOf', { who: m.me ? t('group.you') : (m.who ?? '') }), text: m.t } : undefined
    );
  return (
    <View style={[styles.line, m.me ? styles.mine : null, first && { marginTop: 10 }]}>
      {!m.me && r.kind === 'group' ? (
        <View style={styles.face}>
          {first ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('comments.open', { who: m.who ?? '' })}
              hitSlop={8}
              onPress={() => openPerson(m.who ?? '')}>
              <Face who={m.who ?? ''} size={30} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <View style={[styles.col, m.me ? { alignItems: 'flex-end' } : null]}>
        {first && r.kind === 'group' ? <Text style={styles.who}>{m.who}</Text> : null}
        {m.fig ? <Text style={styles.fig}>{t('room.fig', { title: m.fig })}</Text> : null}
        {a ? <QuoteCard a={a} width={cardW} /> : null}
        {p ? (
          <Pressable
            accessibilityRole="link"
            onPress={() => openPost(p.id)}
            style={pressable([styles.post, { width: cardW }])}>
            <Text style={styles.who}>{nameOf(p.who)}</Text>
            <Text style={styles.postT} numberOfLines={3}>
              {p.t}
            </Text>
          </Pressable>
        ) : null}
        {m.t ? (
          <Pressable
            accessibilityHint={t('common.more')}
            delayLongPress={380}
            onLongPress={menu}
            style={[styles.bub, m.me ? styles.bubMe : null, m.me && blocks ? styles.bubMeB : null]}>
            <Text style={[styles.t, m.me ? { color: blockColors.ink } : null]} maxFontSizeMultiplier={type.comment.max}>
              {m.t}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 12, paddingVertical: 14, gap: 4 },
  sys: {
    color: colors.muted,
    fontSize: 11.5,
    lineHeight: 18,
    textAlign: 'center',
    marginVertical: 6,
    marginHorizontal: 24,
  },
  line: { flexDirection: 'row', gap: 8 },
  mine: { justifyContent: 'flex-end' },
  face: { width: 30 },
  col: { maxWidth: '78%', alignItems: 'flex-start', gap: 4 },
  who: { color: colors.muted, fontSize: 11.5, fontWeight: '600', marginLeft: 2 },
  fig: { color: colors.muted, fontSize: 11.5 },
  bub: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 18, backgroundColor: colors.surface2 },
  // オレンジの面には濃い字（白より読みやすい）
  bubMe: { backgroundColor: colors.accent },
  bubMeB: { backgroundColor: blockColors.cream },
  t: { color: colors.text, fontSize: 14.5, lineHeight: 21 },
  post: { padding: 12, gap: 3, borderRadius: 14, backgroundColor: colors.surface },
  postT: { color: colors.text, fontSize: 13, lineHeight: 20 },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: space.md,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.hairline,
  },
  input: {
    ...noOutline,
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface2,
    color: colors.text,
    paddingHorizontal: 16,
    paddingTop: 11,
    paddingBottom: 11,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
