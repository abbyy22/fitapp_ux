export type RoutineCategory = "cardio" | "strength";

export interface User {
  e: string;
  p: string;
}

export interface FoodEntry {
  n: string;
  k: number;
}

export interface WorkoutHistoryEntry {
  name: string;
  ex: string[];
  sets: number;
  min: number;
  kcal: number;
  day: string;
}

export interface Routine {
  n: string;
  d: string;
  e: string[];
}

export interface FitAppState {
  users: User[];
  me: string | null;
  seen: number;
  food: FoodEntry[];
  water: number;
  weight: number;
  hist: WorkoutHistoryEntry[];
  streak: number;
  notes: string[];
  routines: Record<RoutineCategory, Routine[]>;
}

export interface WorkoutSet {
  kg: number;
  r: number;
  d: number;
  p: number;
}

export interface ActiveExercise {
  n: string;
  sets: WorkoutSet[];
}

export interface ActiveWorkout {
  name: string;
  t0: number;
  ex: ActiveExercise[];
}
