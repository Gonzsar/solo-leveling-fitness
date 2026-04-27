export type PlannedSet = { reps: string; weightKg: number };
export type PlannedExercise = {
  exerciseId: string;
  sets: number;
  setSpec: PlannedSet;
};
export type WorkoutDay = {
  id: 'forjar-acero' | 'pilares-titan' | 'caza-reloj';
  name: string;
  weekday: number; // 1=Mon, 3=Wed, 5=Fri
  primaryStat: 'strength' | 'vitality' | 'agility';
  warmupMinutes: number;
  cooldownMinutes: number;
  exercises: PlannedExercise[];
  hasCardio?: { minutes: number; type: 'incline-walk' | 'bike' };
};

export const WORKOUT_PLAN: WorkoutDay[] = [
  {
    id: 'forjar-acero',
    name: 'Forjar Acero',
    weekday: 1,
    primaryStat: 'strength',
    warmupMinutes: 10,
    cooldownMinutes: 8,
    exercises: [
      { exerciseId: 'bench-press-barbell', sets: 4, setSpec: { reps: '8-10', weightKg: 20 } },
      { exerciseId: 'row-barbell', sets: 4, setSpec: { reps: '8-10', weightKg: 30 } },
      { exerciseId: 'ohp-dumbbell', sets: 3, setSpec: { reps: '10', weightKg: 8 } },
      { exerciseId: 'lat-pulldown', sets: 3, setSpec: { reps: '12', weightKg: 30 } },
      { exerciseId: 'bicep-curl-dumbbell', sets: 3, setSpec: { reps: '12', weightKg: 8 } },
      { exerciseId: 'tricep-extension-rope', sets: 3, setSpec: { reps: '12', weightKg: 15 } },
      { exerciseId: 'plank-front', sets: 3, setSpec: { reps: '30s', weightKg: 0 } },
    ],
  },
  {
    id: 'pilares-titan',
    name: 'Pilares de Titán',
    weekday: 3,
    primaryStat: 'vitality',
    warmupMinutes: 10,
    cooldownMinutes: 8,
    exercises: [
      { exerciseId: 'squat-barbell', sets: 4, setSpec: { reps: '8-10', weightKg: 20 } },
      { exerciseId: 'deadlift-rdl', sets: 4, setSpec: { reps: '8-10', weightKg: 40 } },
      { exerciseId: 'leg-press', sets: 3, setSpec: { reps: '12', weightKg: 60 } },
      { exerciseId: 'leg-curl', sets: 3, setSpec: { reps: '12', weightKg: 20 } },
      { exerciseId: 'hip-thrust', sets: 3, setSpec: { reps: '12', weightKg: 30 } },
      { exerciseId: 'calf-raise-standing', sets: 4, setSpec: { reps: '15', weightKg: 30 } },
      { exerciseId: 'crunch-decline', sets: 3, setSpec: { reps: '15', weightKg: 0 } },
    ],
  },
  {
    id: 'caza-reloj',
    name: 'Caza al Reloj',
    weekday: 5,
    primaryStat: 'agility',
    warmupMinutes: 10,
    cooldownMinutes: 5,
    exercises: [
      { exerciseId: 'incline-press-dumbbell', sets: 3, setSpec: { reps: '10', weightKg: 8 } },
      { exerciseId: 'single-arm-row', sets: 3, setSpec: { reps: '10/lado', weightKg: 12 } },
      { exerciseId: 'squat-goblet', sets: 3, setSpec: { reps: '12', weightKg: 12 } },
      { exerciseId: 'lateral-raises', sets: 3, setSpec: { reps: '12', weightKg: 5 } },
      { exerciseId: 'face-pulls', sets: 3, setSpec: { reps: '15', weightKg: 15 } },
      { exerciseId: 'hammer-curl', sets: 2, setSpec: { reps: '12', weightKg: 8 } },
    ],
    hasCardio: { minutes: 18, type: 'incline-walk' },
  },
];

export function getTodaysWorkout(): WorkoutDay | null {
  const dow = new Date().getDay();
  return WORKOUT_PLAN.find((w) => w.weekday === dow) ?? null;
}
