import Dexie, { Table } from 'dexie';
import type {
  Player, DailyLog, WorkoutSession, PR, WeeklyMissionAssignment,
  UnlockedAchievement, Mastery, BossLog, SystemMessageLog, Settings, WeighIn,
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
  weighIns!: Table<WeighIn, string>; // date PK — one weigh-in per day (overwrites)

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
    // v3: weigh-in log so the player can register weight anytime (not just at the boss)
    this.version(3).stores({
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
      weighIns: 'date',
    });
  }
}

export const db = new GameDB();
