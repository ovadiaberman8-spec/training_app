import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { Screen } from '@/src/components/ui/Screen';
import { useAppData } from '@/src/context/AppDataContext';
import { formatDisplayDate, toDateKey } from '@/src/lib/dates';
import { scaleFoodNutrition } from '@/src/lib/nutrition';
import { colors, radii, spacing, typography } from '@/src/theme/tokens';
import type { FoodItem, MealType } from '@/src/types/models';

const MEALS: { key: MealType; label: string }[] = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'snacks', label: 'Snacks' },
];

export function AddFoodScreen() {
  const router = useRouter();
  const { data, selectedDate, addFoodEntry, addCustomFood } = useAppData();
  const date = selectedDate || toDateKey();
  const [query, setQuery] = useState('');
  const [meal, setMeal] = useState<MealType>('breakfast');
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [quantity, setQuantity] = useState('');
  const [showCustom, setShowCustom] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customCals, setCustomCals] = useState('');
  const [customP, setCustomP] = useState('');
  const [customC, setCustomC] = useState('');
  const [customF, setCustomF] = useState('');
  const [customQty, setCustomQty] = useState('100');
  const [customUnit, setCustomUnit] = useState('g');

  const foods = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.foods;
    return data.foods.filter((f) => f.name.toLowerCase().includes(q));
  }, [data.foods, query]);

  const preview = selected
    ? scaleFoodNutrition(selected, Number(quantity) || selected.servingQty)
    : null;

  const save = () => {
    if (!selected) {
      Alert.alert('Select a food', 'Choose a food from the list first.');
      return;
    }
    const qty = Number(quantity) || selected.servingQty;
    if (qty <= 0) {
      Alert.alert('Invalid quantity', 'Quantity must be greater than zero.');
      return;
    }
    addFoodEntry({ food: selected, meal, date, quantity: qty });
    router.back();
  };

  const createCustom = () => {
    if (!customName.trim()) {
      Alert.alert('Name required');
      return;
    }
    const food = addCustomFood({
      name: customName.trim(),
      calories: Number(customCals) || 0,
      proteinG: Number(customP) || 0,
      carbsG: Number(customC) || 0,
      fatG: Number(customF) || 0,
      servingQty: Number(customQty) || 100,
      servingUnit: customUnit || 'g',
    });
    setSelected(food);
    setQuantity(String(food.servingQty));
    setShowCustom(false);
    setQuery(food.name);
  };

  return (
    <Screen title="Add food" subtitle={formatDisplayDate(date)}>
      <Card style={styles.block}>
        <Text style={styles.label}>Meal</Text>
        <View style={styles.mealRow}>
          {MEALS.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => setMeal(m.key)}
              style={[styles.mealChip, meal === m.key && styles.mealActive]}
            >
              <Text style={[styles.mealText, meal === m.key && styles.mealTextActive]}>
                {m.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card style={styles.block}>
        <TextInput
          style={styles.input}
          placeholder="Search foods…"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />
        {foods.slice(0, 8).map((food) => (
          <Pressable
            key={food.id}
            style={[styles.foodRow, selected?.id === food.id && styles.foodSelected]}
            onPress={() => {
              setSelected(food);
              setQuantity(String(food.servingQty));
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.foodName}>
                {food.name}
                {food.isCustom ? ' · custom' : ''}
              </Text>
              <Text style={styles.muted}>
                {food.calories} kcal / {food.servingQty}
                {food.servingUnit}
              </Text>
            </View>
          </Pressable>
        ))}
        <Pressable onPress={() => setShowCustom((v) => !v)}>
          <Text style={styles.link}>{showCustom ? 'Hide custom food' : '+ Create custom food'}</Text>
        </Pressable>
      </Card>

      {showCustom ? (
        <Card style={styles.block}>
          <Text style={styles.label}>Custom food (values you provide)</Text>
          <TextInput style={styles.input} placeholder="Name" value={customName} onChangeText={setCustomName} placeholderTextColor={colors.textMuted} />
          <TextInput style={styles.input} placeholder="Calories" keyboardType="number-pad" value={customCals} onChangeText={setCustomCals} placeholderTextColor={colors.textMuted} />
          <TextInput style={styles.input} placeholder="Protein g" keyboardType="decimal-pad" value={customP} onChangeText={setCustomP} placeholderTextColor={colors.textMuted} />
          <TextInput style={styles.input} placeholder="Carbs g" keyboardType="decimal-pad" value={customC} onChangeText={setCustomC} placeholderTextColor={colors.textMuted} />
          <TextInput style={styles.input} placeholder="Fat g" keyboardType="decimal-pad" value={customF} onChangeText={setCustomF} placeholderTextColor={colors.textMuted} />
          <View style={styles.row2}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Serving qty" keyboardType="decimal-pad" value={customQty} onChangeText={setCustomQty} placeholderTextColor={colors.textMuted} />
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Unit" value={customUnit} onChangeText={setCustomUnit} placeholderTextColor={colors.textMuted} />
          </View>
          <Button title="Add to catalog" variant="secondary" onPress={createCustom} />
        </Card>
      ) : null}

      {selected ? (
        <Card style={styles.block}>
          <Text style={styles.label}>Quantity ({selected.servingUnit})</Text>
          <TextInput
            style={styles.input}
            keyboardType="decimal-pad"
            value={quantity}
            onChangeText={setQuantity}
            placeholderTextColor={colors.textMuted}
          />
          {preview ? (
            <Text style={styles.preview}>
              ≈ {preview.calories} kcal · P {preview.proteinG} · C {preview.carbsG} · F {preview.fatG}
            </Text>
          ) : null}
          <Button title="Add to diary" onPress={save} />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.lg },
  label: {
    ...typography.label,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
  },
  mealRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  mealChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
  },
  mealActive: { backgroundColor: colors.primary },
  mealText: { ...typography.caption, color: colors.textSecondary },
  mealTextActive: { color: colors.textInverse, fontWeight: '700' },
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
  foodRow: {
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  foodSelected: {
    backgroundColor: colors.primarySoft,
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.sm,
  },
  foodName: { ...typography.bodyBold, color: colors.text },
  muted: { ...typography.caption, color: colors.textSecondary },
  link: { ...typography.caption, color: colors.primary, marginTop: spacing.sm },
  row2: { flexDirection: 'row', gap: spacing.sm },
  preview: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
});
