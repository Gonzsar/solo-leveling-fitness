import { db } from './schema';
import type { Player, DailyLog, WorkoutSession, Settings, WeighIn } from '../types';

const today = (): string => new Date().toISOString().slice(0, 10);

// WEIGH-INS
export async function addWeighIn(kg: number): Promise<void> {
  await db.weighIns.put({ date: today(), kg });
  await updatePlayer({ currentWeight: kg });
}

export async function getWeighIns(): Promise<WeighIn[]> {
  return db.weighIns.orderBy('date').toArray();
}

// PLAYER
export async function getPlayer(): Promise<Player | undefined> {
  return db.player.get(1);
}

export async function initPlayer(p: Omit<Player, 'id'>): Promise<void> {
  await db.player.put({ id: 1, ...p });
}

export async function updatePlayer(updates: Partial<Player>): Promise<void> {
  const existing = await getPlayer();
  if (!existing) throw new Error('Player not initialized');
  await db.player.put({ ...existing, ...updates });
}

// DAILY LOG
export async function getTodayLog(): Promise<DailyLog | undefined> {
  return db.dailyLogs.get(today());
}

export async function upsertDailyLog(log: DailyLog): Promise<void> {
  await db.dailyLogs.put(log);
}

export async function getRecentLogs(days: number): Promise<DailyLog[]> {
  const start = new Date();
  start.setDate(start.getDate() - days);
  return db.dailyLogs.where('date').aboveOrEqual(start.toISOString().slice(0, 10)).toArray();
}

// SESSIONS
export async function saveSession(session: WorkoutSession): Promise<void> {
  await db.sessions.put(session);
}

export async function getAllSessions(): Promise<WorkoutSession[]> {
  return db.sessions.orderBy('date').reverse().toArray();
}

// SETTINGS
export async function getSettings(): Promise<Settings> {
  const existing = await db.settings.get(1);
  if (existing) return existing;
  const defaults: Settings = {
    id: 1,
    soundsEnabled: true,
    vibrationEnabled: true,
    doNotDisturbDuringGym: false,
    googleFitConnected: false,
    dungeonPassesAvailable: 1,
    sickDaysUsedThisMonth: 0,
    themeMode: 'cyan',
  };
  await db.settings.put(defaults);
  return defaults;
}

export async function updateSettings(updates: Partial<Settings>): Promise<void> {
  const existing = await getSettings();
  await db.settings.put({ ...existing, ...updates });
}

// EXPORT/IMPORT (used in Settings phase)
export async function exportAll(): Promise<string> {
  const data = {
    player: await db.player.toArray(),
    dailyLogs: await db.dailyLogs.toArray(),
    sessions: await db.sessions.toArray(),
    prs: await db.prs.toArray(),
    weeklyMissions: await db.weeklyMissions.toArray(),
    achievements: await db.achievements.toArray(),
    masteries: await db.masteries.toArray(),
    bosses: await db.bosses.toArray(),
    systemMessages: await db.systemMessages.toArray(),
    settings: await db.settings.toArray(),
    weighIns: await db.weighIns.toArray(),
    exportedAt: new Date().toISOString(),
    version: 3,
  };
  return JSON.stringify(data, null, 2);
}

export async function importAll(json: string): Promise<void> {
  const data = JSON.parse(json);
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
      const records = data[table.name];
      if (Array.isArray(records)) await table.bulkPut(records);
    }
  });
}

export async function resetAll(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear();
  });
}
