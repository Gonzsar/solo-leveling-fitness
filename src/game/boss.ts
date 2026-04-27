import { db } from '../db/schema';
import type { BossLog } from '../types';

const monthYearOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

// Returns true if today is the last day of month or within 3 day grace period
export function isBossActive(now = new Date()): boolean {
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  if (now.getDate() === lastDay) return true;
  // Grace period: days 1-3 of next month if last month's boss not defeated
  if (now.getDate() <= 3) return true;
  return false;
}

export async function getOrCreateBoss(now = new Date()): Promise<BossLog> {
  const myKey = monthYearOf(now);
  // If we're in grace days of next month, key is previous month
  const lastDayOfThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let key = myKey;
  if (now.getDate() <= 3 && now.getDate() < lastDayOfThisMonth) {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    key = monthYearOf(prev);
  }
  const existing = await db.bosses.get(key);
  if (existing) return existing;
  const fresh: BossLog = {
    monthYear: key,
    defeated: false,
    weight: 0,
    pushupsIn60s: 0,
    plankSeconds: 0,
    walkKmTime: 0,
    vsPreviousMonth: { weightDelta: 0, pushupsDelta: 0, plankSecondsDelta: 0, walkKmTimeDelta: 0 },
    xpEarned: 0,
  };
  await db.bosses.put(fresh);
  return fresh;
}

export async function defeatBoss(boss: BossLog): Promise<{ xp: number }> {
  // Compare vs previous month
  const monthsBefore = await db.bosses.where('monthYear').below(boss.monthYear).reverse().limit(1).toArray();
  const prev = monthsBefore[0];
  let xp = 3000;
  if (prev) {
    const weightDelta = boss.weight - prev.weight;
    if (weightDelta < 0) xp += Math.abs(weightDelta) * 100; // each kg lost
    const pushupsDelta = boss.pushupsIn60s - prev.pushupsIn60s;
    if (pushupsDelta > 0) xp += 50;
    const plankDelta = boss.plankSeconds - prev.plankSeconds;
    if (plankDelta > 0) xp += 50;
    const walkDelta = prev.walkKmTime - boss.walkKmTime;
    if (walkDelta > 0) xp += 50;
    boss.vsPreviousMonth = {
      weightDelta,
      pushupsDelta,
      plankSecondsDelta: plankDelta,
      walkKmTimeDelta: -walkDelta,
    };
  }
  boss.defeated = true;
  boss.xpEarned = xp;
  await db.bosses.put(boss);
  return { xp };
}
