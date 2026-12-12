import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { LineChart } from '@/src/components/charts/LineChart';
import { Card } from '@/src/components/ui/Card';
import { MacroBar } from '@/src/components/ui/MacroBar';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { QuickAction } from '@/src/components/ui/QuickAction';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useAppData } from '@/src/context/AppDataContext';
import { greetingForNow, lastNDateKeys, toDateKey, weekDateKeys } from '@/src/lib/dates';
import { adherencePercent, remainingNutrition, sumFoodEntries } from '@/src/lib/nutrition';
import { colors, spacing, typography } from '@/src/theme/tokens';

export function DashboardScreen() {
  const router = useRouter();
  const { data } = useAppData();
  const [refreshing, setRefreshing] = useState(false);
  const today = toDateKey();

  const todayEntries = data.foodEntries.filter((e) => e.date === today);
  const totals = sumFoodEntries(todayEntries);
  const remaining = remainingNutrition(totals, data.goals);
  const caloriePct = adherencePercent(totals.calories, data.goals.dailyCalories);
  const overTarget = totals.calories > data.goals.dailyCalories;

  const weekKeys = weekDateKeys();
  const completedThisWeek = data.workouts.filter(
    (w) => w.status === 'completed' && weekKeys.includes(w.date),
  );
  const latestWorkout = [...data.workouts]
    .filter((w) => w.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  const latestWeight = data.measurements[0];
  const startWeight = data.measurements[data.measurements.length - 1];
  const targetWeight = data.goals.targetWeightKg;
  const weightProgress =
    startWeight && latestWeight && startWeight.weightKg !== targetWeight
      ? Math.min(
          1,
          Math.max(
            0,
            (startWeight.weightKg - latestWeight.weightKg) /
              (startWeight.weightKg - targetWeight),
          ),
        )
      : 0;

  const weightChart = useMemo(
    () =>
      [...data.measurements]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((m) => ({
          label: format(new Date(m.date), 'MMM d'),
          value: m.weightKg,
        })),
    [data.measurements],
  );

  const calorieHistory = useMemo(() => {
    const keys = lastNDateKeys(7);
    return keys.map((key) => {
      const dayTotal = sumFoodEntries(data.foodEntries.filter((e) => e.date === key));
      return {
        label: format(new Date(key), 'EEE'),
        value: dayTotal.calories || 0,
      };
    });
  }, [data.foodEntries]);

  const workoutFreq = useMemo(() => {
    const keys = lastNDateKeys(7);
    return keys.map((key) => ({
      label: format(new Date(key), 'EEE'),
      value: data.workouts.filter((w) => w.status === 'completed' && w.date === key).length,
    }));
  }, [data.workouts]);

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 500);
      }}
    >
      <View style={styles.greetingBlock}>
        <Text style={styles.brand}>Fitness Hub</Text>
        <Text style={styles.greeting}>
          {greetingForNow()}, {data.profile.displayName}
        </Text>
        <Text style={styles.dateLine}>{format(new Date(), 'EEEE, MMMM d')}</Text>
      </View>

      <Card style={styles.block}>
        <View style={styles.calorieRow}>
          <ProgressRing
            progress={Math.min(totals.calories / Math.max(data.goals.dailyCalories, 1), 1)}
            label="Calories"
            value={`${totals.calories}`}
            sublabel={`of ${data.goals.dailyCalories} kcal`}
            overTarget={overTarget}
          />
          <View style={styles.calorieStats}>
            <Stat
              label="Remaining"
              value={`${remaining.calories} kcal`}
              emphasize={!overTarget}
              warn={overTarget}
            />
            <Stat label="Consumed" value={`${caloriePct}%`} />
            <Stat label="Target" value={`${data.goals.dailyCalories}`} />
          </View>
        </View>
        {overTarget ? (
          <Text style={styles.overNote}>You are over today's calorie target — that's okay.</Text>
        ) : null}
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Macros" />
        <View style={styles.macroStack}>
          <MacroBar
            label="Protein"
            consumed={totals.proteinG}
            target={data.goals.proteinG}
            color={colors.protein}
          />
          <MacroBar
            label="Carbs"
            consumed={totals.carbsG}
            target={data.goals.carbsG}
            color={colors.carbs}
          />
          <MacroBar
            label="Fat"
            consumed={totals.fatG}
            target={data.goals.fatG}
            color={colors.fat}
          />
        </View>
      </Card>

      <Card style={styles.block}>
        <SectionHeader
          title="Workouts"
          actionLabel="See all"
          onAction={() => router.push('/(tabs)/workouts')}
        />
        <View style={styles.statGrid}>
          <MiniStat
            label="This week"
            value={`${completedThisWeek.length}/${data.goals.weeklyWorkouts}`}
          />
          <MiniStat
            label="Last session"
            value={latestWorkout ? `${latestWorkout.durationMin} min` : '—'}
          />
        </View>
        <Text style={styles.muted}>
          {latestWorkout
            ? `Most recent: ${latestWorkout.title}`
            : 'Log your first workout to see progress here.'}
        </Text>
      </Card>

      <Card style={styles.block}>
        <SectionHeader
          title="Body"
          actionLabel="Details"
          onAction={() => router.push('/measurements')}
        />
        <View style={styles.statGrid}>
          <MiniStat label="Current" value={latestWeight ? `${latestWeight.weightKg} kg` : '—'} />
          <MiniStat label="Target" value={`${targetWeight} kg`} />
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${weightProgress * 100}%` }]} />
        </View>
        <Text style={styles.muted}>
          {startWeight && latestWeight
            ? `${(latestWeight.weightKg - startWeight.weightKg).toFixed(1)} kg since start`
            : 'Record weight to track trend'}
        </Text>
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Weight trend" />
        <LineChart data={weightChart} formatValue={(v) => `${v.toFixed(1)} kg`} />
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Weekly calories" />
        <LineChart data={calorieHistory} color={colors.warning} formatValue={(v) => `${v}`} />
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Workout frequency" />
        <LineChart data={workoutFreq} color={colors.workout} formatValue={(v) => `${v}`} />
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Quick actions" />
        <View style={styles.actions}>
          <QuickAction icon="restaurant-outline" label="Add food" onPress={() => router.push('/food/add')} />
          <QuickAction
            icon="barbell-outline"
            label="Log workout"
            color={colors.workout}
            onPress={() => router.push('/workout/log')}
          />
          <QuickAction
            icon="scale-outline"
            label="Weight"
            color={colors.measure}
            onPress={() => router.push('/measurements')}
          />
          <QuickAction
            icon="book-outline"
            label="Diary"
            color={colors.diary}
            onPress={() => router.push('/diary')}
          />
          <QuickAction
            icon="calendar-outline"
            label="Calendar"
            color={colors.calendar}
            onPress={() => router.push('/(tabs)/calendar')}
          />
        </View>
      </Card>
    </Screen>
  );
}

function Stat({
  label,
  value,
  emphasize,
  warn,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  warn?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text
        style={[
          styles.statValue,
          emphasize && { color: colors.primary },
          warn && { color: colors.warning },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniStat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.miniValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  greetingBlock: {
    marginBottom: spacing.xl,
    paddingTop: spacing.sm,
  },
  brand: {
    ...typography.label,
    color: colors.primary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  greeting: {
    ...typography.hero,
    color: colors.text,
  },
  dateLine: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
  block: {
    marginBottom: spacing.lg,
  },
  calorieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  calorieStats: {
    flex: 1,
    gap: spacing.md,
  },
  overNote: {
    ...typography.caption,
    color: colors.warning,
    marginTop: spacing.md,
  },
  macroStack: {
    gap: spacing.lg,
  },
  statGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  miniStat: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 12,
    padding: spacing.md,
  },
  miniValue: {
    ...typography.subtitle,
    color: colors.text,
    marginTop: 4,
  },
  muted: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.measure,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  stat: {
    gap: 2,
  },
  statLabel: {
    ...typography.micro,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  statValue: {
    ...typography.bodyBold,
    color: colors.text,
  },
});
