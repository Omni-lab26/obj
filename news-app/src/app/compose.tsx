import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { confirm } from '@/components/flows';
import { Page } from '@/components/Page';
import { toast } from '@/components/Toast';
import { Btn, Chip, Field, goBack, Group, Header, Label, Note, Row } from '@/components/ui';
import { addPost, getFeed, getGenres, ME, nameOf, useLocal } from '@/lib/data';
import { t } from '@/i18n';
import { colors, fonts, space } from '@theme';

const MAX = 1000;
const isLink = (s: string) => /^https?:\/\/[^\s/]+\.[^\s]+$/.test(s);

export default function Compose() {
  const { apply, me } = useLocal();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [link, setLink] = useState('');
  const [quote, setQuote] = useState('');
  const [tag, setTag] = useState(getGenres()[0]?.name ?? '');
  if (!me || apply !== 'ok') return <Redirect href="/people" />;
  const url = link.trim();
  const bad = !!url && !isLink(url);
  const leave = () =>
    text.trim() || url
      ? confirm({
          title: t('compose.quit'),
          sub: t('menu.delSub2'),
          yes: t('compose.quitYes'),
          no: t('compose.quitNo'),
          onYes: goBack,
        })
      : goBack();
  const post = () => {
    const p = addPost({ t: text.trim(), tag: `#${tag}`, url: url || undefined, quote: quote || undefined });
    router.replace({ pathname: '/post/[id]', params: { id: p.id } });
    toast(t('compose.done'));
  };
  return (
    <Page>
      <Header title={t('compose.title')} close onBack={leave} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: 24 }}>
        <View style={styles.by}>
          <Face who={ME} size={36} />
          <View>
            <Text style={styles.who}>{nameOf(ME)}</Text>
            <Note>{t('compose.to')}</Note>
          </View>
        </View>
        <Field
          autoFocus
          multiline
          value={text}
          onChangeText={setText}
          maxLength={MAX}
          placeholder={t('compose.ph')}
          style={styles.text}
        />
        <Text style={styles.count}>
          {text.length} / {MAX}
        </Text>
        <Label>{t('compose.tag')}</Label>
        <View style={styles.wrap}>
          {getGenres().map((g) => (
            <Chip key={g.name} label={g.name} on={tag === g.name} onPress={() => setTag(g.name)} />
          ))}
        </View>
        <Field
          label={t('compose.link')}
          value={link}
          onChangeText={setLink}
          placeholder="https://"
          keyboardType="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {bad ? <Note style={{ color: colors.alertSoft, marginTop: 6 }}>{t('compose.linkBad')}</Note> : null}
        <Group title={t('compose.quote')}>
          {getFeed()
            .filter((a) => a.type !== 'note')
            .slice(0, 5)
            .map((a) => (
              <Row
                key={a.id}
                label={a.title}
                sub={a.when.split(' · ')[0]}
                selected={quote === a.id}
                onPress={() => setQuote(quote === a.id ? '' : a.id)}
              />
            ))}
        </Group>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Note>{t('compose.rule')}</Note>
        <Btn icon="send" label={t('compose.post')} disabled={!text.trim() || bad} onPress={post} />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  by: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  who: { color: colors.text, fontSize: 14, fontWeight: '700' },
  text: { minHeight: 150, fontSize: 16, lineHeight: 26 },
  count: { color: colors.muted, fontFamily: fonts.mono, fontSize: 11, textAlign: 'right', marginTop: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  foot: { paddingHorizontal: space.page, paddingTop: 10, gap: 10, borderTopWidth: 1, borderTopColor: colors.hairline },
});
