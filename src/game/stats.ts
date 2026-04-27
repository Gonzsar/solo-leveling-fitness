import type { Stats } from '../types';
import { db } from '../db/schema';
import { getPlayer } from '../db/repository';

// Recompute all 4 stats from accumulated activity.
// Run on app boot (idempotent) or whenever a state-changing event occurs.
export async function recomputeStats(): Promise<Stats> {
  const player = await getPlayer();
  if (!player) return { strength: 0, vitality: 0, agility: 0, discipline: 0 };

  // STRENGTH: +0.1 per kg above starting weight in PRs of compound lifts
  const compoundIds = ['squat-barbell', 'bench-press-barbell', 'deadlift-rdl', 'row-barbell', 'ohp-dumbbell'];
  const prs = await db.prs.toArray();
  let strengthFromPRs = 0;
  for (const pr of prs) {
    if (compoundIds.includes(pr.exerciseId)) strengthFromPRs += pr.weight * 0.1;
  }

  // VITALITY: kg lost × 10 + cardio minutes × 0.05 + good sleep streak days × 0.3
  const kgLost = Math.max(0, player.startWeight - player.currentWeight);
  const sessions = await db.sessions.toArray();
  const cardioMinutes = sessions.reduce((sum, s) =>
    s.dayName === 'Caza al Reloj' ? sum + 20 : sum, 0
  );
  const recentLogs = await db.dailyLogs.orderBy('date').reverse().limit(30).toArray();
  const goodSleepDays = recentLogs.filter((l) => (l.sleepHours ?? 0) >= 7).length;
  const vitality = kgLost * 10 + cardioMinutes * 0.05 + goodSleepDays * 0.3;

  // AGILITY: mobility minutes × 0.1 + HIIT sessions × 1.0
  // Mobility: 10 min per gym day cooldown + 10 min daily stretch missions
  const stretchMissionDays = recentLogs.filter((l) => l.missionsCompleted.includes('stretch-morning')).length;
  const mobilityMinutes = stretchMissionDays * 10 + sessions.filter((s) => s.cooldownDone).length * 10;
  const hiitSessions = sessions.filter((s) => s.dayName === 'Caza al Reloj').length;
  const agility = mobilityMinutes * 0.1 + hiitSessions * 1.0;

  // DISCIPLINE: consistent days × 0.5 + current streak × 0.2
  const consistentDays = recentLogs.filter((l) => l.perfect).length;
  // streak is computed via streak.computeCurrentStreak; we recalc here
  const { computeCurrentStreak } = await import('./streak');
  const streakNow = await computeCurrentStreak();
  const discipline = consistentDays * 0.5 + streakNow * 0.2;

  return {
    strength: Math.round(strengthFromPRs * 10) / 10,
    vitality: Math.round(vitality * 10) / 10,
    agility: Math.round(agility * 10) / 10,
    discipline: Math.round(discipline * 10) / 10,
  };
}
