import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polyline, Rect } from 'react-native-svg';

import { colors, typography } from '@/src/theme/tokens';

export type ChartPoint = {
  label: string;
  value: number;
};

type Props = {
  data: ChartPoint[];
  height?: number;
  color?: string;
  formatValue?: (value: number) => string;
};

export function LineChart({
  data,
  height = 140,
  color = colors.primary,
  formatValue = (v) => String(v),
}: Props) {
  const width = 320;
  const padding = { top: 16, right: 12, bottom: 28, left: 12 };

  const geometry = useMemo(() => {
    if (data.length === 0) return null;
    const values = data.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const plotW = width - padding.left - padding.right;
    const plotH = height - padding.top - padding.bottom;

    const points = data.map((d, i) => {
      const x =
        padding.left + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
      const y = padding.top + (1 - (d.value - min) / range) * plotH;
      return { ...d, x, y };
    });

    return { points, min, max, polyline: points.map((p) => `${p.x},${p.y}`).join(' ') };
  }, [data, height]);

  if (!geometry) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={styles.emptyText}>Not enough data yet</Text>
      </View>
    );
  }

  return (
    <View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Rect
          x={padding.left}
          y={padding.top}
          width={width - padding.left - padding.right}
          height={height - padding.top - padding.bottom}
          fill={colors.surfaceMuted}
          rx={8}
        />
        <Polyline
          points={geometry.polyline}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {geometry.points.map((p) => (
          <Circle key={`${p.label}-${p.value}`} cx={p.x} cy={p.y} r={4} fill={color} />
        ))}
      </Svg>
      <View style={styles.labels}>
        {data.map((d, i) =>
          i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2) ? (
            <Text key={d.label + i} style={styles.label}>
              {d.label}
            </Text>
          ) : (
            <View key={d.label + i} style={{ width: 1 }} />
          ),
        )}
      </View>
      <View style={styles.rangeRow}>
        <Text style={styles.range}>{formatValue(geometry.min)}</Text>
        <Text style={styles.range}>{formatValue(geometry.max)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
  },
  emptyText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  label: {
    ...typography.micro,
    color: colors.textMuted,
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  range: {
    ...typography.micro,
    color: colors.textSecondary,
  },
});
