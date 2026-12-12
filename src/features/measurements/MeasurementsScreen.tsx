import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { LineChart } from '@/src/components/charts/LineChart';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { SectionHeader } from '@/src/components/ui/SectionHeader';
import { useAppData } from '@/src/context/AppDataContext';
import { formatDisplayDate, toDateKey } from '@/src/lib/dates';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import { format } from 'date-fns';

export function MeasurementsScreen() {
  const { data, addMeasurement, selectedDate } = useAppData();
  const date = selectedDate || toDateKey();
  const [weight, setWeight] = useState(String(data.profile.weightKg ?? ''));
  const [waist, setWaist] = useState('');
  const [bodyFat, setBodyFat] = useState('');

  const chart = [...data.measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({ label: format(new Date(m.date), 'MMM d'), value: m.weightKg }));

  const save = () => {
    const weightKg = Number(weight);
    if (!weightKg || weightKg < 30 || weightKg > 300) {
      Alert.alert('Invalid weight', 'Enter a realistic weight in kilograms.');
      return;
    }
    addMeasurement({
      date,
      weightKg,
      waistCm: waist ? Number(waist) : undefined,
      bodyFatPct: bodyFat ? Number(bodyFat) : undefined,
    });
    Alert.alert('Saved', `Weight recorded for ${formatDisplayDate(date)}.`);
    setWaist('');
    setBodyFat('');
  };

  return (
    <Screen title="Measurements" subtitle={`Logging for ${formatDisplayDate(date)}`}>
      <Card style={styles.block}>
        <SectionHeader title="Record weight" />
        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={weight}
          onChangeText={setWeight}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.label}>Waist (cm, optional)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={waist}
          onChangeText={setWaist}
          placeholder="e.g. 84"
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.label}>Body fat % (optional)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={bodyFat}
          onChangeText={setBodyFat}
          placeholder="e.g. 18"
          placeholderTextColor={colors.textMuted}
        />
        <Button title="Save measurement" onPress={save} />
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Weight history" />
        <LineChart data={chart} color={colors.measure} formatValue={(v) => `${v.toFixed(1)}`} />
      </Card>

      <Card style={styles.block}>
        <SectionHeader title="Recent" />
        {data.measurements.slice(0, 8).map((m) => (
          <View key={m.id} style={styles.row}>
            <Text style={styles.rowDate}>{formatDisplayDate(m.date)}</Text>
            <Text style={styles.rowValue}>{m.weightKg} kg</Text>
          </View>
        ))}
      </Card>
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  rowDate: { ...typography.caption, color: colors.textSecondary },
  rowValue: { ...typography.bodyBold, color: colors.text },
});
