import * as Clipboard from 'expo-clipboard';

import { toast } from '@/components/Toast';
import { t } from '@/i18n';

/** 文字やリンクをコピーして、知らせる。コピーできない環境では何も言わない（できたと言わない） */
export const copy = async (s: string) => {
  try {
    if (await Clipboard.setStringAsync(s)) toast(t('share.copied'));
  } catch {
    // ブラウザの許可がないときなど
  }
};
