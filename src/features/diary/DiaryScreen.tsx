import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { useAppData } from '@/src/context/AppDataContext';
import { formatLongDate, shiftDateKey, toDateKey } from '@/src/lib/dates';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';

export function DiaryScreen() {
  const { data, selectedDate, setSelectedDate, upsertDiaryEntry } = useAppData();
  const date = selectedDate || toDateKey();
  const existing = data.diaryEntries.find((d) => d.date === date);

  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [mood, setMood] = useState(existing?.mood ?? 3);
  const [energy, setEnergy] = useState(existing?.energy ?? 3);
  const [sleepHours, setSleepHours] = useState(
    existing?.sleepHours != null ? String(existing.sleepHours) : '',
  );
  const [sleepQuality, setSleepQuality] = useState(existing?.sleepQuality ?? 3);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const entry = data.diaryEntries.find((d) => d.date === date);
    setNotes(entry?.notes ?? '');
    setMood(entry?.mood ?? 3);
    setEnergy(entry?.energy ?? 3);
    setSleepHours(entry?.sleepHours != null ? String(entry.sleepHours) : '');
    setSleepQuality(entry?.sleepQuality ?? 3);
    setSaved(false);
  }, [date, data.diaryEntries]);

  const save = () => {
    upsertDiaryEntry({
      date,
      notes: notes.trim(),
      mood,
      energy,
      sleepHours: sleepHours ? Number(sleepHours) : undefined,
      sleepQuality,
    });
    setSaved(true);
  };

  return (
    <Screen title="Diary" subtitle={formatLongDate(date)}>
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
        <Text style={styles.label}>How was your mood?</Text>
        <Rating value={mood} onChange={setMood} />
        <Text style={[styles.label, { marginTop: spacing.lg }]}>Energy level</Text>
        <Rating value={energy} onChange={setEnergy} />
      </Card>

      <Card style={styles.block}>
        <Text style={styles.label}>Sleep hours</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="e.g. 7.5"
          placeholderTextColor={colors.textMuted}
          value={sleepHours}
          onChangeText={setSleepHours}
        />
        <Text style={[styles.label, { marginTop: spacing.lg }]}>Sleep quality</Text>
        <Rating value={sleepQuality} onChange={setSleepQuality} />
      </Card>

      <Card style={styles.block}>
        <Text style={styles.label}>Reflection</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          multiline
          textAlignVertical="top"
          placeholder="Write privately about training, nutrition, or how you feel…"
          placeholderTextColor={colors.textMuted}
          value={notes}
          onChangeText={setNotes}
        />
      </Card>

      <Button title={saved ? 'Saved' : 'Save diary entry'} onPress={save} />
      <Text style={styles.privacy}>Diary entries are private to your account.</Text>
    </Screen>
  );
}

function Rating({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <View style={styles.ratingRow}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable
          key={n}
          onPress={() => onChange(n)}
          style={[styles.ratingChip, value === n && styles.ratingActive]}
        >
          <Text style={[styles.ratingText, value === n && styles.ratingTextActive]}>{n}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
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
  navText: { fontSize: 22, color: colors.text },
  todayLink: { ...typography.caption, color: colors.primary },
  block: { marginBottom: spacing.lg },
  label: {
    ...typography.label,
    color: colors.textMuted,
    marginBottom: spacing.sm,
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
  textArea: {
    minHeight: 140,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ratingChip: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingActive: {
    backgroundColor: colors.primary,
  },
  ratingText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  ratingTextActive: {
    color: colors.textInverse,
  },
  privacy: {
    ...typography.micro,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
