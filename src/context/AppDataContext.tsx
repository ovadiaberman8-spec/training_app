import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { seedData } from '@/src/data/seed';
import { toDateKey } from '@/src/lib/dates';
import { scaleFoodNutrition } from '@/src/lib/nutrition';
import type {
  AppData,
  BodyMeasurement,
  DiaryEntry,
  FoodEntry,
  FoodItem,
  Goals,
  MealType,
  Profile,
  Workout,
} from '@/src/types/models';

const STORAGE_KEY = 'fitness-hub/mock-data/v1';

type AppDataContextValue = {
  data: AppData;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateGoals: (patch: Partial<Goals>) => void;
  addFoodEntry: (input: {
    food: FoodItem;
    meal: MealType;
    date: string;
    quantity: number;
  }) => void;
  deleteFoodEntry: (id: string) => void;
  addCustomFood: (food: Omit<FoodItem, 'id' | 'isCustom'>) => FoodItem;
  addWorkout: (workout: Omit<Workout, 'id'>) => void;
  deleteWorkout: (id: string) => void;
  addMeasurement: (measurement: Omit<BodyMeasurement, 'id'>) => void;
  upsertDiaryEntry: (entry: Omit<DiaryEntry, 'id'> & { id?: string }) => void;
  resetDemoData: () => void;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(seedData);
  const [hydrated, setHydrated] = useState(false);
  const [selectedDate, setSelectedDate] = useState(toDateKey());

  useEffect(() => {
    let cancelled = false;

    const finish = () => {
      if (!cancelled) setHydrated(true);
    };

    // Never block the UI on storage — web SSR/hydration can hang otherwise.
    const timeout = setTimeout(finish, 300);

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!cancelled && raw) {
          setData(JSON.parse(raw) as AppData);
        }
      } catch {
        // Keep seed data on read failure.
      } finally {
        clearTimeout(timeout);
        finish();
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => undefined);
  }, [data, hydrated]);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const updateGoals = useCallback((patch: Partial<Goals>) => {
    setData((prev) => ({ ...prev, goals: { ...prev.goals, ...patch } }));
  }, []);

  const addFoodEntry = useCallback(
    (input: { food: FoodItem; meal: MealType; date: string; quantity: number }) => {
      const scaled = scaleFoodNutrition(input.food, input.quantity);
      const entry: FoodEntry = {
        id: createId('fe'),
        foodId: input.food.id,
        name: input.food.name,
        meal: input.meal,
        date: input.date,
        quantity: input.quantity,
        unit: input.food.servingUnit,
        ...scaled,
      };
      setData((prev) => ({ ...prev, foodEntries: [entry, ...prev.foodEntries] }));
    },
    [],
  );

  const deleteFoodEntry = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      foodEntries: prev.foodEntries.filter((e) => e.id !== id),
    }));
  }, []);

  const addCustomFood = useCallback((food: Omit<FoodItem, 'id' | 'isCustom'>) => {
    const created: FoodItem = { ...food, id: createId('food'), isCustom: true };
    setData((prev) => ({ ...prev, foods: [created, ...prev.foods] }));
    return created;
  }, []);

  const addWorkout = useCallback((workout: Omit<Workout, 'id'>) => {
    const created: Workout = { ...workout, id: createId('w') };
    setData((prev) => ({ ...prev, workouts: [created, ...prev.workouts] }));
  }, []);

  const deleteWorkout = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== id),
    }));
  }, []);

  const addMeasurement = useCallback((measurement: Omit<BodyMeasurement, 'id'>) => {
    const created: BodyMeasurement = { ...measurement, id: createId('m') };
    setData((prev) => {
      const withoutSameDay = prev.measurements.filter((m) => m.date !== measurement.date);
      return {
        ...prev,
        measurements: [created, ...withoutSameDay].sort((a, b) => b.date.localeCompare(a.date)),
        profile: { ...prev.profile, weightKg: measurement.weightKg },
      };
    });
  }, []);

  const upsertDiaryEntry = useCallback((entry: Omit<DiaryEntry, 'id'> & { id?: string }) => {
    setData((prev) => {
      const existing = prev.diaryEntries.find((d) => d.date === entry.date);
      if (existing) {
        return {
          ...prev,
          diaryEntries: prev.diaryEntries.map((d) =>
            d.date === entry.date ? { ...d, ...entry, id: d.id } : d,
          ),
        };
      }
      return {
        ...prev,
        diaryEntries: [{ ...entry, id: entry.id ?? createId('d') }, ...prev.diaryEntries],
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    setData(seedData);
  }, []);

  const value = useMemo(
    () => ({
      data,
      selectedDate: selectedDate || toDateKey(),
      setSelectedDate,
      updateProfile,
      updateGoals,
      addFoodEntry,
      deleteFoodEntry,
      addCustomFood,
      addWorkout,
      deleteWorkout,
      addMeasurement,
      upsertDiaryEntry,
      resetDemoData,
    }),
    [
      data,
      selectedDate,
      updateProfile,
      updateGoals,
      addFoodEntry,
      deleteFoodEntry,
      addCustomFood,
      addWorkout,
      deleteWorkout,
      addMeasurement,
      upsertDiaryEntry,
      resetDemoData,
    ],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
