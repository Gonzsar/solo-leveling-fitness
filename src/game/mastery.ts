import { db } from '../db/schema';

export const COMPOUND_LIFTS = ['squat-barbell', 'bench-press-barbell', 'deadlift-rdl', 'row-barbell', 'ohp-dumbbell'];

// Mastery formula: 1 point per set + bonus on PR
const POINTS_PER_SET = 1;
const POINTS_PER_PR = 25;

export async function addMasteryPoints(exerciseId: string, sets: number, isPR: boolean) {
  const m = (await db.masteries.get(exerciseId)) ?? {
    exerciseId,
    level: 0,
    totalReps: 0,
    totalKg: 0,
    unlocks: [],
  };
  const gained = sets * POINTS_PER_SET + (isPR ? POINTS_PER_PR : 0);
  const newLevel = Math.min(100, m.level + Math.floor(gained / 10));
  const newUnlocks = computeUnlocks(exerciseId, newLevel, m.unlocks);
  await db.masteries.put({ ...m, level: newLevel, unlocks: newUnlocks });
}

function computeUnlocks(id: string, level: number, existing: string[]): string[] {
  const tiers = [10, 25, 50, 100];
  return tiers.filter((t) => level >= t).map((t) => `${id}-M${t}`).filter((k) => !existing.includes(k));
}
