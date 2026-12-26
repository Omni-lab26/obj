import { StyleSheet, Text, View } from 'react-native';

import { getNext } from '@/lib/data';
import { PhraseText } from '@/components/PhraseText';
import { t } from '@/i18n';
import { colors } from '@theme';

import { Icon } from './Icon';

/** 次の動画の予告。オーナーが入れていないときは何も出さない */
export function NextUp() {
  const n = getNext();
  if (!n) return null;
  return (
    <View style={styles.box} accessible accessibilityLabel={`${t('feed.next')}、${n.when}、${n.title}`}>
      <View style={styles.i}>
        <Icon name="play" size={15} color={colors.text} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.k}>
          {t('feed.next')} · {n.when}
        </Text>
        <PhraseText style={styles.t} text={n.title} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
  },
  i: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  k: { color: colors.muted, fontSize: 11.5 },
  t: { color: colors.text, fontSize: 14, lineHeight: 21, fontWeight: '700', marginTop: 1 },
});
