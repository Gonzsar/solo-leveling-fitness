export type DailyMissionTime = 'morning' | 'day' | 'night' | 'gym';

export type DailyMission = {
  id: string;
  name: string;
  emoji: string;
  time: DailyMissionTime;
  xp: number;
  isCore: boolean;       // counts toward streak
  type: 'tap' | 'counter' | 'numeric';
  target?: number;       // for counter/numeric
  unit?: string;         // e.g. "ml", "pasos"
};
