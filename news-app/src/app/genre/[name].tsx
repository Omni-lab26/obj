import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { hideGenre, openAskNotify, requireLogin } from '@/components/flows';
import { GenreTile } from '@/components/GenreTile';
import { Glass } from '@/components/Glass';
import { Icon } from '@/components/Icon';
import { Page } from '@/components/Page';
import { Poster } from '@/components/Poster';
import { ArticleRow } from '@/components/PostCard';
import { toast } from '@/components/Toast';
import { Chips, Empty, goBack, Header, MiniBtn, RoundBtn, Sec } from '@/components/ui';
import {
  getGenre,
  getGenreFeed,
  getGenreLead,
  getGenres,
  getVideos,
  toggleBell,
  toggleFollow,
  useLocal,
  getVoices,
} from '@/lib/data';
import { refImage } from '@/lib/data/images';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { colors, space, type } from '@theme';

type Show = 'all' | 'onlyArticles' | 'onlyVideos';

export default function GenreScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { follows, bells, hidden, notifyOn } = useLocal();
  const insets = useSafeAreaInsets();
  const [view, setView] = useState<Show>('all');
  const [by, setBy] = useState<'new' | 'hot'>('new');
  const g = getGenre(name);
  const cover = g && getGenreLead(g);
  if (!g || !cover)
    return (
      <Page>
        <Header title={name} />
        <ErrorView title="common.notFound" sub="common.notFoundSub" />
      </Page>
    );
  const arts = getGenreFeed(g);
  const vids = getVideos().filter(([id]) => arts.some((a) => a.id === id));
  const items = [
    ...(view === 'onlyVideos' ? [] : arts.map((a) => ({ a, v: undefined }))),
    ...(view === 'onlyArticles'
      ? []
      : vids.map(([id, title, len]) => ({
          a: arts.find((x) => x.id === id) ?? arts[0],
          v: [title, len] as [string, string],
        }))),
  ].sort((x, y) => (by === 'hot' ? getVoices(y.a.id).n - getVoices(x.a.id).n : arts.indexOf(x.a) - arts.indexOf(y.a)));
  const photo = !!refImage(`sq${g.img}`);
  const followed = follows.includes(name);
  const bell = bells.includes(name);
  const off = hidden.includes(name);
  const ring = () => toast(t(toggleBell(name) ? 'genre.bellOn' : 'genre.bellOff', { g: name }));
  return (
    <Page bg={colors.paper}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Poster
            a={{ ...cover, tag: `#${g.name}`, tm: '' }}
            img={`sq${g.img}`}
            aspect={1.12}
            noLab
            noCode
            padTop={insets.top + 56}
          />
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.5)', colors.paper]}
            locations={[0, 0.6, 1]}
            style={styles.fade}
          />
        </View>
        <View style={[styles.head, !photo && { marginTop: 0 }]}>
          <Text
            style={photo ? styles.name : styles.nameOff}
            accessibilityRole="header"
            maxFontSizeMultiplier={type.display.max}>
            {g.name}
          </Text>
          <Text style={styles.count}>
            {t('genre.articles', { n: arts.length })}
            {vids.length ? ` · ${t('genre.videos', { n: vids.length })}` : ''}
          </Text>
          <PhraseText style={styles.about} text={g.about ?? ''} tail />
          <View style={styles.acts}>
            <MiniBtn
              label={t(followed ? 'genre.following' : 'genre.follow')}
              on={!followed}
              onPress={() => toast(t(toggleFollow(name) ? 'genre.followed' : 'genre.unfollowed', { g: name }))}
            />
            <RoundBtn
              icon="bell"
              label={t('genre.bell')}
              on={bell}
              onPress={() => requireLogin('plain', () => (notifyOn || bell ? ring() : openAskNotify(ring)))}
            />
            <RoundBtn
              icon="hide"
              label={t(off ? 'genre.unhide' : 'genre.hide')}
              on={off}
              onPress={() => hideGenre(name)}
            />
          </View>
        </View>
        {vids.length ? (
          <Chips
            items={(['all', 'onlyArticles', 'onlyVideos'] as const).map((k) => ({ key: k, label: t(`genre.${k}`) }))}
            value={view}
            onChange={setView}
          />
        ) : null}
        <Chips
          items={(['new', 'hot'] as const).map((k) => ({ key: k, label: t(`genre.${k}`) }))}
          value={by}
          onChange={setBy}
        />
        {items.length ? (
          items.map(({ a, v }) => <ArticleRow key={`${a.id}${v ? 'v' : ''}`} a={a} video={v} />)
        ) : (
          <Empty title={t('genre.empty')} />
        )}
        <Sec title={t('genre.others')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.others}>
          {getGenres()
            .filter((x) => x.name !== name)
            .map((x) => (
              <GenreTile key={x.name} name={x.name} replace />
            ))}
        </ScrollView>
      </ScrollView>
      <View pointerEvents="box-none" style={[styles.back, { top: insets.top + 10 }]}>
        <Glass style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} interactive />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={goBack}
          style={styles.backIn}>
          <Icon name="back" size={18} />
        </Pressable>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '34%' },
  head: { paddingHorizontal: space.page, marginTop: -44, paddingBottom: 8 },
  name: { color: colors.text, fontSize: 30, lineHeight: 38, fontWeight: '800' },
  // 表紙に大きく名前が出ているときは、同じ字をくり返さない（読み上げには残す）
  nameOff: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  count: { color: colors.muted, fontSize: 12.5, marginTop: 4 },
  about: { color: colors.textSoft, fontSize: 14, lineHeight: 22, marginTop: 10 },
  acts: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  others: { gap: 10, paddingHorizontal: space.page },
  back: { position: 'absolute', left: 14, width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  backIn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
