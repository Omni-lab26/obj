import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { Page } from '@/components/Page';
import { Empty, Header } from '@/components/ui';
import { useDataVersion } from '@/lib/data';
import { docOf, type DocKind } from '@/i18n/docs';
import { t } from '@/i18n';
import { colors, space, type } from '@theme';

const KINDS: DocKind[] = ['terms', 'privacy', 'rules', 'contact'];

/** 規約・プライバシー・ルール・問い合わせ */
export default function Doc() {
  useDataVersion();
  const { kind } = useLocalSearchParams<{ kind: DocKind }>();
  const insets = useSafeAreaInsets();
  if (!KINDS.includes(kind))
    return (
      <Page>
        <Header title="" />
        <ErrorView title="common.notFound" sub="common.notFoundSub" />
      </Page>
    );
  return (
    <Page>
      <Header title={t(`doc.${kind}`)} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.page, paddingBottom: insets.bottom + 40 }}>
        {kind === 'contact' ? (
          <Empty icon="mail" title={t('doc.contactT')} sub={t('doc.contactS')} />
        ) : (
          <>
            <Text style={styles.draft}>{t('doc.draft')}</Text>
            {docOf(kind).map((x) => (
              <View key={x.h} style={{ marginTop: 22 }}>
                <Text style={styles.h} accessibilityRole="header">
                  {x.h}
                </Text>
                {x.p.map((p) => (
                  <Text key={p} style={styles.p}>
                    {p}
                  </Text>
                ))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  draft: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    padding: 12,
    marginTop: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  h: { color: colors.text, fontSize: 16, lineHeight: 24, fontWeight: '700' },
  p: { color: colors.textSoft, fontSize: type.body.fontSize, lineHeight: type.body.lineHeight, marginTop: 6 },
});
