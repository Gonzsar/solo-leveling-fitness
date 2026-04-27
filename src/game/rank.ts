import type { Rank } from '../types';
import { RANK_THRESHOLDS } from '../theme/tokens';

export function rankFromLevel(level: number): Rank {
  // Iterate descending to find highest rank threshold met
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (level >= RANK_THRESHOLDS[i].minLevel) return RANK_THRESHOLDS[i].rank as Rank;
  }
  return 'E';
}

export function nextRankInfo(level: number): { nextRank: Rank | null; levelsToGo: number } {
  const current = rankFromLevel(level);
  const idx = RANK_THRESHOLDS.findIndex((r) => r.rank === current);
  if (idx === RANK_THRESHOLDS.length - 1) return { nextRank: null, levelsToGo: 0 };
  const next = RANK_THRESHOLDS[idx + 1];
  return { nextRank: next.rank as Rank, levelsToGo: next.minLevel - level };
}
