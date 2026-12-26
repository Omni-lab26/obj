import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useDerivedValue, useReducedMotion, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBlocks } from '@/hooks/useLook';
import { t } from '@/i18n';
import { blockColors, colors, feedback, motion, radius, space } from '@theme';

import { Icon, type IconName } from './Icon';
import { PhraseText } from './PhraseText';
import { JoinedChips, SlabButton } from './shapes/Controls';

// 画面のあちこちで使う小さな部品。どれも「標準」と「つみき」の両方の形を持つ
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
export const tick = () => Haptics.selectionAsync().catch(() => {});
export const pressable =
  (base: StyleProp<ViewStyle>) =>
  ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => [base, pressed && { opacity: feedback.pressedOpacity }];

/** 画面の上の帯：左に戻る、真ん中に題名、右にボタン（なくてもよい） */
export function Header({
  title,
  right,
  close,
  onBack = goBack,
}: {
  title: string;
  right?: ReactNode;
  close?: boolean;
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + 6 }]}>
      <RoundBtn icon={close ? 'close' : 'back'} label={t(close ? 'common.close' : 'common.back')} onPress={onBack} />
      <Text style={styles.headerT} numberOfLines={1} accessibilityRole="header" maxFontSizeMultiplier={1.4}>
        {title}
      </Text>
      <View style={styles.headerR}>{right}</View>
    </View>
  );
}

/** 丸いアイコンだけのボタン。見た目は 38、押せる範囲は 44 */
export function RoundBtn({
  icon,
  label,
  onPress,
  on,
  size = 38,
  style,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  on?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const blocks = useBlocks();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={pressable([styles.roundHit, { minWidth: Math.max(44, size) }, style])}>
      <View
        style={[
          styles.round,
          { width: size, height: size, borderRadius: size / 2 },
          on && { backgroundColor: blocks ? blockColors.cream : colors.white },
        ]}>
        <Icon
          name={icon}
          size={size * 0.46}
          color={on ? blockColors.ink : colors.text}
          dot={on ? blockColors.dot : undefined}
        />
      </View>
    </Pressable>
  );
}

