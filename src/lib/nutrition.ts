import type { FoodEntry, Goals } from '@/src/types/models';

export interface DayNutritionTotals {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function sumFoodEntries(entries: FoodEntry[]): DayNutritionTotals {
  const totals = entries.reduce(
    (acc, entry) => {
      acc.calories += entry.calories;
      acc.proteinG += entry.proteinG;
      acc.carbsG += entry.carbsG;
      acc.fatG += entry.fatG;
      return acc;
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  );

  return {
    calories: Math.round(totals.calories),
    proteinG: round1(totals.proteinG),
    carbsG: round1(totals.carbsG),
    fatG: round1(totals.fatG),
  };
}

export function remainingNutrition(totals: DayNutritionTotals, goals: Goals) {
  return {
    calories: goals.dailyCalories - totals.calories,
    proteinG: round1(goals.proteinG - totals.proteinG),
    carbsG: round1(goals.carbsG - totals.carbsG),
    fatG: round1(goals.fatG - totals.fatG),
  };
}

export function adherencePercent(consumed: number, target: number): number {
  if (target <= 0) return 0;
  return Math.round((consumed / target) * 100);
}

export function scaleFoodNutrition(
  perServing: { calories: number; proteinG: number; carbsG: number; fatG: number; servingQty: number },
  quantity: number,
) {
  const factor = perServing.servingQty > 0 ? quantity / perServing.servingQty : 0;
  return {
    calories: Math.round(perServing.calories * factor),
    proteinG: round1(perServing.proteinG * factor),
    carbsG: round1(perServing.carbsG * factor),
    fatG: round1(perServing.fatG * factor),
  };
}
