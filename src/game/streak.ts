import { db } from '../db/schema';

export const STREAK_BONUS_CAP = 0.5; // keep within sanity (TBD); spec says +100% at 20 days
// Actually spec says: +5% per day, max +100% at 20 days. So cap = 1.0
export const STREAK_BONUS_PER_DAY = 0.05;
export const STREAK_BONUS_MAX = 1.0;
export const STREAK_BONUS_MAX_DAYS = 20;

// Returns multiplier (1.0 = no bonus, 1.5 = +50%, etc.)
export function streakMultiplier(streakDays: number): number {
  const days = Math.min(streakDays, STREAK_BONUS_MAX_DAYS);
  return 1 + days * STREAK_BONUS_PER_DAY;
}

// Compute current streak by walking backward from today through DailyLogs.
// A streak day requires perfect = true on that day.
export async function computeCurrentStreak(): Promise<number> {
  const logs = await db.dailyLogs.orderBy('date').reverse().toArray();
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (const log of logs) {
    const logDate = log.date;
    const cursorDate = cursor.toISOString().slice(0, 10);
    if (logDate !== cursorDate) break; // gap = streak broken
    if (!log.perfect) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
