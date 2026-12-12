import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { useAppData } from '@/src/context/AppDataContext';
import { formatDisplayDate, toDateKey } from '@/src/lib/dates';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import type { WorkoutCategory, WorkoutStatus } from '@/src/types/models';

const CATEGORIES: { key: WorkoutCategory; label: string }[] = [
  { key: 'crossfit', label: 'CrossFit' },
  { key: 'strength', label: 'Strength' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'functional', label: 'Functional' },
  { key: 'other', label: 'Other' },
];

export function LogWorkoutScreen() {
  const router = useRouter();
  const { addWorkout, selectedDate } = useAppData();
  const date = selectedDate || toDateKey();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WorkoutCategory>('strength');
  const [status, setStatus] = useState<WorkoutStatus>('completed');
  const [duration, setDuration] = useState('45');
  const [notes, setNotes] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseDetail, setExerciseDetail] = useState('');

  const save = () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Give this workout a name.');
      return;
    }
    const durationMin = Number(duration) || 0;
    addWorkout({
      title: title.trim(),
      date,
      category,
      status,
      durationMin,
      notes: notes.trim() || undefined,
      exercises: exerciseName.trim()
        ? [
            {
              id: `ex-${Date.now()}`,
              name: exerciseName.trim(),
              kind:
                category === 'cardio'
                  ? 'cardio'
                  : category === 'crossfit'
                    ? 'crossfit'
                    : category === 'strength'
                      ? 'strength'
                      : 'other',
              detail: exerciseDetail.trim() || 'Logged',
            },
          ]
        : [],
    });
    router.back();
  };

  return (
    <Screen title="Log workout" subtitle={formatDisplayDate(date)}>
      <Card style={styles.block}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Upper Strength"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Status</Text>
        <View style={styles.row}>
          {(['completed', 'scheduled'] as WorkoutStatus[]).map((s) => (
            <Pressable
              key={s}
              onPress={() => setStatus(s)}
              style={[styles.chip, status === s && styles.chipActive]}
            >
              <Text style={[styles.chipText, status === s && styles.chipTextActive]}>
                {s === 'completed' ? 'Completed' : 'Scheduled'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Category</Text>
        <View style={styles.row}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.key}
              onPress={() => setCategory(c.key)}
              style={[styles.chip, category === c.key && styles.chipActive]}
            >
              <Text style={[styles.chipText, category === c.key && styles.chipTextActive]}>
                {c.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Duration (minutes)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={duration}
          onChangeText={setDuration}
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Exercise (optional)</Text>
        <TextInput
          style={styles.input}
          value={exerciseName}
          onChangeText={setExerciseName}
          placeholder="Exercise name"
          placeholderTextColor={colors.textMuted}
        />
        <TextInput
          style={styles.input}
          value={exerciseDetail}
          onChangeText={setExerciseDetail}
          placeholder="e.g. 4×8 @ 70 kg or AMRAP 12"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>Notes</Text>
        <TextInput
          style={[styles.input, styles.area]}
          multiline
          value={notes}
          onChangeText={setNotes}
          placeholder="How did it feel?"
          placeholderTextColor={colors.textMuted}
        />
      </Card>

      <Button title="Save workout" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.lg },
  label: {
    ...typography.label,
    color: colors.textMuted,
    marginBottom: 6,
    marginTop: spacing.sm,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    ...typography.body,
    marginBottom: spacing.sm,
  },
  area: { minHeight: 90, textAlignVertical: 'top' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { ...typography.caption, color: colors.textSecondary },
  chipTextActive: { color: colors.textInverse, fontWeight: '700' },
});
