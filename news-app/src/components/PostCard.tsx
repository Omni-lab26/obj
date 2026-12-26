import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useBlocks } from '@/hooks/useLook';
import {
  deletePost,
  getArticle,
  getComments,
  getLocal,
  isPostLiked,
  isSaved,
  ME,
  nameOf,
  roleOf,
  togglePostLike,
  useDataVersion,
} from '@/lib/data';
import type { Article, UserPost } from '@/lib/data/types';
import { ago, countComments, kfmt, readingMinutes } from '@/lib/format';
import { copy } from '@/lib/copy';
import { postUrl } from '@/constants/links';
import { t } from '@/i18n';
import { colors, fonts, radius, space, type } from '@theme';

import { Face } from './Face';
import { onSave } from './FeedCards';
import { confirm, openMenu, openPerson, openShare, requireLogin, safetyRows } from './flows';
import { Icon } from './Icon';
import { Poster } from './Poster';
import { VoteMark } from './shapes/Controls';
import { toast } from './Toast';
import { pressable } from './ui';

export const openArticle = (id: string, comments?: boolean) =>
  router.push({ pathname: '/article/[id]', params: comments ? { id, c: '1' } : { id } });
export const openPost = (id: string) => router.push({ pathname: '/post/[id]', params: { id } });

const LONG = 5; // これより長い投稿は、一覧ではたたむ

const openPostMenu = (p: UserPost, onGone?: () => void) => {
  const mine = p.who === ME && !!getLocal().me;
  openMenu(
    [
      { icon: 'link', label: t('menu.link'), onPress: () => copy(postUrl(p.id)) },
      ...(mine
        ? [
            {
              icon: 'trash' as const,
              label: t('menu.del'),
              danger: true,
              onPress: () =>
                confirm({
                  title: t('menu.delPostQ'),
                  sub: t('menu.delSub2'),
                  yes: t('menu.del'),
                  onYes: () => {
                    onGone?.();
                    deletePost(p.id);
                    toast(t('post.deleted'));
                  },
                }),
            },
          ]
        : safetyRows(p.who)),
    ],
    { who: nameOf(p.who), text: p.t }
  );
};

/** みんなの投稿。full は投稿の画面（全文を出し、押しても移らない） */
export function PostCard({ p, full, onGone }: { p: UserPost; full?: boolean; onGone?: () => void }) {
  useDataVersion();
  const blocks = useBlocks();
  const liked = isPostLiked(p.id);
  const ups = kfmt(p.up + (liked ? 1 : 0));
  const saved = isSaved(p.id);
  const q = getArticle(p.quote ?? '');
  const long = !full && (p.t.length > 140 || p.t.split('\n').length > LONG);
  return (
    <View style={[styles.post, full && { borderBottomWidth: 0 }]}>
      <View style={styles.by}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('comments.open', { who: nameOf(p.who) })}
          onPress={() => openPerson(p.who)}
          style={pressable(styles.byIn)}>
          <Face who={p.who} size={36} />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.who}>{nameOf(p.who)}</Text>
            <Text style={styles.meta} numberOfLines={1}>
              {roleOf(p.who) ? `${roleOf(p.who)} · ` : ''}
              {ago(p.min)}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.more')}
          onPress={() => openPostMenu(p, onGone)}
          style={styles.more}>
          <Icon name="more" size={18} color={colors.muted} />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole={full ? 'text' : 'link'}
        disabled={full}
        onPress={() => openPost(p.id)}
        style={pressable(null)}>
        <Text
          style={[styles.t, full && styles.tFull]}
          numberOfLines={long ? LONG : undefined}
          maxFontSizeMultiplier={type.body.max}>
          {p.t}
        </Text>
        {long ? <Text style={styles.moreT}>{t('post.more')}</Text> : null}
      </Pressable>
      {p.link ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => Linking.openURL(p.link?.url ?? `https://${p.link?.dom}/`).catch(() => {})}
          style={pressable(styles.link)}>
          <Icon name="link" size={15} color={colors.muted} />
          <View style={{ flex: 1 }}>
            <Text style={styles.linkT} numberOfLines={1}>
              {p.link.title}
            </Text>
            <Text style={styles.linkD}>{p.link.dom}</Text>
          </View>
        </Pressable>
      ) : null}
      {q ? <QuoteCard a={q} /> : null}
      <Text style={styles.tag}>{p.tag}</Text>
      <View style={styles.acts}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('comments.like', { n: ups })}
          accessibilityState={{ selected: liked }}
          onPress={() =>
            requireLogin('vote', () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              togglePostLike(p.id);
            })
          }
          style={styles.act}>
          {blocks ? (
            <VoteMark on={liked} n={ups} />
          ) : (
            <>
              <Icon name={liked ? 'upFilled' : 'up'} size={15} color={liked ? colors.accent : colors.faint} />
              <Text style={[styles.actT, liked && { color: colors.accent }]}>{ups}</Text>
            </>
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('home.voices', { n: countComments(getComments(p.id)) })}
          disabled={full}
          onPress={() => openPost(p.id)}
          style={styles.act}>
          <Icon name="talk" size={15} color={colors.faint} />
          <Text style={styles.actT}>{countComments(getComments(p.id))}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('post.save')}
          accessibilityState={{ selected: saved }}
          onPress={() => onSave(p.id)}
          style={styles.act}>
          <Icon name={saved ? 'saved' : 'save'} size={15} color={saved ? colors.accent : colors.faint} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => openShare({ post: p.id })}
          style={pressable([styles.act, { marginLeft: 'auto' }])}>
          <Icon name="share" size={15} color={colors.faint} />
          <Text style={styles.sendT}>{t('post.send')}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** 引用・共有された配信の小さなカード */
