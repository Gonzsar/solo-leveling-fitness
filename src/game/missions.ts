import { getPlayer, getTodayLog, upsertDailyLog, updatePlayer } from '../db/repository';
import type { DailyLog } from '../types';
import { applyXP } from './xp';
import { rankFromLevel } from './rank';
import { streakMultiplier, computeCurrentStreak } from './streak';
import { DAILY_MISSIONS } from '../data/dailyMissions';
import { ACHIEVEMENTS } from '../data/achievements';
import { workoutDayName } from './plan';
import { checkAchievements } from './achievements';
import type { AchievementTier } from '../types';

const today = () => new Date().toISOString().slice(0, 10);

// Initialize today's log if missing
export async function ensureTodayLog() {
  const existing = await getTodayLog();
  if (existing) return existing;
  const isGymDay = !!workoutDayName(new Date());
  const streakNow = await computeCurrentStreak();
  const log: DailyLog = {
    date: today(),
    missionsCompleted: [],
    caloriesIn: null,
    steps: 0,
    waterMl: 0,
    sleepHours: null,
    isGymDay,
    xpEarnedToday: 0,
    streakDay: streakNow,
    perfect: false,
    usedDungeonPass: false,
    usedSickDay: false,
  };
  await upsertDailyLog(log);
  return log;
}

// Mark a mission complete and award XP with streak multiplier
export async function completeMission(missionId: string): Promise<{ baseXP: number; bonusXP: number; total: number }> {
  const log = await ensureTodayLog();
  if (log.missionsCompleted.includes(missionId)) return { baseXP: 0, bonusXP: 0, total: 0 };
  const def = DAILY_MISSIONS.find((m) => m.id === missionId);
  if (!def) return { baseXP: 0, bonusXP: 0, total: 0 };

  const streak = log.streakDay;
  const mult = streakMultiplier(streak);
  const baseXP = def.xp;
  const totalXP = Math.round(baseXP * mult);
  const bonusXP = totalXP - baseXP;

  log.missionsCompleted.push(missionId);
  log.xpEarnedToday += totalXP;
  // Recompute "perfect"
  const coreIds = DAILY_MISSIONS.filter((m) => m.isCore).map((m) => m.id);
  log.perfect = coreIds.every((id) => log.missionsCompleted.includes(id));

  await upsertDailyLog(log);

  // Apply XP to player
  const player = await getPlayer();
  if (player) {
    const result = applyXP(player.totalXP, totalXP, player.level);
    await updatePlayer({
      totalXP: result.totalXP,
      currentXP: result.currentXP,
      level: result.level,
      rank: rankFromLevel(result.level),
    });
  }

  return { baseXP, bonusXP, total: totalXP };
}

// Check newly unlocked achievements and dispatch notifications for each.
// Call this after any state-changing action (mission complete, session finish, boss defeat, etc.)
export async function pulseAchievementChecks(
  showAchievement: (a: { name: string; tier: AchievementTier; xp: number }) => void
): Promise<void> {
  const newly = await checkAchievements();
  for (const u of newly) {
    const def = ACHIEVEMENTS.find((a) => a.id === u.id);
    if (def) showAchievement({ name: def.name, tier: def.tier, xp: def.xpReward });
  }
}
