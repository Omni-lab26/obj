import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Face } from '@/components/Face';
import { openPerson } from '@/components/flows';
import { GenreTile } from '@/components/GenreTile';
import { Icon } from '@/components/Icon';
import { Page } from '@/components/Page';
import { ArticleRow, openArticle } from '@/components/PostCard';
import { Chips, goBack, MiniBtn, pressable, RoundBtn, Sec } from '@/components/ui';
import { WrittenRow } from '@/components/WrittenRow';
import {
  addRecent,
  bioOf,
  getArticle,
  getFeed,
  getGenres,
  getPeople,
  getRooms,
  getVideos,
  getWritten,
  roleOf,
  roomIcon,
  setLocal,
  useLocal,
  mostTalked,
  getVoices,
} from '@/lib/data';
import { searchArticles } from '@/lib/format';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { noOutline } from '@/lib/noOutline';
import { colors, space } from '@theme';

type Kind = 'everything' | 'kArticle' | 'kVideo' | 'kPerson' | 'kGroup' | 'kComment';
const FEW = 3; // 「すべて」では、種類ごとにここまで見せる

export default function Search() {
  const { recents, blocked } = useLocal();
  const insets = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind>('everything');
  const s = q.trim();
  const has = (...x: string[]) => x.some((v) => v.toLowerCase().includes(s.toLowerCase()));
  const keep = () => s && addRecent(s);
  const feed = getFeed();
  const trends = mostTalked(feed).slice(0, 5);

  const all: { k: Exclude<Kind, 'everything'>; rows: React.ReactNode[] }[] = !s
    ? []
    : [
        { k: 'kArticle', rows: searchArticles(feed, s).map((a) => <ArticleRow key={a.id} a={a} />) },
        {
          k: 'kVideo',
          rows: getVideos().flatMap(([id, title, len]) => {
            const a = getArticle(id);
            return a && has(title, a.tag) ? [<ArticleRow key={id} a={a} video={[title, len]} />] : [];
          }),
        },
        {
          k: 'kPerson',
          rows: getPeople()
            .filter((p) => has(p, roleOf(p), bioOf(p)))
            .map((p) => <Who key={p} name={p} sub={roleOf(p)} onPress={() => openPerson(p)} />),
        },
        {
          k: 'kGroup',
          rows: getRooms()
            .filter((r) => r.kind === 'group' && has(r.name))
            .map((r) => (
              <Who
                key={r.id}
                name={r.name}
                sub={`${t('group.count', { n: r.members ?? 1 })} · ${t('search.joined')}`}
                room={roomIcon(r)}
                onPress={() => router.push({ pathname: '/room/[id]', params: { id: r.id } })}
              />
            )),
        },
        {
          k: 'kComment',
          rows: getWritten()
            .filter((x) => has(x.c.t) && !blocked.includes(x.c.who))
            .map((x) => <WrittenRow key={x.c.id} x={x} who />),
        },
      ];
  const hits = all.filter((x) => x.rows.length);
  const shown = kind === 'everything' ? hits : hits.filter((x) => x.k === kind);

  return (
    <Page>
      <View style={[styles.bar, { paddingTop: insets.top + 10 }]}>
        <View style={styles.field}>
          <Icon name="search" size={18} color={colors.muted} />
          <TextInput
            autoFocus
            value={q}
            onChangeText={(x) => (setQ(x), setKind('everything'))}
            placeholder={t('search.placeholder')}
            accessibilityLabel={t('search.placeholder')}
            placeholderTextColor={colors.muted}
            style={styles.input}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={keep}
          />
          {q ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('search.clear')}
              hitSlop={12}
              onPress={() => setQ('')}>
              <Icon name="close" size={13} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
        <RoundBtn icon="close" label={t('common.close')} onPress={goBack} />
      </View>
      {hits.length > 1 ? (
        <Chips
          items={[{ k: 'everything' as Kind }, ...hits].map((x) => ({ key: x.k, label: t(`search.${x.k}`) }))}
          value={kind}
          onChange={setKind}
        />
      ) : null}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {!s ? (
          <>
            {recents.length ? (
              <>
                <Sec title={t('search.recent')} action={t('search.clear')} onAction={() => setLocal({ recents: [] })} />
                {recents.map((r) => (
                  <View key={r} style={styles.recent}>
                    <Pressable accessibilityRole="button" onPress={() => setQ(r)} style={pressable(styles.recentIn)}>
                      <Icon name="search" size={15} color={colors.muted} />
                      <Text style={styles.recentT} numberOfLines={1}>
                        {r}
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t('search.remove', { q: r })}
                      onPress={() => setLocal({ recents: recents.filter((x) => x !== r) })}
                      style={styles.recentX}>
                      <Icon name="close" size={12} color={colors.muted} />
                    </Pressable>
                  </View>
                ))}
              </>
            ) : null}
            <Sec title={t('search.trends')} />
            {trends.map((a, i) => (
              <Pressable
                key={a.id}
                accessibilityRole="link"
                onPress={() => openArticle(a.id)}
                style={pressable(styles.trend)}>
                <Text style={styles.no}>{i + 1}</Text>
                <View style={{ flex: 1 }}>
                  <PhraseText style={styles.title} numberOfLines={2} text={a.title} />
                  <Text style={styles.sub}>
                    {a.tag} · {t('search.voices', { n: getVoices(a.id).n })}
                  </Text>
                </View>
              </Pressable>
            ))}
            <Sec title={t('search.genres')} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genres}>
              {getGenres().map((g) => (
                <GenreTile key={g.name} name={g.name} width={92} />
              ))}
            </ScrollView>
            <Sec title={t('search.talkTo')} />
            {getPeople()
              .slice(0, 4)
              .map((p) => (
                <Who key={p} name={p} sub={roleOf(p)} onPress={() => openPerson(p)} />
              ))}
          </>
        ) : shown.length ? (
          shown.map((x) => {
            const more = kind === 'everything' && x.rows.length > FEW;
            return (
              <View key={x.k} onTouchStart={keep}>
                <Sec
                  title={t(`search.${x.k}`)}
                  action={more ? t('search.seeAll', { n: x.rows.length }) : undefined}
                  onAction={() => setKind(x.k)}
                />
                {more ? x.rows.slice(0, FEW) : x.rows}
              </View>
            );
          })
        ) : (
          // 見つからないときは、言い換えの例を出す（押すとその言葉で探す）
          <View style={styles.none}>
            <Text style={styles.noneT}>{t('search.none', { q: s })}</Text>
            <Text style={styles.noneS}>{t('search.noneHint')}</Text>
            <View style={styles.tries}>
              {[...new Set(trends.map((a) => a.tag.replace(/^#/, '')))].slice(0, 3).map((x) => (
                <MiniBtn key={x} label={x} onPress={() => setQ(x)} />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </Page>
  );
}

function Who({
  name,
  sub,
  room,
  onPress,
}: {
  name: string;
  sub: string;
  room?: { icon?: number; img?: string };
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={pressable(styles.who)}>
      <Face who={name} size={42} square={!!room} {...room} />
      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1}>
          {name}
        </Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      <Icon name="next" size={14} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: space.page,
    paddingRight: 12,
    paddingBottom: 8,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 14,
    backgroundColor: colors.surface2,
  },
  input: { ...noOutline, flex: 1, minWidth: 0, color: colors.text, fontSize: 15 },
  recent: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.page, paddingRight: 8 },
  recentIn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 44 },
  recentT: { flex: 1, color: colors.text, fontSize: 14 },
  recentX: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  trend: { flexDirection: 'row', gap: 14, paddingHorizontal: space.page, paddingVertical: 11 },
  no: { width: 18, color: colors.muted, fontSize: 17, lineHeight: 22, fontWeight: '800' },
  title: { color: colors.text, fontSize: 14, lineHeight: 21, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  genres: { gap: 10, paddingHorizontal: space.page },
  who: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingHorizontal: space.page },
  none: { alignItems: 'center', paddingHorizontal: space.page, paddingTop: 40, gap: 8 },
  noneT: { color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  noneS: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'center' },
  tries: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, marginTop: 6 },
});
