import type { AchievementCategory, AchievementTier } from './index';

export type AchievementDef = {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  hidden?: boolean;
  xpReward: number;
  // Condition is checked in game/achievements.ts; we keep a structured query rather than a function
  condition: AchievementCondition;
};

export type AchievementCondition =
  | { type: 'streak'; days: number }
  | { type: 'levelReached'; level: number }
  | { type: 'rankReached'; rank: string }
  | { type: 'pr'; exerciseId: string; weight: number }
  | { type: 'totalKgInSession'; kg: number }
  | { type: 'weightLost'; kg: number }
  | { type: 'targetWeight' }
  | { type: 'sessionsCompleted'; count: number }
  | { type: 'weeklyMissionsCompleted'; count: number }
  | { type: 'bossesDefeated'; count: number }
  | { type: 'photosTaken'; count: number }
  | { type: 'caloriesInRange'; days: number }
  | { type: 'stepsTotal'; count: number }
  | { type: 'sleepStreak'; days: number }
  | { type: 'allExercisesTried' }
  | { type: 'allAchievementsExceptThis' }; // for Monarca
