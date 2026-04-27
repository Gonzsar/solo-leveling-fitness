import { db } from '../db/schema';

// Returns suggested weight for an exercise based on history.
// Linear progression: +2.5kg per week if all sets last week were complete.
export async function suggestWeight(exerciseId: string, defaultStartKg: number): Promise<number> {
  const sessions = await db.sessions.orderBy('date').reverse().limit(4).toArray();
  if (sessions.length === 0) return defaultStartKg;
  const last = sessions.find((s) => s.exercises.some((e) => e.exerciseId === exerciseId));
  if (!last) return defaultStartKg;
  const exLog = last.exercises.find((e) => e.exerciseId === exerciseId)!;
  const allComplete = exLog.sets.every((s) => s.completed);
  const lastWeight = exLog.sets[0]?.weight ?? defaultStartKg;
  return allComplete ? lastWeight + 2.5 : lastWeight;
}

// Determine which workout day for a given date (Mon=Forjar Acero, Wed=Pilares, Fri=Caza)
export function workoutDayName(date: Date): 'Forjar Acero' | 'Pilares de Titán' | 'Caza al Reloj' | null {
  const dow = date.getDay(); // 0=Sun, 1=Mon...
  if (dow === 1) return 'Forjar Acero';
  if (dow === 3) return 'Pilares de Titán';
  if (dow === 5) return 'Caza al Reloj';
  return null;
}

export const WEEKLY_STEP_TARGETS = [
  { weekRange: [1, 2], steps: 5000 },
  { weekRange: [3, 4], steps: 6000 },
  { weekRange: [5, 6], steps: 7000 },
  { weekRange: [7, 8], steps: 8000 },
  { weekRange: [9, 12], steps: 9000 },
  { weekRange: [13, 999], steps: 10000 },
];

export function stepGoalForWeek(weekNumber: number): number {
  for (const tier of WEEKLY_STEP_TARGETS) {
    if (weekNumber >= tier.weekRange[0] && weekNumber <= tier.weekRange[1]) return tier.steps;
  }
  return 10000;
}
