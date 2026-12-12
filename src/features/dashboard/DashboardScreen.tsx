import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format, parseISO } from 'date-fns';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { MacroTiles } from '@/src/components/ui/MacroTiles';
import { ProgressRing } from '@/src/components/ui/ProgressRing';
import { Screen } from '@/src/components/ui/Screen';
import { WeekStrip } from '@/src/components/ui/WeekStrip';
import { useAppData } from '@/src/context/AppDataContext';
import { shiftDateKey, toDateKey } from '@/src/lib/dates';
import { remainingNutrition, sumFoodEntries } from '@/src/lib/nutrition';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

const MEAL_EMOJI: Record<string, string> = {
  breakfast: '🥣',
  lunch: '🥗',
  dinner: '🍽️',
  snacks: '🍎',
};

export function DashboardScreen() {
  const router = useRouter();
  const { data, selectedDate, setSelectedDate } = useAppData();
  const [refreshing, setRefreshing] = useState(false);
  const date = selectedDate || toDateKey();
  const dateObj = parseISO(date);

  const dayEntries = useMemo(
    () => data.foodEntries.filter((e) => e.date === date),
    [data.foodEntries, date],
  );
  const totals = sumFoodEntries(dayEntries);
  const remaining = remainingNutrition(totals, data.goals);
  const overTarget = totals.calories > data.goals.dailyCalories;
  const consumedProgress = totals.calories / Math.max(data.goals.dailyCalories, 1);

  const recentMeals = dayEntries.slice(0, 6);

  return (
    <Screen
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 400);
      }}
    >
      <View style={styles.dateHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.dateTitle}>{format(dateObj, 'MMM d, yyyy')}</Text>
          <Text style={styles.weekday}>{format(dateObj, 'EEEE')}</Text>
        </View>
        <View style={styles.dateActions}>
          <RoundIcon
            icon="chevron-back"
            onPress={() => setSelectedDate(shiftDateKey(date, -1))}
          />
          <RoundIcon
            icon="chevron-forward"
            onPress={() => setSelectedDate(shiftDateKey(date, 1))}
          />
        </View>
      </View>

      <WeekStrip selectedDate={date} onSelect={setSelectedDate} />

      <Card style={styles.block}>
        <ProgressRing
          progress={Math.min(consumedProgress, 1)}
          value={
            overTarget
              ? `${Math.abs(remaining.calories)} kcal`
              : `${Math.max(remaining.calories, 0)} kcal`
          }
          valueHint={overTarget ? 'over target' : 'remaining'}
          footer={`${totals.calories}/${data.goals.dailyCalories} kcal`}
          overTarget={overTarget}
        />
      </Card>

      <View style={styles.block}>
        <MacroTiles
          items={[
            {
              label: 'Protein',
              valueLabel: `${totals.proteinG}g`,
              progress: totals.proteinG / Math.max(data.goals.proteinG, 1),
            },
            {
              label: 'Carbs',
              valueLabel: `${totals.carbsG}g`,
              progress: totals.carbsG / Math.max(data.goals.carbsG, 1),
            },
            {
              label: 'Fat',
              valueLabel: `${totals.fatG}g`,
              progress: totals.fatG / Math.max(data.goals.fatG, 1),
            },
          ]}
        />
      </View>

      <View style={styles.sectionHead}>
        <View style={styles.sectionIcon}>
          <Ionicons name="restaurant" size={16} color={colors.primaryDark} />
        </View>
        <Text style={styles.sectionTitle}>Recent Meals</Text>
        <Pressable onPress={() => router.push('/(tabs)/nutrition')}>
          <Text style={styles.sectionAction}>See all</Text>
        </Pressable>
      </View>

      {recentMeals.length === 0 ? (
        <Card style={styles.block}>
          <Text style={styles.empty}>No meals logged for this day yet.</Text>
          <Pressable style={styles.addMealBtn} onPress={() => router.push('/food/add')}>
            <Text style={styles.addMealText}>Add food</Text>
          </Pressable>
        </Card>
      ) : (
        recentMeals.map((meal) => (
          <Pressable
            key={meal.id}
            style={styles.mealCard}
            onPress={() => router.push('/(tabs)/nutrition')}
          >
            <View style={styles.mealThumb}>
              <Text style={styles.mealEmoji}>{MEAL_EMOJI[meal.meal] ?? '🍱'}</Text>
            </View>
            <View style={styles.mealBody}>
              <View style={styles.mealTop}>
                <Text style={styles.mealName} numberOfLines={1}>
                  {meal.name}
                </Text>
                <Text style={styles.mealKcal}>{meal.calories} kcal</Text>
              </View>
              <Text style={styles.mealMeta}>
                {meal.meal} · {meal.quantity}
                {meal.unit}
              </Text>
              <Text style={styles.mealMacros}>
                P {meal.proteinG}g · C {meal.carbsG}g · F {meal.fatG}g
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        ))
      )}

      <View style={styles.quickRow}>
        <QuickChip
          label="Workout"
          icon="barbell-outline"
          onPress={() => router.push('/workout/log')}
        />
        <QuickChip label="Weight" icon="scale-outline" onPress={() => router.push('/measurements')} />
        <QuickChip label="Diary" icon="book-outline" onPress={() => router.push('/diary')} />
        <QuickChip
          label="Calendar"
          icon="calendar-outline"
          onPress={() => router.push('/(tabs)/calendar')}
        />
      </View>
    </Screen>
  );
}

function RoundIcon({
  icon,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.roundBtn}>
      <Ionicons name={icon} size={18} color={colors.primaryDark} />
    </Pressable>
  );
}

function QuickChip({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.chip}>
      <Ionicons name={icon} size={16} color={colors.primaryDark} />
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  dateTitle: {
    ...typography.title,
    color: colors.text,
  },
  weekday: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  dateActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  roundBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  block: {
    marginBottom: spacing.lg,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.text,
    flex: 1,
  },
  sectionAction: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  empty: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  addMealBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  addMealText: {
    ...typography.caption,
    color: colors.textInverse,
    fontWeight: '700',
  },
  mealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  mealThumb: {
    width: 52,
    height: 52,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealEmoji: {
    fontSize: 24,
  },
  mealBody: {
    flex: 1,
  },
  mealTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  mealName: {
    ...typography.bodyBold,
    color: colors.text,
    flex: 1,
  },
  mealKcal: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  mealMeta: {
    ...typography.micro,
    color: colors.textMuted,
    marginTop: 2,
    textTransform: 'capitalize',
  },
  mealMacros: {
    ...typography.micro,
    color: colors.textSecondary,
    marginTop: 4,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipText: {
    ...typography.micro,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
