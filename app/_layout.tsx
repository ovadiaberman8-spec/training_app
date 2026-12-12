import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PhoneShell } from '@/src/components/layout/PhoneShell';
import { AppDataProvider } from '@/src/context/AppDataContext';
import { colors } from '@/src/theme/tokens';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

if (Platform.OS !== 'web') {
  SplashScreen.preventAutoHideAsync().catch(() => undefined);
}

export default function RootLayout() {
  useEffect(() => {
    if (Platform.OS !== 'web') {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <PhoneShell>
        <AppDataProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.primaryDark,
              headerTitleStyle: { color: colors.text, fontWeight: '600' },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="diary/index" options={{ title: 'Journal' }} />
            <Stack.Screen name="goals/index" options={{ title: 'Goals' }} />
            <Stack.Screen name="measurements/index" options={{ title: 'Measurements' }} />
            <Stack.Screen name="food/add" options={{ title: 'Add food', presentation: 'modal' }} />
            <Stack.Screen name="workout/log" options={{ title: 'Log workout', presentation: 'modal' }} />
            <Stack.Screen name="day/[date]" options={{ title: 'Day details' }} />
          </Stack>
        </AppDataProvider>
      </PhoneShell>
    </SafeAreaProvider>
  );
}
