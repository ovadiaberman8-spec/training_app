export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export type WorkoutCategory =
  | 'crossfit'
  | 'strength'
  | 'cardio'
  | 'functional'
  | 'other';

export type WorkoutStatus = 'completed' | 'scheduled';

export type PrimaryGoal =
  | 'fat_loss'
  | 'maintenance'
  | 'muscle_gain'
  | 'general_fitness'
  | 'consistency';

export interface Profile {
  id: string;
  displayName: string;
  email: string;
  dateOfBirth?: string;
  heightCm?: number;
  weightKg?: number;
  sex?: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  primaryGoal: PrimaryGoal;
  units: 'metric' | 'imperial';
}

export interface Goals {
  dailyCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  targetWeightKg: number;
  weeklyWorkouts: number;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  servingQty: number;
  servingUnit: string;
  isCustom?: boolean;
}

export interface FoodEntry {
  id: string;
  foodId: string;
  name: string;
  meal: MealType;
  date: string; // YYYY-MM-DD
  quantity: number;
  unit: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  kind: 'strength' | 'cardio' | 'crossfit' | 'other';
  detail: string;
}

export interface Workout {
  id: string;
  title: string;
  date: string;
  category: WorkoutCategory;
  status: WorkoutStatus;
  durationMin: number;
  notes?: string;
  exercises: WorkoutExercise[];
  startTime?: string;
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weightKg: number;
  bodyFatPct?: number;
  waistCm?: number;
  chestCm?: number;
  hipCm?: number;
}

export interface DiaryEntry {
  id: string;
  date: string;
  notes: string;
  mood: number; // 1-5
  energy: number; // 1-5
  sleepHours?: number;
  sleepQuality?: number; // 1-5
}

export interface AppData {
  profile: Profile;
  goals: Goals;
  foods: FoodItem[];
  foodEntries: FoodEntry[];
  workouts: Workout[];
  measurements: BodyMeasurement[];
  diaryEntries: DiaryEntry[];
}
