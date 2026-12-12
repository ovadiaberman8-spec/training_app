import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/src/components/ui/Card';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useAppData } from '@/src/context/AppDataContext';
import { formatDisplayDate, weekDateKeys } from '@/src/lib/dates';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import type { WorkoutCategory } from '@/src/types/models';

const CATEGORY_LABEL: Record<WorkoutCategory, string> = {
  crossfit: 'CrossFit',
  strength: 'Strength',
  cardio: 'Cardio',
  functional: 'Functional',
  other: 'Other',
};

export function WorkoutsScreen() {
  const router = useRouter();
  const { data, deleteWorkout } = useAppData();
  const week = weekDateKeys();

  const completed = useMemo(
    () =>
      [...data.workouts]
        .filter((w) => w.status === 'completed')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.workouts],
  );
  const scheduled = useMemo(
    () =>
      [...data.workouts]
        .filter((w) => w.status === 'scheduled')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data.workouts],
  );
  const weekCount = completed.filter((w) => week.includes(w.date)).length;

  return (
    <Screen
      title="Workouts"
      subtitle={`${weekCount} completed this week · target ${data.goals.weeklyWorkouts}`}
      right={
        <Pressable style={styles.addBtn} onPress={() => router.push('/workout/log')}>
          <Text style={styles.addBtnText}>+ Log</Text>
        </Pressable>
      }
    >
      <Card style={styles.block}>
        <SectionHeader title="Upcoming" />
        {scheduled.length === 0 ? (
          <Text style={styles.muted}>No scheduled workouts</Text>
        ) : (
          scheduled.map((w) => (
            <WorkoutRow
              key={w.id}
              title={w.title}
              meta={`${formatDisplayDate(w.date)}${w.startTime ? ` · ${w.startTime}` : ''} · ${CATEGORY_LABEL[w.category]}`}
              badge="Scheduled"
              badgeColor={colors.calendar}
              onDelete={() => confirmDelete(w.title, () => deleteWorkout(w.id))}
            />
          ))
        )}
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="History" />
        {completed.length === 0 ? (
          <EmptyState
            title="No workouts yet"
            message="Log a session to start building your training history."
            actionLabel="Log workout"
            onAction={() => router.push('/workout/log')}
          />
        ) : (
          completed.map((w) => (
            <WorkoutRow
              key={w.id}
              title={w.title}
              meta={`${formatDisplayDate(w.date)} · ${w.durationMin} min · ${CATEGORY_LABEL[w.category]}`}
              detail={w.exercises.map((e) => `${e.name}: ${e.detail}`).join('\n')}
              badge="Done"
              badgeColor={colors.success}
              onDelete={() => confirmDelete(w.title, () => deleteWorkout(w.id))}
            />
          ))
        )}
      </Card>
    </Screen>
  );
}

function confirmDelete(title: string, onConfirm: () => void) {
  Alert.alert('Delete workout?', title, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}

function WorkoutRow({
  title,
  meta,
  detail,
  badge,
  badgeColor,
  onDelete,
}: {
  title: string;
  meta: string;
  detail?: string;
  badge: string;
  badgeColor: string;
  onDelete: () => void;
}) {
  return (
    <Pressable style={styles.row} onLongPress={onDelete}>
      <View style={{ flex: 1 }}>
        <View style={styles.rowTop}>
          <Text style={styles.title}>{title}</Text>
          <View style={[styles.badge, { backgroundColor: `${badgeColor}22` }]}>
            <Text style={[styles.badgeText, { color: badgeColor }]}>{badge}</Text>
          </View>
        </View>
        <Text style={styles.muted}>{meta}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
    </Pressable>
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
  block: {
    marginBottom: spacing.lg,
  },
  muted: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  row: {
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 4,
  },
  title: {
    ...typography.bodyBold,
    color: colors.text,
    flex: 1,
  },
  badge: {
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    ...typography.micro,
    fontWeight: '700',
  },
  detail: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 6,
    lineHeight: 18,
  },
});
