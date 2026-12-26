import { Text, type TextProps } from 'react-native';

import { byPhrase, noOrphan } from '@/lib/phrase';

/**
 * 言葉の切れ目で折り返す文字。折り返しの印は目に見えないが、読み上げの声が乱れないよう、読み上げには元の文を渡す。
 * tail：長い文に使う。途中はふつうに折り返し、最後の行に1〜3文字だけが残らないようにする
 */
export function PhraseText({ text, tail, ...rest }: Omit<TextProps, 'children'> & { text: string; tail?: boolean }) {
  return (
    <Text accessibilityLabel={text} {...rest}>
      {tail ? noOrphan(text) : byPhrase(text)}
    </Text>
  );
}
