import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useAppData } from '@/src/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

export function ProfileScreen() {
  const router = useRouter();
  const { data, updateProfile, updateGoals, resetDemoData } = useAppData();
  const [name, setName] = useState(data.profile.displayName);
  const [height, setHeight] = useState(String(data.profile.heightCm ?? ''));
  const [calories, setCalories] = useState(String(data.goals.dailyCalories));
  const [protein, setProtein] = useState(String(data.goals.proteinG));
  const [carbs, setCarbs] = useState(String(data.goals.carbsG));
  const [fat, setFat] = useState(String(data.goals.fatG));
  const [targetWeight, setTargetWeight] = useState(String(data.goals.targetWeightKg));
  const [weeklyWorkouts, setWeeklyWorkouts] = useState(String(data.goals.weeklyWorkouts));

  const save = () => {
    updateProfile({
      displayName: name.trim() || data.profile.displayName,
      heightCm: height ? Number(height) : undefined,
    });
    updateGoals({
      dailyCalories: Number(calories) || data.goals.dailyCalories,
      proteinG: Number(protein) || data.goals.proteinG,
      carbsG: Number(carbs) || data.goals.carbsG,
      fatG: Number(fat) || data.goals.fatG,
      targetWeightKg: Number(targetWeight) || data.goals.targetWeightKg,
      weeklyWorkouts: Number(weeklyWorkouts) || data.goals.weeklyWorkouts,
    });
    Alert.alert('Saved', 'Profile and goals updated (local mock data).');
  };

  return (
    <Screen title="Profile" subtitle="Metric units · demo account">
      <Card style={styles.block}>
        <SectionHeader title="Personal" />
        <Field label="Display name" value={name} onChangeText={setName} />
        <Field label="Email" value={data.profile.email} editable={false} />
        <Field
          label="Height (cm)"
          value={height}
          onChangeText={setHeight}
          keyboardType="decimal-pad"
        />
        <Text style={styles.meta}>
          Activity: {data.profile.activityLevel.replace('_', ' ')} · Goal:{' '}
          {data.profile.primaryGoal.replace('_', ' ')}
        </Text>
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Daily targets" />
        <Field label="Calories" value={calories} onChangeText={setCalories} keyboardType="number-pad" />
        <Field label="Protein (g)" value={protein} onChangeText={setProtein} keyboardType="number-pad" />
        <Field label="Carbs (g)" value={carbs} onChangeText={setCarbs} keyboardType="number-pad" />
        <Field label="Fat (g)" value={fat} onChangeText={setFat} keyboardType="number-pad" />
        <Field
          label="Target weight (kg)"
          value={targetWeight}
          onChangeText={setTargetWeight}
          keyboardType="decimal-pad"
        />
        <Field
          label="Weekly workouts"
          value={weeklyWorkouts}
          onChangeText={setWeeklyWorkouts}
          keyboardType="number-pad"
        />
      </Card>

      <Button title="Save changes" onPress={save} />

      <View style={styles.links}>
        <LinkRow label="Body measurements" onPress={() => router.push('/measurements')} />
        <LinkRow label="Goals overview" onPress={() => router.push('/goals')} />
        <LinkRow label="Diary" onPress={() => router.push('/diary')} />
      </View>

      <Button
        title="Reset demo data"
        variant="ghost"
        onPress={() =>
          Alert.alert('Reset demo data?', 'This restores the original sample dataset.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Reset', style: 'destructive', onPress: resetDemoData },
          ])
        }
      />
      <Text style={styles.note}>
        Milestone 1 uses local mock data. Supabase auth and sync come in Milestone 2.
      </Text>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
  keyboardType,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText?: (t: string) => void;
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad';
  editable?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.input, !editable && styles.inputDisabled]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        editable={editable}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

function LinkRow({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.linkRow} onPress={onPress}>
      <Text style={styles.linkText}>{label}</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.lg },
  field: { marginBottom: spacing.md },
  fieldLabel: {
    ...typography.label,
    color: colors.textMuted,
    marginBottom: 6,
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
  },
  inputDisabled: {
    opacity: 0.7,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  links: {
    marginVertical: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  linkText: {
    ...typography.bodyBold,
    color: colors.text,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
  note: {
    ...typography.micro,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
});
