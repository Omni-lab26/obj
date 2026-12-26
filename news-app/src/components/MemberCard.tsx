import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useBlocks } from '@/hooks/useLook';
import { iconOf, isPoster, nameOf, roleOf } from '@/lib/data';
import { colors, fonts } from '@theme';

import { Face } from './Face';
import { Mark } from './Mark';
import { quiltOf } from './shapes/quilt';

const COLS = 46;
const ROWS = 11;
const CH = '#X8H/MS4|_=:.';

/** 名前から決まる文字の模様（同じ人なら、いつも同じ） */
const texture = (name: string) => {
  let h = 7;
  for (const c of name) h = (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  const next = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => (next() < 0.24 ? CH[Math.floor(next() * CH.length)] : ' ')).join('')
  ).join('\n');
};

/** メンバーカード。上に、その人だけの模様。下に名前と職種。数字や順位は出さない */
export function MemberCard({ who }: { who: string }) {
  const blocks = useBlocks();
  const name = nameOf(who);
  const art = useMemo(() => texture(name), [name]);
  const role = roleOf(who);
  return (
    <View style={styles.card}>
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {blocks ? (
          <View style={styles.tiles}>
            {Array.from({ length: 10 }, (_, i) => {
              const q = quiltOf(`${name}${i}`);
              return (
                <View key={i} style={styles.tile}>
                  <Svg width="100%" height="100%" viewBox="0 0 24 24">
                    <Path d={q.d} fill={q.ink} />
                    <Circle cx={q.cx} cy={q.cy} r={5.2} fill={q.dot} />
                  </Svg>
                </View>
              );
            })}
          </View>
        ) : (
          <Text style={styles.ascii} allowFontScaling={false} numberOfLines={ROWS} ellipsizeMode="clip">
            {art}
          </Text>
        )}
      </View>
      <View style={styles.panel}>
        <View style={styles.face}>
          <Face who={who} size={64} icon={iconOf(who) || undefined} />
        </View>
        <Text style={styles.name} accessibilityRole="header" maxFontSizeMultiplier={1.4}>
          {name}
        </Text>
        {role ? <Text style={styles.role}>{role}</Text> : null}
        <View style={styles.rule} />
        <View style={styles.foot}>
          <Text style={styles.mono}>{isPoster(who) ? 'VERIFIED POSTER' : 'MEMBER'}</Text>
          <Mark height={18} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#1F1D1A',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  art: { height: 148, overflow: 'hidden', backgroundColor: '#171613' },
  ascii: { color: 'rgba(255,243,201,0.55)', fontFamily: fonts.mono, fontSize: 12.5, lineHeight: 14.5, padding: 6 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: { width: '20%', height: 74, padding: 2 },
  panel: { paddingHorizontal: 18, paddingBottom: 16 },
  face: {
    alignSelf: 'flex-start',
    marginTop: -34,
    marginLeft: -4,
    padding: 4,
    borderRadius: 40,
    backgroundColor: '#1F1D1A',
  },
  name: { color: colors.text, fontSize: 25, lineHeight: 32, fontWeight: '800', marginTop: 8 },
  role: { color: colors.textSoft, fontSize: 13, lineHeight: 19, marginTop: 2 },
  rule: { height: 1, marginTop: 14, backgroundColor: 'rgba(255,255,255,0.12)' },
  foot: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 12 },
  mono: { color: colors.muted, fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1 },
});
