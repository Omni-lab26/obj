import { GeistMono_500Medium } from '@expo-google-fonts/geist-mono/500Medium';
import { GeistMono_600SemiBold } from '@expo-google-fonts/geist-mono/600SemiBold';
import { useFonts } from 'expo-font';
import { DarkTheme, SplashScreen, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ErrorView } from '@/components/ErrorView';
import { Page } from '@/components/Page';
import { SheetHost } from '@/components/Sheet';
import { ToastHost } from '@/components/Toast';
import { loadPrefs } from '@/hooks/useLook';
import { TabBarProvider } from '@/hooks/useTabBar';
import { loadLocal } from '@/lib/data';
import { colors } from '@theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

// 検索やお知らせをリンクから直接開いても、下にタブの画面を置いて「戻る」が効くようにする
export const unstable_settings = { anchor: '(tabs)' };

// どこかの画面で思わぬエラーが起きたときの受け皿（アプリごと落とさない）
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <Page>
      <ErrorView title="common.errorTitle" sub="common.errorSub" retry={retry} />
    </Page>
  );
}

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.line,
    primary: colors.accent,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({ GeistMono_500Medium, GeistMono_600SemiBold });
  // 選んだ見た目と、端末に残した値を読んでから出す（標準が一瞬見えて切りかわらないように）
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([loadPrefs(), loadLocal()]).finally(() => setReady(true));
  }, []);
  useEffect(() => {
    if (ready && (loaded || error)) SplashScreen.hideAsync().catch(() => {});
  }, [ready, loaded, error]);
  if (!ready || (!loaded && !error)) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <ThemeProvider value={theme}>
          <TabBarProvider>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="search" options={{ animation: 'fade_from_bottom' }} />
              <Stack.Screen name="settings" options={{ animation: 'fade' }} />
              <Stack.Screen name="notifications" options={{ animation: 'fade' }} />
              <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
              <Stack.Screen name="compose" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="edit" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="group/new" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="invite/[code]" options={{ animation: 'slide_from_bottom' }} />
            </Stack>
            <SheetHost />
            <ToastHost />
          </TabBarProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
