import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { colors } from '@/src/theme/tokens';

/** On web, frames the app like a phone so localhost always previews in mobile mode. */
export function PhoneShell({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  return (
    <View style={styles.page}>
      <View style={styles.device}>
        <View style={styles.notch} />
        <View style={styles.screen}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.phoneBezel,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  device: {
    width: '100%',
    maxWidth: 390,
    height: '100%',
    maxHeight: 844,
    backgroundColor: colors.phoneFrame,
    borderRadius: 36,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 12 },
  },
  notch: {
    alignSelf: 'center',
    width: 120,
    height: 28,
    marginTop: 10,
    marginBottom: 2,
    borderRadius: 20,
    backgroundColor: '#111827',
    opacity: 0.9,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
});
