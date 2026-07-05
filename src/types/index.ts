export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'MONARCA';

export type Stats = {
  strength: number;
  vitality: number;
  agility: number;
  discipline: number;
};

export type Player = {
  id: 1; // singleton
  level: number;
  totalXP: number;
  currentXP: number;
  rank: Rank;
  stats: Stats;
  startWeight: number;
  currentWeight: number;
  targetWeight: number;
  height: number;
  age: number;
  startDate: string; // ISO date
  monarchUnlocked: boolean;
};

export type DailyLog = {
  date: string; // YYYY-MM-DD
  missionsCompleted: string[];
  caloriesIn: number | null;
  steps: number;
  waterMl: number;
  sleepHours: number | null;
  isGymDay: boolean;
  gymSessionId?: string;
  xpEarnedToday: number;
  streakDay: number;
  perfect: boolean;
  usedDungeonPass: boolean;
  usedSickDay: boolean;
};

export type SetLog = { weight: number; reps: number; completed: boolean };
export type ExerciseLog = { exerciseId: string; swappedFrom?: string; sets: SetLog[] };

export type WorkoutSession = {
  id: string;
  date: string; // ISO datetime
  dayName: 'Forjar Acero' | 'Pilares de Titán' | 'Caza al Reloj';
  durationMinutes: number;
  exercises: ExerciseLog[];
  totalKgMoved: number;
  prsSet: PR[];
  xpEarned: number;
  warmupDone: boolean;
  cooldownDone: boolean;
  photoTaken: boolean;
  mode: 'gym' | 'home';
};

export type PR = {
  exerciseId: string;
  weight: number;
  reps: number;
  date: string;
};

export type WeighIn = {
  date: string; // YYYY-MM-DD (one per day; re-weighing overwrites)
  kg: number;
};

export type WeeklyMissionTier = 'medium' | 'hard' | 'epic';
export type WeeklyMissionAssignment = {
  weekStart: string; // YYYY-MM-DD of Monday
  missions: { id: string; tier: WeeklyMissionTier; completed: boolean; progress: number }[];
};

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'monarch';
export type AchievementCategory =
  | 'consistency' | 'strength' | 'vitality' | 'agility' | 'discipline'
  | 'exploration' | 'collectibles' | 'boss' | 'transformation' | 'special';

export type UnlockedAchievement = {
  id: string;
  unlockedAt: string;
  category: AchievementCategory;
  tier: AchievementTier;
};

export type Mastery = {
  exerciseId: string;
  level: number;
  totalReps: number;
  totalKg: number;
  unlocks: string[];
};

export type BossLog = {
  monthYear: string; // "2026-04"
  defeated: boolean;
  weight: number;
  pushupsIn60s: number;
  plankSeconds: number;
  walkKmTime: number;
  photoFrontUri?: string;
  photoSideUri?: string;
  vsPreviousMonth: {
    weightDelta: number;
    pushupsDelta: number;
    plankSecondsDelta: number;
    walkKmTimeDelta: number;
  };
  xpEarned: number;
};

export type SystemMessageCategory =
  | 'morning' | 'mission_complete_streak' | 'pr_achieved' | 'streak_broken'
  | 'boss_approaching' | 'level_up' | 'weekly_mission_complete'
  | 'random_during_workout' | 'weight_milestone' | 'achievement_unlock';

export type SystemMessageLog = {
  category: SystemMessageCategory;
  lastShownIds: string[];
};

export type Settings = {
  id: 1;
  soundsEnabled: boolean;
  vibrationEnabled: boolean;
  doNotDisturbDuringGym: boolean;
  googleFitConnected: boolean;
  dungeonPassesAvailable: number;
  sickDaysUsedThisMonth: number;
  themeMode: 'cyan' | 'monarch';
};
