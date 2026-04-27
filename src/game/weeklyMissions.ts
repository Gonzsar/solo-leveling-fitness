import { db } from '../db/schema';
import type { WeeklyMissionAssignment, WeeklyMissionTier } from '../types';
import type { WeeklyMissionGoal } from '../types/weeklyMission';
import { WEEKLY_MISSIONS } from '../data/weeklyMissions';

const mondayOf = (d: Date): string => {
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  const m = new Date(d);
  m.setDate(d.getDate() + diff);
  return m.toISOString().slice(0, 10);
};

export async function getOrAssignThisWeek(): Promise<WeeklyMissionAssignment> {
  const weekStart = mondayOf(new Date());
  const existing = await db.weeklyMissions.get(weekStart);
  if (existing) return existing;

  // Avoid recently used missions
  const recentWeeks = await db.weeklyMissions.toArray();
  const usedIds = new Set(recentWeeks.flatMap((w) => w.missions.map((m) => m.id)).slice(-100));

  const pickRandom = (tier: WeeklyMissionTier) => {
    const candidates = WEEKLY_MISSIONS.filter((m) => m.tier === tier && !usedIds.has(m.id));
    const pool = candidates.length > 0 ? candidates : WEEKLY_MISSIONS.filter((m) => m.tier === tier);
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const med = pickRandom('medium');
  const hard = pickRandom('hard');
  const epic = pickRandom('epic');

  const assignment: WeeklyMissionAssignment = {
    weekStart,
    missions: [
      { id: med.id, tier: 'medium', completed: false, progress: 0 },
      { id: hard.id, tier: 'hard', completed: false, progress: 0 },
      { id: epic.id, tier: 'epic', completed: false, progress: 0 },
    ],
  };
  await db.weeklyMissions.put(assignment);
  return assignment;
}

// Re-evaluates progress on each mission. Returns IDs of newly-completed missions.
export async function evaluateProgressAndComplete(): Promise<string[]> {
  const a = await getOrAssignThisWeek();
  const completed: string[] = [];
  for (const m of a.missions) {
    if (m.completed) continue;
    const def = WEEKLY_MISSIONS.find((w) => w.id === m.id);
    if (!def) continue;
    const prog = await measureProgress(def.goal);
    m.progress = prog;
    if (prog >= 1.0) {
      m.completed = true;
      completed.push(m.id);
    }
  }
  await db.weeklyMissions.put(a);
  return completed;
}

async function measureProgress(goal: WeeklyMissionGoal): Promise<number> {
  const weekStart = mondayOf(new Date());
  const weekLogs = (await db.dailyLogs.toArray()).filter((l) => l.date >= weekStart);
  const weekSessions = (await db.sessions.toArray()).filter((s) => s.date >= weekStart);

  switch (goal.type) {
    case 'steps':
      return weekLogs.reduce((sum, l) => sum + l.steps, 0) / goal.count;
    case 'cardioMinutes':
      return weekSessions.filter((s) => s.dayName === 'Caza al Reloj').length * 18 / goal.minutes;
    case 'sessionsCompleted':
      return weekSessions.length / goal.count;
    case 'prs': {
      // Approximation: count PRs registered this week
      const allPrs = await db.prs.toArray();
      const weekPrs = allPrs.filter((p) => p.date >= weekStart).length;
      return weekPrs / goal.count;
    }
    case 'caloriesInRangeDays':
      return weekLogs.filter((l) => (l.caloriesIn ?? 0) >= 1850 && (l.caloriesIn ?? 0) <= 2050).length / goal.days;
    case 'perfectStreakDays': {
      const sorted = weekLogs.sort((a, b) => a.date.localeCompare(b.date));
      let max = 0, cur = 0;
      for (const l of sorted) { cur = l.perfect ? cur + 1 : 0; max = Math.max(max, cur); }
      return max / goal.days;
    }
    case 'sleepHoursDays':
      return weekLogs.filter((l) => (l.sleepHours ?? 0) >= 7).length / goal.days;
    case 'waterMlDays':
      return weekLogs.filter((l) => l.waterMl >= 3000).length / goal.days;
    case 'weightLost': {
      // Compare current player weight vs Monday's weight (or starting weight if no entries)
      const player = await (await import('../db/repository')).getPlayer();
      if (!player) return 0;
      const startMon = weekLogs.find((l) => l.date === weekStart);
      // Without a per-day weight log, fall back to player.currentWeight as a proxy.
      // This is approximate — exact implementation would require weighing daily.
      const startWeight = (startMon as { weightKg?: number } | undefined)?.weightKg ?? player.startWeight;
      const lost = startWeight - player.currentWeight;
      return Math.max(0, lost) / goal.kg;
    }
    case 'composite': {
      const subs = await Promise.all(goal.goals.map((g) => measureProgress(g)));
      return Math.min(...subs);
    }
    default:
      return 0;
  }
}
