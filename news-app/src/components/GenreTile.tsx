import { router } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { getGenre, getGenreLead } from '@/lib/data';
import { colors } from '@theme';

import { Poster } from './Poster';
import { pressable } from './ui';

/** ジャンルの小さな表紙。ライブラリ・検索・ほかのジャンルで使う */
export function GenreTile({ name, replace, width = 108 }: { name: string; replace?: boolean; width?: number }) {
  const g = getGenre(name);
  const a = g && getGenreLead(g);
  if (!g || !a) return null;
  const to = { pathname: '/genre/[name]' as const, params: { name } };
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={name}
      onPress={() => (replace ? router.replace(to) : router.push(to))}
      style={pressable({ width })}>
      <Poster a={{ ...a, tag: g.name }} img={`sq${g.img}`} compact style={{ width, borderRadius: 12 }} />
      <Text style={styles.tileT} numberOfLines={1}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tileT: { color: colors.text, fontSize: 12.5, fontWeight: '600', marginTop: 6 },
});
