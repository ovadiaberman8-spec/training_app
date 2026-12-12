import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { MacroBar } from '@/src/components/ui/MacroBar';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useAppData } from '@/src/context/AppDataContext';
import { formatDisplayDate, shiftDateKey, toDateKey } from '@/src/lib/dates';
import { remainingNutrition, sumFoodEntries } from '@/src/lib/nutrition';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import type { MealType } from '@/src/types/models';

const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

export function NutritionScreen() {
  const router = useRouter();
  const { data, selectedDate, setSelectedDate, deleteFoodEntry } = useAppData();
  const date = selectedDate || toDateKey();

  const dayEntries = useMemo(
    () => data.foodEntries.filter((e) => e.date === date),
    [data.foodEntries, date],
  );
  const totals = sumFoodEntries(dayEntries);
  const remaining = remainingNutrition(totals, data.goals);

  return (
    <Screen
      title="Nutrition"
      subtitle={formatDisplayDate(date)}
      right={
        <Pressable style={styles.addBtn} onPress={() => router.push('/food/add')}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </Pressable>
      }
    >
      <View style={styles.dateNav}>
        <Pressable onPress={() => setSelectedDate(shiftDateKey(date, -1))} style={styles.navBtn}>
          <Text style={styles.navText}>‹</Text>
        </Pressable>
        <Pressable onPress={() => setSelectedDate(toDateKey())}>
          <Text style={styles.todayLink}>{date === toDateKey() ? 'Today' : 'Jump to today'}</Text>
        </Pressable>
        <Pressable onPress={() => setSelectedDate(shiftDateKey(date, 1))} style={styles.navBtn}>
          <Text style={styles.navText}>›</Text>
        </Pressable>
      </View>

      <Card style={styles.block}>
        <Text style={styles.kcalBig}>{totals.calories} kcal</Text>
        <Text style={styles.muted}>
          {remaining.calories >= 0
            ? `${remaining.calories} remaining of ${data.goals.dailyCalories}`
            : `${Math.abs(remaining.calories)} over ${data.goals.dailyCalories} target`}
        </Text>
        <View style={{ height: spacing.lg }} />
        <MacroBar label="Protein" consumed={totals.proteinG} target={data.goals.proteinG} color={colors.protein} />
        <View style={{ height: spacing.md }} />
        <MacroBar label="Carbs" consumed={totals.carbsG} target={data.goals.carbsG} color={colors.carbs} />
        <View style={{ height: spacing.md }} />
        <MacroBar label="Fat" consumed={totals.fatG} target={data.goals.fatG} color={colors.fat} />
      </Card>

      {MEALS.map((meal) => {
        const items = dayEntries.filter((e) => e.meal === meal);
        const mealCals = items.reduce((s, e) => s + e.calories, 0);
        return (
          <Card key={meal} style={styles.block}>
            <SectionHeader
              title={`${MEAL_LABELS[meal]}`}
              actionLabel={items.length ? `${mealCals} kcal` : undefined}
            />
            {items.length === 0 ? (
              <Text style={styles.muted}>No foods logged</Text>
            ) : (
              items.map((item) => (
                <Pressable
                  key={item.id}
                  style={styles.foodRow}
                  onLongPress={() =>
                    Alert.alert('Remove food?', item.name, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => deleteFoodEntry(item.id) },
                    ])
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.foodName}>{item.name}</Text>
                    <Text style={styles.muted}>
                      {item.quantity} {item.unit} · P {item.proteinG} · C {item.carbsG} · F {item.fatG}
                    </Text>
                  </View>
                  <Text style={styles.foodCals}>{item.calories}</Text>
                </Pressable>
              ))
            )}
          </Card>
        );
      })}

      {dayEntries.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          message="Add breakfast, lunch, dinner, or snacks for this day."
          actionLabel="Add food"
          onAction={() => router.push('/food/add')}
        />
      ) : (
        <Text style={styles.hint}>Long-press a food item to delete it.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
  },
  addBtnText: {
    ...typography.caption,
    color: colors.textInverse,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontSize: 22,
    color: colors.text,
  },
  todayLink: {
    ...typography.caption,
    color: colors.primary,
  },
  block: {
    marginBottom: spacing.lg,
  },
  kcalBig: {
    ...typography.title,
    color: colors.text,
  },
  muted: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  foodName: {
    ...typography.bodyBold,
    color: colors.text,
  },
  foodCals: {
    ...typography.bodyBold,
    color: colors.primary,
  },
  hint: {
    ...typography.micro,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
