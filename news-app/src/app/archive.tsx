import { useState } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Page } from '@/components/Page';
import { ArticleRow } from '@/components/PostCard';
import { Chips, Empty, Header } from '@/components/ui';
import { getFeed, useDataVersion } from '@/lib/data';
import type { PostKind } from '@/lib/data/types';
import { kindOf } from '@/lib/format';
import { t } from '@/i18n';

const KINDS = ['slot', 'breaking', 'note', 'deep'] as const;

/** これまでの配信。新しい順に全部 */
export default function Archive() {
  useDataVersion();
  const insets = useSafeAreaInsets();
  const [k, setK] = useState<'all' | PostKind>('all');
  const list = getFeed().filter((a) => k === 'all' || kindOf(a) === k);
  return (
    <Page>
      <Header title={t('archive.title')} />
      <Chips
        items={[{ key: 'all', label: t('genre.all') }, ...KINDS.map((x) => ({ key: x, label: t(`kind.${x}`) }))]}
        value={k}
        onChange={setK}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        {list.length ? list.map((a) => <ArticleRow key={a.id} a={a} />) : <Empty title={t('home.empty')} />}
      </ScrollView>
    </Page>
  );
}
