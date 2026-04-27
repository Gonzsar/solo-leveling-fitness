import type { WeeklyMissionTier } from './index';

export type WeeklyMissionDef = {
  id: string;
  name: string;
  description: string;
  category: 'cardio' | 'strength' | 'discipline' | 'vitality' | 'hybrid';
  tier: WeeklyMissionTier;
  xpReward: number;
  statBonus: { stat: 'strength' | 'vitality' | 'agility' | 'discipline'; points: number };
  goal: WeeklyMissionGoal;
};

export type WeeklyMissionGoal =
  | { type: 'steps'; count: number }
  | { type: 'cardioMinutes'; minutes: number }
  | { type: 'sessionsCompleted'; count: number }
  | { type: 'prs'; count: number }
  | { type: 'caloriesInRangeDays'; days: number }
  | { type: 'perfectStreakDays'; days: number }
  | { type: 'sleepHoursDays'; days: number }
  | { type: 'waterMlDays'; days: number }
  | { type: 'weightLost'; kg: number }
  | { type: 'composite'; goals: WeeklyMissionGoal[] };
