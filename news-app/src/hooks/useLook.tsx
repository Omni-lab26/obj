import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';

import { DEFAULT_PREFS, PREFS_KEY, readPrefs, writePrefs, type Look, type Prefs } from '@/lib/prefs';

// 見た目の着せ替え。標準（standard）が基本で、設定で「つみき」（blocks）を選べる。
let prefs: Prefs = DEFAULT_PREFS;
const listeners = new Set<() => void>();
const set = (p: Prefs) => {
  prefs = p;
  listeners.forEach((l) => l());
};

/** 起動時に1回読む。読めなくても標準の見た目で始める */
export const loadPrefs = async () => {
  try {
    set(readPrefs(await AsyncStorage.getItem(PREFS_KEY)));
  } catch {
    // 端末の保存が使えないときは、標準のまま
  }
};

export const setLook = (look: Look) => {
  set({ ...prefs, look });
  AsyncStorage.setItem(PREFS_KEY, writePrefs(prefs)).catch(() => {});
};

// 設定の画面の見本だけ、選んでいる見た目と関係なく決まった見た目で描く
const Forced = createContext<Look | null>(null);
export function LookPreview({ look, children }: { look: Look; children: ReactNode }) {
  return <Forced.Provider value={look}>{children}</Forced.Provider>;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useLook = (): Look => {
  const forced = useContext(Forced);
  const look = useSyncExternalStore(
    subscribe,
    () => prefs.look,
    () => DEFAULT_PREFS.look
  );
  return forced ?? look;
};
export const useBlocks = () => useLook() === 'blocks';
