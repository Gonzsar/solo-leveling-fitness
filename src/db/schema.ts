import Dexie, { Table } from 'dexie';
import type {
  Player, DailyLog, WorkoutSession, PR, WeeklyMissionAssignment,
  UnlockedAchievement, Mastery, BossLog, SystemMessageLog, Settings,
} from '../types';

export class GameDB extends Dexie {
  player!: Table<Player, number>;
  dailyLogs!: Table<DailyLog, string>;
  sessions!: Table<WorkoutSession, string>;
  prs!: Table<PR, [string, string]>; // composite key [exerciseId, date]
  weeklyMissions!: Table<WeeklyMissionAssignment, string>;
  achievements!: Table<UnlockedAchievement, string>;
  masteries!: Table<Mastery, string>;
  bosses!: Table<BossLog, string>;
  systemMessages!: Table<SystemMessageLog, string>;
  settings!: Table<Settings, number>;

  constructor() {
    super('SoloLevelingFitness');
    this.version(1).stores({
      player: 'id',
      dailyLogs: 'date',
      sessions: 'id, date',
      prs: '[exerciseId+date], exerciseId',
      weeklyMissions: 'weekStart',
      achievements: 'id, category, tier, unlockedAt',
      masteries: 'exerciseId',
      bosses: 'monthYear',
      systemMessages: 'category',
      settings: 'id',
    });
    // v2: add `mode` field to existing sessions (default 'gym' for back-compat)
    this.version(2).stores({
      player: 'id',
      dailyLogs: 'date',
      sessions: 'id, date',
      prs: '[exerciseId+date], exerciseId',
      weeklyMissions: 'weekStart',
      achievements: 'id, category, tier, unlockedAt',
      masteries: 'exerciseId',
      bosses: 'monthYear',
      systemMessages: 'category',
      settings: 'id',
    }).upgrade((tx) =>
      tx.table('sessions').toCollection().modify((s) => {
        if (!s.mode) s.mode = 'gym';
      })
    );
  }
}

export const db = new GameDB();
