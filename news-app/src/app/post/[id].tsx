import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CommentItem, Composer, type Editing, type ReplyTo } from '@/components/Comments';
import { ErrorView } from '@/components/ErrorView';
import { Page } from '@/components/Page';
import { PostCard } from '@/components/PostCard';
import { Chips, goBack, Header } from '@/components/ui';
import { getComments, getCommentSort, getPost, isLiked, setCommentSort, useDataVersion } from '@/lib/data';
import { countComments, sortComments } from '@/lib/format';
import { t } from '@/i18n';
import { colors, space } from '@theme';

// みんなの投稿の詳細と議論。記事と同じ議論の部品を使い、入力欄はいつも下に置く
export default function PostScreen() {
  useDataVersion();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [replyTo, setReplyTo] = useState<ReplyTo | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [focusKey, setFocusKey] = useState(0);
  const [fresh, setFresh] = useState<number>();
  const p = getPost(id);
  if (!p)
    return (
      <Page>
        <Header title={t('post.title')} />
        <ErrorView title="post.missing" sub="post.missingSub" />
      </Page>
    );
  const all = getComments(p.id);
  const sort = getCommentSort();
  const list = sortComments(all, sort, (c) => isLiked(c.id));
  if (fresh) list.sort((a, b) => Number(b.id === fresh) - Number(a.id === fresh));
  const compose = (to: ReplyTo | null, edit: Editing | null) => {
    setReplyTo(to);
    setEditing(edit);
    setFocusKey((n) => n + 1);
  };
  return (
    <Page>
      <Header title={t('post.title')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 30 }}>
          <PostCard p={p} full onGone={goBack} />
          <View style={styles.head}>
            <Text style={styles.h} accessibilityRole="header">
              {t('post.voices')} <Text style={styles.n}>{countComments(all)}</Text>
            </Text>
          </View>
          {all.length ? (
            <Chips
              items={(['top', 'new'] as const).map((k) => ({ key: k, label: t(`comments.${k}`) }))}
              value={sort}
              onChange={setCommentSort}
            />
          ) : null}
          <View style={{ paddingHorizontal: space.page }}>
            {all.length ? null : <Text style={styles.none}>{t('post.none')}</Text>}
            {list.map((c) => (
              <CommentItem
                key={c.id}
                topic={p.id}
                c={c}
                fresh={fresh}
                replying={replyTo?.id}
                onReply={(to) => compose(to, null)}
                onEdit={(e) => compose(null, e)}
              />
            ))}
          </View>
        </ScrollView>
        <Composer
          topic={p.id}
          autoFocus={false}
          replyTo={replyTo}
          editing={editing}
          focusKey={focusKey}
          clear={(k) => (k === 'reply' ? setReplyTo(null) : setEditing(null))}
          onSent={(cid) => {
            setFresh(cid);
            setReplyTo(null);
            setEditing(null);
          }}
        />
      </KeyboardAvoidingView>
    </Page>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: space.page, paddingTop: 14, borderTopWidth: 8, borderTopColor: 'rgba(0,0,0,0.35)' },
  h: { color: colors.text, fontSize: 16, fontWeight: '700' },
  n: { color: colors.muted, fontWeight: '500' },
  none: { color: colors.muted, fontSize: 13.5, lineHeight: 21, paddingVertical: 22, textAlign: 'center' },
});
