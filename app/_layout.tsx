import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';

import { AppDataProvider, useAppData } from '@/src/context/AppDataContext';
import { colors } from '@/src/theme/tokens';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { ready } = useAppData();

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text, fontWeight: '600' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="diary/index" options={{ title: 'Diary' }} />
        <Stack.Screen name="goals/index" options={{ title: 'Goals' }} />
        <Stack.Screen name="measurements/index" options={{ title: 'Measurements' }} />
        <Stack.Screen name="food/add" options={{ title: 'Add food', presentation: 'modal' }} />
        <Stack.Screen name="workout/log" options={{ title: 'Log workout', presentation: 'modal' }} />
        <Stack.Screen name="day/[date]" options={{ title: 'Day details' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppDataProvider>
      <RootNavigator />
    </AppDataProvider>
  );
}
