import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useBlocks } from '@/hooks/useLook';
import { getTopVoice, getVoices, isSaved, toggleSave, useDataVersion, videoLen } from '@/lib/data';
import type { Article } from '@/lib/data/types';
import { kfmt, kindOf, labOf, readingMinutes } from '@/lib/format';
import { openGrowing } from '@/lib/grow';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { colors, feedback, fonts, radius, space, type } from '@theme';

import { Face } from './Face';
import { Icon } from './Icon';
import { Mark } from './Mark';
import { Poster } from './Poster';
import { SlabButton } from './shapes/Controls';
import { toast } from './Toast';

const KIND_STYLE = {
  slot: { bg: 'rgba(255,255,255,0.1)', fg: '#E6E6E8', line: undefined },
  breaking: { bg: colors.alert, fg: colors.white, line: colors.alert },
  note: { bg: 'rgba(46,196,182,0.18)', fg: colors.noteSoft, line: colors.note },
  deep: { bg: 'rgba(155,123,255,0.2)', fg: colors.deepSoft, line: colors.deep },
} as const;

type ViewRef = React.ComponentRef<typeof View>;
type CardProps = { a: Article; small?: boolean };

const STRIPE = 3;
const SMALL = 104; // 一覧の小さな絵の一辺
const pressed = ({ pressed: p }: { pressed: boolean }) => (p ? { opacity: feedback.pressedOpacity } : null);

/** 速報・ひとこと・深掘りの左の色の線。幅を取らないように重ねて描く（中身の左端をほかのカードとそろえる） */
function Stripe({ color }: { color?: string }) {
  if (!color) return null;
  return <View pointerEvents="none" style={[styles.stripe, { backgroundColor: color }]} />;
}

/** 保存は手ごたえ（成功の振動）と知らせで伝える（design.md） */
export const onSave = (id: string) => {
  const on = toggleSave(id);
  if (on) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  toast(on ? t('article.saved') : t('article.unsaved'));
};

const open = (id: string, comments?: boolean) =>
  router.push({ pathname: '/article/[id]', params: comments ? { id, c: '1' } : { id } });

function By({ a }: { a: Article }) {
  const k = kindOf(a);
  return (
    <View style={styles.by}>
      <View style={styles.av}>
        <Mark height={11} />
      </View>
      <Text style={styles.nm}>Orchard</Text>
      <Text style={styles.hd}>· {a.tm}</Text>
      <View style={[styles.chip, { backgroundColor: KIND_STYLE[k].bg }]}>
        <Text style={[styles.chipT, { color: KIND_STYLE[k].fg }]}>{t(`kind.${k}`)}</Text>
      </View>
    </View>
  );
}

/** 議論の中身を1行だけ見せる：いちばん▲の多い声。押すと議論を開く */
function TopVoice({ a }: { a: Article }) {
  useDataVersion();
  const blocks = useBlocks();
  const c = getTopVoice(a.id);
  if (!c) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('home.topVoice', { who: c.who, text: c.t })}
      onPress={() => open(a.id, true)}
      style={(st) => [styles.voice, blocks && styles.voiceB, pressed(st)]}>
      {blocks ? <Face who={c.who} size={24} /> : null}
      <Text style={[styles.voiceT, blocks && { flex: 1 }]} numberOfLines={1} maxFontSizeMultiplier={type.comment.max}>
        <Text style={styles.voiceW}>{c.who}</Text>
        {'  '}
        {c.t}
      </Text>
    </Pressable>
  );
}

