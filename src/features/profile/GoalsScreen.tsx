import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { useAppData } from '@/src/context/AppDataContext';
import { colors, spacing, typography } from '@/src/theme/tokens';

export function GoalsScreen() {
  const router = useRouter();
  const { data } = useAppData();
  const { goals, profile, measurements } = data;
  const latest = measurements[0];
  const start = measurements[measurements.length - 1];

  return (
    <Screen title="Goals" subtitle="Current targets for Phase 1">
      <Card style={styles.block}>
        <Text style={styles.kicker}>Primary focus</Text>
        <Text style={styles.big}>{profile.primaryGoal.replaceAll('_', ' ')}</Text>
        <Text style={styles.muted}>Units: metric · Activity: {profile.activityLevel.replaceAll('_', ' ')}</Text>
      </Card>

      <Card style={styles.block}>
        <GoalRow label="Daily calories" value={`${goals.dailyCalories} kcal`} />
        <GoalRow label="Protein" value={`${goals.proteinG} g`} />
        <GoalRow label="Carbohydrates" value={`${goals.carbsG} g`} />
        <GoalRow label="Fat" value={`${goals.fatG} g`} />
        <GoalRow label="Target weight" value={`${goals.targetWeightKg} kg`} />
        <GoalRow label="Weekly workouts" value={`${goals.weeklyWorkouts}`} />
      </Card>

      <Card style={styles.block}>
        <Text style={styles.section}>Progress snapshot</Text>
        <GoalRow label="Current weight" value={latest ? `${latest.weightKg} kg` : '—'} />
        <GoalRow label="Starting weight" value={start ? `${start.weightKg} kg` : '—'} />
        <GoalRow
          label="To go"
          value={
            latest ? `${(latest.weightKg - goals.targetWeightKg).toFixed(1)} kg` : '—'
          }
        />
      </Card>

      <Button title="Edit in Profile" onPress={() => router.push('/(tabs)/profile')} />
    </Screen>
  );
}

function GoalRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.lg },
  kicker: {
    ...typography.label,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  big: {
    ...typography.title,
    color: colors.text,
    textTransform: 'capitalize',
    marginVertical: 6,
  },
  muted: { ...typography.caption, color: colors.textSecondary },
  section: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  label: { ...typography.body, color: colors.textSecondary },
  value: { ...typography.bodyBold, color: colors.text },
});