export function QuoteCard({ a, width }: { a: Article; width?: number }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${t('post.quote')}、${a.title}`}
      onPress={() => openArticle(a.id)}
      style={pressable([styles.quote, width ? { width } : null])}>
      <Poster a={a} img={`sq${a.img}`} mini style={styles.quoteI} />
      <View style={{ flex: 1 }}>
        <Text style={styles.linkD} numberOfLines={1}>
          {t('post.quote')} · {a.tm}
        </Text>
        <Text style={styles.linkT} numberOfLines={2}>
          {a.title}
        </Text>
      </View>
    </Pressable>
  );
}

/** 記事の1行：日付と題名、右に小さな絵。ジャンル・これまでの配信・検索・プロフィールで使う */
export function ArticleRow({
  a,
  video,
  comments,
}: {
  a: Article;
  video?: [title: string, len: string];
  comments?: boolean;
}) {
  return (
    <Pressable accessibilityRole="link" onPress={() => openArticle(a.id, comments)} style={pressable(styles.ar)}>
      <View style={{ flex: 1 }}>
        <Text style={styles.arD}>
          {a.when.split(' · ')[0]} · {a.tag}
        </Text>
        <Text style={styles.arT} numberOfLines={3} maxFontSizeMultiplier={type.headline.max}>
          {video ? video[0] : a.type === 'note' ? (a.text ?? a.title) : a.title}
        </Text>
        <View style={styles.arM}>
          <View style={styles.arK}>
            {video ? <Icon name="play" size={9} color={colors.text} /> : null}
            <Text style={styles.arKT}>{video ? video[1] : t('genre.min', { n: readingMinutes(a) })}</Text>
          </View>
          <Icon name="talk" size={13} color={colors.faint} />
          <Text style={styles.arC}>{kfmt(a.c)}</Text>
          {isSaved(a.id) ? <Icon name="saved" size={13} color={colors.accent} /> : null}
        </View>
      </View>
      <View style={styles.arI}>
        <Poster a={a} img={`sq${a.img}`} mini />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  post: {
    paddingHorizontal: space.page,
    paddingTop: 14,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  by: { flexDirection: 'row', alignItems: 'center' },
  byIn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  more: { width: 44, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  who: { color: colors.text, fontSize: 13.5, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11.5, marginTop: 1 },
  t: { color: colors.text, fontSize: 14.5, lineHeight: 24, marginTop: 8 },
  tFull: { fontSize: 15.5, lineHeight: 27 },
  moreT: { color: colors.link, fontSize: 13, fontWeight: '600', paddingTop: 4, paddingBottom: 4 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    marginTop: 12,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  linkT: { color: colors.text, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  linkD: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  quote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginTop: 12,
    padding: 8,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  quoteI: { width: 56, borderRadius: radius.thumbSm, overflow: 'hidden' },
  tag: { color: colors.tag, fontSize: 12, fontWeight: '600', marginTop: 10 },
  acts: { flexDirection: 'row', alignItems: 'center', marginLeft: -8, marginRight: -8 },
  act: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 44, paddingHorizontal: 8 },
  actT: { color: colors.faint, fontFamily: fonts.mono, fontSize: 12.5 },
  sendT: { color: colors.textSoft, fontSize: 11.5, fontWeight: '600' },
  ar: {
    flexDirection: 'row',
    gap: 14,
    paddingHorizontal: space.page,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  arD: { color: colors.muted, fontSize: 11.5 },
  arT: { color: colors.text, fontSize: 14.5, lineHeight: 21, fontWeight: '700', marginTop: 3 },
  arM: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 9 },
  arK: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginRight: 4,
    borderRadius: 999,
    backgroundColor: colors.surface2,
  },
  arKT: { color: colors.text, fontSize: 11, fontWeight: '600' },
  arC: { color: colors.faint, fontFamily: fonts.mono, fontSize: 11.5 },
  arI: { width: 76, height: 76, borderRadius: radius.thumbSm, overflow: 'hidden' },
});
