import type { AchievementCondition } from '../types/achievement';
import type { UnlockedAchievement } from '../types';
import { ACHIEVEMENTS } from '../data/achievements';
import { db } from '../db/schema';
import { getPlayer } from '../db/repository';

// Check all conditions; unlock new ones; return newly unlocked list
export async function checkAchievements(): Promise<UnlockedAchievement[]> {
  const unlocked = new Set((await db.achievements.toArray()).map((a) => a.id));
  const newlyUnlocked: UnlockedAchievement[] = [];

  for (const def of ACHIEVEMENTS) {
    if (unlocked.has(def.id)) continue;
    if (await evaluateCondition(def.condition)) {
      const u: UnlockedAchievement = {
        id: def.id,
        unlockedAt: new Date().toISOString(),
        category: def.category,
        tier: def.tier,
      };
      await db.achievements.put(u);
      newlyUnlocked.push(u);
    }
  }
  return newlyUnlocked;
}

async function evaluateCondition(c: AchievementCondition): Promise<boolean> {
  const player = await getPlayer();
  if (!player) return false;

  switch (c.type) {
    case 'streak': {
      const { computeCurrentStreak } = await import('./streak');
      return (await computeCurrentStreak()) >= c.days;
    }
    case 'levelReached':
      return player.level >= c.level;
    case 'rankReached':
      return player.rank === c.rank || rankIndex(player.rank) > rankIndex(c.rank as any);
    case 'pr': {
      const pr = await db.prs.where({ exerciseId: c.exerciseId }).reverse().first();
      return !!pr && pr.weight >= c.weight;
    }
    case 'totalKgInSession': {
      const sessions = await db.sessions.toArray();
      return sessions.some((s) => s.totalKgMoved >= c.kg);
    }
    case 'weightLost':
      return player.startWeight - player.currentWeight >= c.kg;
    case 'targetWeight':
      return player.currentWeight <= player.targetWeight;
    case 'sessionsCompleted':
      return (await db.sessions.count()) >= c.count;
    case 'weeklyMissionsCompleted': {
      const weeks = await db.weeklyMissions.toArray();
      const total = weeks.reduce((sum, w) => sum + w.missions.filter((m) => m.completed).length, 0);
      return total >= c.count;
    }
    case 'bossesDefeated': {
      // Note: 'defeated' is not an indexed field in the Dexie schema, so we
      // toArray + filter instead of using .where().equals().count()
      const all = await db.bosses.toArray();
      return all.filter((b) => b.defeated).length >= c.count;
    }
    case 'photosTaken': {
      const bosses = await db.bosses.toArray();
      return bosses.filter((b) => !!b.photoFrontUri).length >= c.count;
    }
    case 'caloriesInRange': {
      const logs = await db.dailyLogs.toArray();
      const inRange = logs.filter((l) => {
        const cal = l.caloriesIn ?? 0;
        return cal >= 1850 && cal <= 2050;
      }).length;
      return inRange >= c.days;
    }
    case 'stepsTotal': {
      const logs = await db.dailyLogs.toArray();
      return logs.reduce((sum, l) => sum + l.steps, 0) >= c.count;
    }
    case 'sleepStreak': {
      // Last N consecutive days with sleep ≥ 7h
      const logs = await db.dailyLogs.orderBy('date').reverse().toArray();
      let streak = 0;
      for (const l of logs) {
        if ((l.sleepHours ?? 0) >= 7) streak++;
        else break;
      }
      return streak >= c.days;
    }
    case 'allExercisesTried': {
      const sessions = await db.sessions.toArray();
      const tried = new Set<string>();
      for (const s of sessions) for (const e of s.exercises) tried.add(e.exerciseId);
      const { EXERCISES } = await import('../data/exercises');
      return tried.size >= EXERCISES.length;
    }
    case 'allAchievementsExceptThis': {
      const unlocked = await db.achievements.toArray();
      // exclude the Monarca itself
      return unlocked.length >= ACHIEVEMENTS.length - 1;
    }
  }
}

const RANK_ORDER = ['E', 'D', 'C', 'B', 'A', 'S', 'MONARCA'];
function rankIndex(r: string): number {
  return RANK_ORDER.indexOf(r);
}
