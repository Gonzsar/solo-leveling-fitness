import { db } from '../db/schema';
import { usePlayerStore } from '../store/playerStore';

export const PENALTY_GYM_MISSED = -200;
export const PENALTY_NO_MISSIONS = -50;
export const PENALTY_OVER_CALORIES = -30;

// Run at app open: scan past days for missed-gym days that weren't excused.
// Apply penalty once per missed day (track via DailyLog flag `penaltyApplied`).
export async function applyPendingPenalties(): Promise<{ totalPenalty: number; reasons: string[] }> {
  const player = await usePlayerStore.getState();
  void player; // referenced for future use; player state may inform penalties
  // Get last 7 days of logs
  const logs = await db.dailyLogs.orderBy('date').reverse().limit(7).toArray();
  let totalPenalty = 0;
  const reasons: string[] = [];

  for (const log of logs) {
    // Skip if today (still in progress)
    const today = new Date().toISOString().slice(0, 10);
    if (log.date >= today) continue;

    // Gym day missed?
    if (log.isGymDay && !log.gymSessionId && !log.usedDungeonPass && !log.usedSickDay) {
      if ((log as any).penaltyApplied) continue;
      totalPenalty += PENALTY_GYM_MISSED;
      reasons.push(`Día gym sin justificar (${log.date})`);
      await db.dailyLogs.update(log.date, { ...(log as any), penaltyApplied: true });
    }

    // No missions at all?
    if (log.missionsCompleted.length === 0 && !log.usedSickDay) {
      if ((log as any).penaltyApplied) continue;
      totalPenalty += PENALTY_NO_MISSIONS;
      reasons.push(`Sin misiones cumplidas (${log.date})`);
    }
  }

  return { totalPenalty, reasons };
}
