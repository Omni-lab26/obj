import { Platform } from 'react-native';

// Web だけ：入力欄に出るブラウザの枠を消す（どこに入力しているかは、カーソルと欄の色で分かる）
export const noOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as object;