/** 2本目からの絵：右に小さく置き、題名を主役にする */
function SmallThumb({ a, img, label, at }: { a: Article; img: string; label?: string; at: RefObject<ViewRef | null> }) {
  return (
    <Pressable
      ref={at}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onPress={() => openGrowing(a.id, at)}
      style={(st) => [styles.small, pressed(st)]}>
      <Poster a={a} img={img} mini />
      {label ? (
        <View style={styles.smallYt}>
          <Icon name="play" size={8} color={colors.white} />
          <Text style={styles.smallYtT}>{label}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function Acts({ a, go, onGo }: { a: Article; go: string; onGo: () => void }) {
  useDataVersion();
  const blocks = useBlocks();
  const saved = isSaved(a.id);
  const v = getVoices(a.id);
  return (
    <View style={styles.acts}>
      <View style={styles.act} accessible accessibilityLabel={t('home.reactions', { n: v.up })}>
        <Icon name="up" size={15} color={colors.faint} strokeWidth={1.9} />
        <Text style={styles.actT}>{kfmt(v.up)}</Text>
      </View>
      <View style={styles.act} accessible accessibilityLabel={t('home.voices', { n: v.n })}>
        <Icon name="talk" size={15} color={colors.faint} strokeWidth={1.9} />
        <Text style={styles.actT}>{kfmt(v.n)}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('article.save')}
        accessibilityState={{ selected: saved }}
        hitSlop={8}
        onPress={() => onSave(a.id)}
        style={(st) => [styles.act, pressed(st)]}>
        <Icon
          name={saved ? 'saved' : 'save'}
          size={15}
          color={saved ? colors.accent : colors.faint}
          strokeWidth={1.9}
        />
      </Pressable>
      {blocks ? (
        <SlabButton label={go} icon="next" size={34} tone="dark" onPress={onGo} style={{ marginLeft: 'auto' }} />
      ) : (
        <Pressable accessibilityRole="button" onPress={onGo} style={(st) => [styles.go, pressed(st)]}>
          <Text style={styles.goT}>{go}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function SlotCard({ a, small }: CardProps) {
  const at = useRef<ViewRef>(null); // 押した絵の場所から記事が広がる
  const k = kindOf(a);
  const len = videoLen(a);
  const words = (
    <>
      <View style={[styles.lab, small && styles.labSmall]}>
        <Text style={styles.labT}>{labOf(a)}</Text>
        <Text style={styles.tag}>{a.tag}</Text>
      </View>
      <Pressable accessibilityRole="link" onPress={() => openGrowing(a.id, at)} style={pressed}>
        <PhraseText style={styles.title} maxFontSizeMultiplier={type.headline.max} text={a.title} />
      </Pressable>
    </>
  );
  if (small)
    return (
      <View style={styles.item}>
        <Stripe color={KIND_STYLE[k].line} />
        <By a={a} />
        <View style={styles.row}>
          <View style={styles.words}>{words}</View>
          <SmallThumb a={a} img={`sq${a.img}`} label={len} at={at} />
        </View>
        <TopVoice a={a} />
        <Acts a={a} go={t('home.peek')} onGo={() => open(a.id, true)} />
      </View>
    );
  return (
    <View style={styles.item}>
      <Stripe color={KIND_STYLE[k].line} />
      <By a={a} />
      {/* 読み上げでは題名だけを記事へのリンクにする（同じ題名を2回読ませない） */}
      <Pressable
        ref={at}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onPress={() => openGrowing(a.id, at)}
        style={(st) => [styles.thumb, pressed(st)]}>
        <Poster a={a} img={`sq${a.img}`} noLab={k === 'breaking'} noCode={!!len} />
        {len ? (
          <View style={styles.yt}>
            <Icon name="play" size={11} color={colors.white} />
            <Text style={styles.ytT}>
              {t('home.youtube')} · {len}
            </Text>
          </View>
        ) : null}
        {k === 'breaking' ? (
          <View style={styles.brk}>
            <Text style={styles.brkT}>{t('kind.breaking')}</Text>
          </View>
        ) : null}
      </Pressable>
      {words}
      <TopVoice a={a} />
      <Acts a={a} go={t('home.peek')} onGo={() => open(a.id, true)} />
    </View>
  );
}

export function NoteCard({ a }: { a: Article }) {
  return (
    <View style={styles.item}>
      <Stripe color={colors.note} />
      <By a={a} />
      <Pressable accessibilityRole="button" onPress={() => open(a.id, true)} style={(st) => [styles.note, pressed(st)]}>
        <Text style={styles.q}>“</Text>
        <PhraseText style={styles.noteT} maxFontSizeMultiplier={type.body.max} text={a.text ?? ''} tail />
      </Pressable>
      <Text style={[styles.tag, { marginTop: 10 }]}>{a.tag}</Text>
      <TopVoice a={a} />
      <Acts a={a} go={t('home.talk')} onGo={() => open(a.id, true)} />
    </View>
  );
}

export function DeepCard({ a, small }: CardProps) {
  const at = useRef<ViewRef>(null);
  const min = t('article.readMin', { n: readingMinutes(a) });
  if (small)
    return (
      <View style={styles.item}>
        <Stripe color={colors.deep} />
        <By a={a} />
        <View style={styles.row}>
          <View style={styles.words}>
            <Text style={styles.deepMin}>{min}</Text>
            <Pressable accessibilityRole="link" onPress={() => openGrowing(a.id, at)} style={pressed}>
              <PhraseText style={styles.title} maxFontSizeMultiplier={type.headline.max} text={a.title} />
            </Pressable>
          </View>
          <SmallThumb a={a} img={`th${a.img}`} at={at} />
        </View>
        <TopVoice a={a} />
        <Acts a={a} go={t('home.read')} onGo={() => openGrowing(a.id, at)} />
      </View>
    );
  return (
    <View style={styles.item}>
      <Stripe color={colors.deep} />
      <By a={a} />
      <Pressable
        ref={at}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        onPress={() => openGrowing(a.id, at)}
        style={(st) => [styles.thumb, pressed(st)]}>
        <Poster a={a} img={`th${a.img}`} aspect={16 / 9} compact noCode />
        <View style={styles.band}>
          <Text style={styles.bandT}>
            {t('kind.deep')} · {min}
          </Text>
        </View>
      </Pressable>
      <Pressable accessibilityRole="link" onPress={() => openGrowing(a.id, at)} style={pressed}>
        <PhraseText style={styles.title} text={a.title} />
        {a.lead ? <PhraseText style={styles.lead} text={a.lead} tail /> : null}
      </Pressable>
      <TopVoice a={a} />
      <Acts a={a} go={t('home.read')} onGo={() => openGrowing(a.id, at)} />
    </View>
  );
}

/** small：絵を小さくして、1画面に入る本数を増やす（一覧の2本目から） */
export function FeedCard({ a, small }: CardProps) {
  const k = kindOf(a);
  return k === 'note' ? (
    <NoteCard a={a} />
  ) : k === 'deep' ? (
    <DeepCard a={a} small={small} />
  ) : (
    <SlotCard a={a} small={small} />
  );
}

const styles = StyleSheet.create({
  item: {
    paddingHorizontal: space.page,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  stripe: { position: 'absolute', left: 0, top: 0, bottom: 0, width: STRIPE },
  by: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  av: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#2C2D31',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nm: { color: colors.text, fontSize: 13, fontWeight: '700' },
  hd: { color: colors.muted, fontFamily: fonts.mono, fontSize: 11.5 },
  chip: { marginLeft: 'auto', paddingHorizontal: 7, paddingVertical: 4, borderRadius: 999 },
  chipT: { fontSize: 9.5, fontWeight: '700', letterSpacing: 0.8 },
  thumb: { marginTop: 12, borderRadius: radius.thumb, overflow: 'hidden' },
  yt: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(12,12,14,0.66)',
  },
  ytT: { color: colors.white, fontSize: 11, fontWeight: '600' },
  brk: {
    position: 'absolute',
    left: 12,
    top: 12,
    backgroundColor: colors.alert,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },
  brkT: { color: colors.white, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  band: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(70,50,140,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(196,176,255,0.45)',
  },
  bandT: { color: colors.white, fontSize: 11, fontWeight: '700' },
  lab: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  labT: { color: colors.faint, fontSize: 11, fontWeight: '700' },
  tag: { color: colors.tag, fontSize: 11, fontWeight: '600' },
  title: {
    color: colors.text,
    fontSize: type.headline.fontSize,
    lineHeight: type.headline.lineHeight,
    fontWeight: '700',
    marginTop: 6,
  },
  row: { flexDirection: 'row', gap: 14, marginTop: 10 },
  words: { flex: 1 },
  labSmall: { marginTop: 0, flexWrap: 'wrap', rowGap: 2 },
  deepMin: { color: colors.deepSoft, fontSize: 11, fontWeight: '600' },
  small: { width: SMALL, height: SMALL, borderRadius: radius.thumbSm, overflow: 'hidden' },
  smallYt: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(12,12,14,0.72)',
  },
  smallYtT: { color: colors.white, fontFamily: fonts.mono, fontSize: 9.5 },
  // 押せる高さを 44 にする
  voice: {
    minHeight: 44,
    marginTop: 12,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  voiceB: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 10, borderRadius: 22 },
  voiceT: { color: colors.textSoft, fontSize: 12.5, lineHeight: 19 },
  voiceW: { color: colors.text, fontWeight: '700' },
  lead: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 4 },
  note: {
    marginTop: 12,
    padding: 16,
    paddingTop: 10,
    borderRadius: radius.card,
    backgroundColor: 'rgba(46,196,182,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(46,196,182,0.28)',
  },
  q: { color: colors.note, fontSize: 34, lineHeight: 34, fontWeight: '700', height: 22 },
  noteT: { color: colors.text, fontSize: 16, lineHeight: 27, fontWeight: '500' },
  acts: { flexDirection: 'row', alignItems: 'center', marginTop: 12, marginLeft: -8 },
  act: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 7 },
  actT: { color: colors.faint, fontFamily: fonts.mono, fontSize: 12.5 },
  go: {
    marginLeft: 'auto',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  goT: { color: colors.text, fontSize: 11.5, fontWeight: '600' },
});
