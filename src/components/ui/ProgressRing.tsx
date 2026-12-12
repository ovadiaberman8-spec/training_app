import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, typography } from '@/src/theme/tokens';

type Props = {
  progress: number;
  size?: number;
  strokeWidth?: number;
  /** Large center line, e.g. "487 kcal" */
  value: string;
  /** Second line under value, e.g. "remaining" */
  valueHint?: string;
  /** Footer under the ring, e.g. "1850/2337 kcal" */
  footer?: string;
  overTarget?: boolean;
};

export function ProgressRing({
  progress,
  size = 200,
  strokeWidth = 14,
  value,
  valueHint,
  footer,
  overTarget,
}: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(progress, 0), 1);
  const offset = circumference * (1 - clamped);
  const progressColor = overTarget ? colors.warning : colors.primary;

  return (
    <View style={styles.wrap}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.primarySoft}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={progressColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.center}>
          <Text style={styles.value}>{value}</Text>
          {valueHint ? <Text style={styles.hint}>{valueHint}</Text> : null}
        </View>
      </View>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  value: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  footer: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 10,
  },
});
