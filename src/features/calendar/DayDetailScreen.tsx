import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { useAppData } from '@/src/context/AppDataContext';
import { formatLongDate } from '@/src/lib/dates';
import { sumFoodEntries } from '@/src/lib/nutrition';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

export function DayDetailScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const router = useRouter();
  const { data, setSelectedDate } = useAppData();
  const day = typeof date === 'string' ? date : Array.isArray(date) ? date[0] : '';

  const foods = data.foodEntries.filter((e) => e.date === day);
  const totals = sumFoodEntries(foods);
  const workouts = data.workouts.filter((w) => w.date === day);
  const diary = data.diaryEntries.find((d) => d.date === day);
  const measure = data.measurements.find((m) => m.date === day);

  const go = (path: string) => {
    setSelectedDate(day);
    router.push(path as never);
  };

  return (
    <Screen title="Day overview" subtitle={day ? formatLongDate(day) : ''}>
      <Card style={styles.block}>
        <Text style={styles.section}>Nutrition</Text>
        <Text style={styles.big}>{totals.calories} kcal</Text>
        <Text style={styles.muted}>
          P {totals.proteinG}g · C {totals.carbsG}g · F {totals.fatG}g · {foods.length} items
        </Text>
        <LinkButton label="Open nutrition" onPress={() => go('/(tabs)/nutrition')} />
      </Card>

      <Card style={styles.block}>
        <Text style={styles.section}>Workouts</Text>
        {workouts.length === 0 ? (
          <Text style={styles.muted}>No workouts</Text>
        ) : (
          workouts.map((w) => (
            <Text key={w.id} style={styles.item}>
              {w.title} · {w.status} · {w.durationMin} min
            </Text>
          ))
        )}
        <LinkButton label="Open workouts" onPress={() => go('/(tabs)/workouts')} />
      </Card>

      <Card style={styles.block}>
        <Text style={styles.section}>Body</Text>
        <Text style={styles.muted}>
          {measure ? `${measure.weightKg} kg` : 'No measurement logged'}
        </Text>
        <LinkButton label="Record weight" onPress={() => go('/measurements')} />
      </Card>

      <Card style={styles.block}>
        <Text style={styles.section}>Diary</Text>
        {diary ? (
          <View>
            <Text style={styles.muted}>
              Mood {diary.mood}/5 · Energy {diary.energy}/5
              {diary.sleepHours != null ? ` · Sleep ${diary.sleepHours}h` : ''}
            </Text>
            <Text style={styles.item}>{diary.notes || 'No notes'}</Text>
          </View>
        ) : (
          <Text style={styles.muted}>No diary entry</Text>
        )}
        <LinkButton label="Open diary" onPress={() => go('/diary')} />
      </Card>
    </Screen>
  );
}

function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.linkBtn} onPress={onPress}>
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.lg },
  section: { ...typography.subtitle, color: colors.text, marginBottom: spacing.sm },
  big: { ...typography.title, color: colors.primary },
  muted: { ...typography.caption, color: colors.textSecondary },
  item: { ...typography.body, color: colors.text, marginTop: 6 },
  linkBtn: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  linkText: { ...typography.caption, color: colors.primaryDark, fontWeight: '700' },
});
