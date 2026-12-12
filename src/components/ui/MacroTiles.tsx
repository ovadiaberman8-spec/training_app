import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, radii, spacing, typography } from '@/src/theme/tokens';

type Tile = {
  label: string;
  valueLabel: string;
  progress: number;
};

type Props = {
  items: Tile[];
};

function MiniRing({ progress }: { progress: number }) {
  const size = 28;
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(progress, 0), 1);
  const offset = circumference * (1 - clamped);

  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="rgba(255,255,255,0.35)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#FFFFFF"
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}

export function MacroTiles({ items }: Props) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View key={item.label} style={styles.tile}>
          <View style={styles.tileTop}>
            <Text style={styles.label}>{item.label}</Text>
            <MiniRing progress={item.progress} />
          </View>
          <Text style={styles.value}>{item.valueLabel}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tile: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 88,
    justifyContent: 'space-between',
  },
  tileTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.92)',
  },
  value: {
    ...typography.subtitle,
    color: colors.textInverse,
    marginTop: spacing.sm,
  },
});
