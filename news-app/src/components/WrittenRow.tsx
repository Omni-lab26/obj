import { Pressable, StyleSheet, Text } from 'react-native';

import { nameOf, type Written } from '@/lib/data';
import { ago } from '@/lib/format';
import { colors, space } from '@theme';

import { openArticle, openPost } from './PostCard';
import { pressable } from './ui';

/** プロフィールと検索に並べるコメント。押すと、その議論が開く。who は書いた人の名前も出す */
export function WrittenRow({ x: { c, at }, who }: { x: Written; who?: boolean }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => (at.post ? openPost(at.id) : openArticle(at.id, true))}
      style={pressable(styles.row)}>
      <Text style={styles.at} numberOfLines={1}>
        {who ? `${nameOf(c.who)} · ` : ''}
        {at.title}
      </Text>
      <Text style={styles.t} numberOfLines={4}>
        {c.t}
      </Text>
      <Text style={styles.f}>
        ▲ {c.up} · {ago(c.min)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: space.page,
    paddingVertical: 14,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.hairline,
  },
  at: { color: colors.muted, fontSize: 11.5 },
  t: { color: colors.text, fontSize: 14, lineHeight: 22 },
  f: { color: colors.muted, fontSize: 11.5 },
});
