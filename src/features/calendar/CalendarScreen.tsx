import { useRouter } from 'expo-router';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { useAppData } from '@/src/context/AppDataContext';
import { formatDisplayDate, toDateKey } from '@/src/lib/dates';
import { sumFoodEntries } from '@/src/lib/nutrition';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

export function CalendarScreen() {
  const router = useRouter();
  const { data, selectedDate, setSelectedDate } = useAppData();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const selected = selectedDate || toDateKey();

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const markers = useMemo(() => {
    const map = new Map<
      string,
      { nutrition: boolean; workout: boolean; scheduled: boolean; diary: boolean; measure: boolean }
    >();
    const ensure = (key: string) => {
      if (!map.has(key)) {
        map.set(key, {
          nutrition: false,
          workout: false,
          scheduled: false,
          diary: false,
          measure: false,
        });
      }
      return map.get(key)!;
    };
    data.foodEntries.forEach((e) => {
      ensure(e.date).nutrition = true;
    });
    data.workouts.forEach((w) => {
      const m = ensure(w.date);
      if (w.status === 'completed') m.workout = true;
      else m.scheduled = true;
    });
    data.diaryEntries.forEach((d) => {
      ensure(d.date).diary = true;
    });
    data.measurements.forEach((m) => {
      ensure(m.date).measure = true;
    });
    return map;
  }, [data]);

  const dayFood = data.foodEntries.filter((e) => e.date === selected);
  const dayTotals = sumFoodEntries(dayFood);
  const dayWorkouts = data.workouts.filter((w) => w.date === selected);
  const dayDiary = data.diaryEntries.find((d) => d.date === selected);
  const dayMeasure = data.measurements.find((m) => m.date === selected);

  return (
    <Screen title="Calendar" subtitle="Tap a day for the full overview">
      <Card style={styles.block}>
        <View style={styles.monthNav}>
          <Pressable onPress={() => setMonth((m) => subMonths(m, 1))} style={styles.navBtn}>
            <Text style={styles.navText}>‹</Text>
          </Pressable>
          <Text style={styles.monthLabel}>{format(month, 'MMMM yyyy')}</Text>
          <Pressable onPress={() => setMonth((m) => addMonths(m, 1))} style={styles.navBtn}>
            <Text style={styles.navText}>›</Text>
          </Pressable>
        </View>

        <View style={styles.weekHeader}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <Text key={`${d}-${i}`} style={styles.weekDay}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {days.map((day) => {
            const key = toDateKey(day);
            const inMonth = isSameMonth(day, month);
            const isSelected = key === selected;
            const isToday = key === toDateKey();
            const marks = markers.get(key);

            return (
              <Pressable
                key={key}
                style={[
                  styles.dayCell,
                  isSelected && styles.daySelected,
                  isToday && !isSelected && styles.dayToday,
                ]}
                onPress={() => setSelectedDate(key)}
              >
                <Text
                  style={[
                    styles.dayNum,
                    !inMonth && styles.dayOutside,
                    isSelected && styles.dayNumSelected,
                  ]}
                >
                  {format(day, 'd')}
                </Text>
                <View style={styles.dots}>
                  {marks?.nutrition ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
                  {marks?.workout ? <View style={[styles.dot, { backgroundColor: colors.workout }]} /> : null}
                  {marks?.scheduled ? <View style={[styles.dot, { backgroundColor: colors.calendar }]} /> : null}
                  {marks?.diary ? <View style={[styles.dot, { backgroundColor: colors.diary }]} /> : null}
                  {marks?.measure ? <View style={[styles.dot, { backgroundColor: colors.measure }]} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <Legend color={colors.primary} label="Nutrition" />
          <Legend color={colors.workout} label="Workout" />
          <Legend color={colors.calendar} label="Scheduled" />
          <Legend color={colors.diary} label="Diary" />
          <Legend color={colors.measure} label="Weight" />
        </View>
      </Card>

      <Card style={styles.block}>
        <Text style={styles.sectionTitle}>{formatDisplayDate(selected)}</Text>
        <SummaryRow
          label="Nutrition"
          value={`${dayTotals.calories} kcal · ${dayFood.length} items`}
          onPress={() => router.push('/(tabs)/nutrition')}
        />
        <SummaryRow
          label="Workouts"
          value={
            dayWorkouts.length
              ? dayWorkouts.map((w) => `${w.title} (${w.status})`).join(', ')
              : 'None'
          }
          onPress={() => router.push('/(tabs)/workouts')}
        />
        <SummaryRow
          label="Body"
          value={dayMeasure ? `${dayMeasure.weightKg} kg` : 'No measurement'}
          onPress={() => router.push('/measurements')}
        />
        <SummaryRow
          label="Diary"
          value={
            dayDiary
              ? `Mood ${dayDiary.mood}/5 · Energy ${dayDiary.energy}/5`
              : 'No entry'
          }
          onPress={() => router.push('/diary')}
        />
        <Pressable style={styles.detailBtn} onPress={() => router.push(`/day/${selected}`)}>
          <Text style={styles.detailBtnText}>Open day details</Text>
        </Pressable>
      </Card>
    </Screen>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function SummaryRow({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.summaryRow} onPress={onPress}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue} numberOfLines={2}>
        {value}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: {
    marginBottom: spacing.lg,
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  monthLabel: {
    ...typography.subtitle,
    color: colors.text,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 20,
    color: colors.text,
  },
  weekHeader: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: 'center',
    ...typography.micro,
    color: colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 0.9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    paddingVertical: 4,
  },
  daySelected: {
    backgroundColor: colors.primary,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.primaryMuted,
  },
  dayNum: {
    ...typography.caption,
    color: colors.text,
  },
  dayOutside: {
    color: colors.textMuted,
  },
  dayNumSelected: {
    color: colors.textInverse,
    fontWeight: '700',
  },
  dots: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 3,
    minHeight: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 99,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendText: {
    ...typography.micro,
    color: colors.textSecondary,
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.md,
  },
  summaryRow: {
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  summaryLabel: {
    ...typography.label,
    color: colors.textMuted,
    marginBottom: 4,
  },
  summaryValue: {
    ...typography.body,
    color: colors.text,
  },
  detailBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  detailBtnText: {
    ...typography.bodyBold,
    color: colors.primaryDark,
  },
});
