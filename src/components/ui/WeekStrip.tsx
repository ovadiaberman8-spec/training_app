import { addDays, format, startOfWeek } from 'date-fns';
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { toDateKey } from '@/src/lib/dates';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

type Props = {
  selectedDate: string;
  onSelect: (dateKey: string) => void;
};

export function WeekStrip({ selectedDate, onSelect }: Props) {
  const days = useMemo(() => {
    const anchor = startOfWeek(new Date(selectedDate + 'T12:00:00'), { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(anchor, i);
      return {
        key: toDateKey(date),
        dayLetter: format(date, 'EEEEE'),
        dayNum: format(date, 'd'),
      };
    });
  }, [selectedDate]);

  return (
    <View style={styles.row}>
      {days.map((day) => {
        const selected = day.key === selectedDate;
        return (
          <Pressable key={day.key} onPress={() => onSelect(day.key)} style={styles.item}>
            <Text style={[styles.letter, selected && styles.letterSelected]}>{day.dayLetter}</Text>
            <View style={[styles.circle, selected && styles.circleSelected]}>
              <Text style={[styles.num, selected && styles.numSelected]}>{day.dayNum}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  item: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  letter: {
    ...typography.micro,
    color: colors.textMuted,
  },
  letterSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleSelected: {
    backgroundColor: colors.primary,
  },
  num: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '700',
  },
  numSelected: {
    color: colors.textInverse,
  },
});