/** 横いっぱいのボタン。main＝いちばん押してほしいもの、soft＝控えめ、danger＝消す・抜ける */
export function Btn({
  label,
  onPress,
  tone = 'main',
  icon,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  tone?: 'main' | 'soft' | 'danger';
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const blocks = useBlocks();
  const main = tone === 'main';
  const fg = main ? blockColors.ink : tone === 'danger' ? colors.alertSoft : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        blocks ? styles.btnB : styles.btn,
        !blocks && (main ? styles.btnMain : styles.btnSoft),
        disabled && { opacity: 0.4 },
        pressed && { opacity: feedback.pressedOpacity },
        style,
      ]}>
      {blocks ? (
        <>
          <View style={[styles.btnBW, { backgroundColor: main ? blockColors.cream : blockColors.slab }]}>
            <Text style={[styles.btnT, { color: fg }]}>{label}</Text>
          </View>
          <View style={[styles.btnBB, !main && { backgroundColor: blockColors.slab }]}>
            <Icon
              name={icon ?? 'next'}
              size={20}
              color={main ? blockColors.ink : fg}
              dot={main ? blockColors.cream : undefined}
            />
          </View>
        </>
      ) : (
        <>
          {icon ? <Icon name={icon} size={18} color={fg} /> : null}
          <Text style={[styles.btnT, { color: fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

/** 小さなボタン（一覧の右端など） */
export function MiniBtn({
  label,
  onPress,
  on,
  disabled,
}: {
  label: string;
  onPress: () => void;
  on?: boolean;
  disabled?: boolean;
}) {
  const blocks = useBlocks();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={pressable(styles.miniHit)}>
      <View
        style={[
          styles.mini,
          blocks && styles.miniB,
          on && { backgroundColor: blocks ? blockColors.cream : colors.white },
        ]}>
        <Text style={[styles.miniT, on && { color: blockColors.ink }, disabled && { color: colors.muted }]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

/** 絞り込みと切りかえ */
export function Chips<T extends string>({
  items,
  value,
  onChange,
  style,
}: {
  items: { key: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const blocks = useBlocks();
  if (blocks)
    return (
      <JoinedChips
        items={items}
        value={(value ?? '') as T}
        onChange={onChange}
        style={[{ paddingHorizontal: space.page }, style]}
      />
    );
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={{ flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={[styles.chips, style]}>
      {items.map((it) => (
        <Chip key={it.key} label={it.label} on={it.key === value} onPress={() => (tick(), onChange(it.key))} />
      ))}
    </ScrollView>
  );
}

/** 1つだけのチップ。折り返して並べるとき（職種・ジャンル選び）に使う */
export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  const blocks = useBlocks();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      onPress={onPress}
      style={styles.chipHit}>
      <View style={[styles.chip, on && styles.chipOn, on && blocks && { backgroundColor: blockColors.cream }]}>
        {on && blocks ? <View style={styles.pip} /> : null}
        <Text style={[styles.chipT, on && { color: blockColors.ink }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

export function Field({ label, multiline, style, ...rest }: { label?: string } & ComponentProps<typeof TextInput>) {
  const blocks = useBlocks();
  const [focus, setFocus] = useState(false);
  return (
    <View>
      {label ? <Label>{label}</Label> : null}
      <TextInput
        accessibilityLabel={label ?? rest.placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        {...rest}
        onFocus={(e) => (setFocus(true), rest.onFocus?.(e))}
        onBlur={(e) => (setFocus(false), rest.onBlur?.(e))}
        style={[
          styles.field,
          blocks && styles.fieldB,
          multiline && styles.fieldM,
          focus && { borderColor: colors.accent },
          style,
        ]}
      />
    </View>
  );
}

export const Label = ({ children }: { children: ReactNode }) => <Text style={styles.label}>{children}</Text>;
export const Note = ({ children, style }: { children: ReactNode; style?: ComponentProps<typeof Text>['style'] }) => (
  <Text style={[styles.note, style]}>{children}</Text>
);
export const Para = ({ children }: { children: ReactNode }) => <Text style={styles.para}>{children}</Text>;

/** 右下に浮く、その画面でいちばんすること */
export function SlabOrFab({
  label,
  icon = 'plus',
  onPress,
  bottom,
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  bottom: number;
}) {
  const blocks = useBlocks();
  if (blocks)
    return <SlabButton label={label} icon={icon} size={48} onPress={onPress} style={[styles.fabAt, { bottom }]} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={pressable([styles.fabAt, styles.fab, { bottom }])}>
      <Icon name={icon} size={17} color={colors.white} strokeWidth={2.2} />
      <Text style={styles.fabT}>{label}</Text>
    </Pressable>
  );
}

/** 区切りの見出し。右に「すべて見る」などを置ける */
export function Sec({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sec}>
      <Text style={styles.secT} accessibilityRole="header">
        {title}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}、${action}`}
          onPress={onAction}
          style={pressable(styles.secA)}>
          <Text style={styles.secAT}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** 角の丸い面にまとめた行の集まり（設定など） */
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: title ? 22 : 12 }}>
      {title ? (
        <Text style={styles.groupH} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

export function Row({
  icon,
  label,
  sub,
  value,
  onPress,
  right,
  danger,
  selected,
}: {
  icon?: IconName;
  label: string;
  sub?: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
  selected?: boolean; // 1つを選ぶ行のときだけ渡す
}) {
  const fg = danger ? colors.alertSoft : colors.text;
  const body = (
    <>
      {icon ? (
        <View style={styles.rowI}>
          <Icon name={icon} size={19} color={fg} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowT, { color: fg }]}>{label}</Text>
        {sub ? <Text style={styles.rowS}>{sub}</Text> : null}
      </View>
      {value ? (
        <Text style={styles.rowV} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
      {right}
      {selected !== undefined ? (
        <View style={[styles.radio, selected && styles.radioOn]}>
          {selected ? <Icon name="check" size={13} color={blockColors.ink} strokeWidth={2.6} /> : null}
        </View>
      ) : null}
      {onPress && !right && selected === undefined && !danger ? (
        <Icon name="next" size={14} color={colors.muted} />
      ) : null}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      accessibilityLabel={[label, value, sub].filter(Boolean).join('、')}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      onPress={onPress}
      style={pressable(styles.row)}>
      {body}
    </Pressable>
  );
}

/** オン・オフの行。行のどこを押しても切りかわる */
export function SwitchRow({
  icon,
  label,
  sub,
  on,
  onChange,
}: {
  icon?: IconName;
  label: string;
  sub?: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  const blocks = useBlocks();
  const reduce = useReducedMotion();
  const p = useDerivedValue(() => withTiming(on ? 1 : 0, { duration: reduce ? 0 : motion.number }), [on, reduce]);
  const ball = useAnimatedStyle(() => ({ transform: [{ translateX: p.get() * 20 }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={sub ? `${label}、${sub}` : label}
      accessibilityState={{ checked: on }}
      onPress={() => (tick(), onChange(!on))}
      style={styles.row}>
      {icon ? (
        <View style={styles.rowI}>
          <Icon name={icon} size={19} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.rowT}>{label}</Text>
        {sub ? <Text style={styles.rowS}>{sub}</Text> : null}
      </View>
      <View style={[styles.sw, on && { backgroundColor: blocks ? blockColors.cream : colors.ok }]}>
        <Animated.View style={[styles.swB, blocks && on && { backgroundColor: blockColors.dot }, ball]} />
      </View>
    </Pressable>
  );
}

/** 何もないとき：何が並ぶ所なのかと、次にすること */
export function Empty({
  title,
  sub,
  action,
  onAction,
  icon,
}: {
  title: string;
  sub?: string;
  action?: string;
  onAction?: () => void;
  icon?: IconName;
}) {
  // 2文あるときは、1文目だけを太くする
  const cut = sub ? -1 : title.search(/[。.](?=\s?\S)/);
  const head = cut < 0 ? title : title.slice(0, cut);
  const rest = sub ?? (cut < 0 ? undefined : title.slice(cut + 1).trim());
  return (
    <View style={styles.empty}>
      {icon ? (
        <View style={styles.emptyI}>
          <Icon name={icon} size={26} color={colors.muted} />
        </View>
      ) : null}
      <PhraseText style={styles.emptyT} text={head} />
      {rest ? <PhraseText style={styles.emptyS} text={rest} tail /> : null}
      {action && onAction ? (
        <Btn label={action} onPress={onAction} style={{ marginTop: 14, alignSelf: 'stretch' }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6 },
  headerT: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  headerR: { minWidth: 44, minHeight: 44, flexDirection: 'row', justifyContent: 'flex-end' },
  roundHit: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  round: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface2 },
  btn: {
    minHeight: 50,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.chip,
  },
  btnMain: { backgroundColor: colors.white },
  btnSoft: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' },
  btnB: { flexDirection: 'row', gap: 2, minHeight: 50 },
  btnBW: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopLeftRadius: 25,
    borderBottomLeftRadius: 25,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  btnBB: {
    width: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: blockColors.dot,
  },
  btnT: { fontSize: 14.5, fontWeight: '700', textAlign: 'center' },
  miniHit: { minHeight: 44, justifyContent: 'center' },
  mini: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.chip, backgroundColor: colors.surface2 },
  miniB: { backgroundColor: blockColors.slab, borderRadius: 12 },
  miniT: { color: colors.text, fontSize: 12.5, fontWeight: '700' },
  chips: { gap: 4, paddingHorizontal: space.page - 2 },
  chipHit: { minHeight: 44, paddingHorizontal: 2, justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.chip,
    backgroundColor: colors.surface2,
  },
  chipOn: { backgroundColor: colors.white },
  chipT: { color: '#D7D8DC', fontSize: 11.5, fontWeight: '600' },
  pip: { width: 8, height: 8, borderRadius: 4, backgroundColor: blockColors.dot },
  fabAt: { position: 'absolute', right: 16 },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    height: 46,
    paddingLeft: 14,
    paddingRight: 18,
    borderRadius: 23,
    backgroundColor: colors.accent,
  },
  fabT: { color: colors.white, fontSize: 14, fontWeight: '700' },
  label: { color: colors.muted, fontSize: 12, fontWeight: '600', marginTop: 16, marginBottom: 7 },
  field: {
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface2,
    color: colors.text,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 15,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  fieldB: { borderRadius: 10 },
  fieldM: { minHeight: 96, textAlignVertical: 'top', lineHeight: 23 },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18.5 },
  para: { color: colors.textSoft, fontSize: 14, lineHeight: 23 },
  sec: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingLeft: space.page,
    marginTop: 12,
  },
  secT: { color: colors.text, fontSize: 19, fontWeight: '700', flexShrink: 1 },
  secA: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.page },
  secAT: { color: colors.link, fontSize: 12.5, fontWeight: '600' },
  groupH: { color: colors.muted, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  group: { borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.surface },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  rowI: { width: 24, alignItems: 'center' },
  rowT: { color: colors.text, fontSize: 14.5, lineHeight: 20, fontWeight: '500' },
  rowS: { color: colors.muted, fontSize: 11.5, lineHeight: 17, marginTop: 1 },
  rowV: { color: colors.muted, fontSize: 12.5, maxWidth: '45%', flexShrink: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  sw: { width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: colors.line },
  swB: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white },
  empty: { alignItems: 'center', paddingHorizontal: space.xxxl, paddingVertical: 36, gap: 6 },
  emptyI: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyT: { color: colors.text, fontSize: 15.5, lineHeight: 23, fontWeight: '700', textAlign: 'center' },
  emptyS: { color: colors.muted, fontSize: 12.5, lineHeight: 20, textAlign: 'center' },
});
