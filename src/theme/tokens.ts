// Centralized design tokens. Use these instead of magic strings everywhere.

export const COLORS = {
  bg: '#000',
  bgPanel: 'rgba(0,40,80,0.3)',
  cyan: '#6df',
  cyanMid: '#2af',
  cyanDeep: '#26f',
  textPrimary: '#cfe9ff',
  textMuted: '#aac',
  textAlert: '#6df',
  rank: {
    E: '#9aa',
    D: '#3c8',
    C: '#39f',
    B: '#a3f',
    A: '#f93',
    S: '#f43',
    MONARCA: '#a0f',
  },
  stat: {
    strength: '#f73',
    vitality: '#f48',
    agility: '#fc4',
    discipline: '#6df',
  },
  tier: {
    bronze: '#c80',
    silver: '#aaa',
    gold: '#fc6',
    platinum: '#6df',
    monarch: '#a0f',
  },
  ok: '#6f9',
  err: '#f48',
} as const;

export const GLOW = {
  cyan: '0 0 12px rgba(40,170,255,0.5)',
  cyanStrong: '0 0 18px rgba(40,170,255,0.7)',
  violet: '0 0 16px rgba(160,60,255,0.6)',
  gold: '0 0 14px rgba(255,200,80,0.5)',
} as const;

// XP/level constants (see spec §5.1)
export const XP = {
  base: 40,
  exponent: 1.3,
} as const;

// Rank thresholds (see spec §5.4)
export const RANK_THRESHOLDS = [
  { rank: 'E', minLevel: 1 },
  { rank: 'D', minLevel: 6 },
  { rank: 'C', minLevel: 13 },
  { rank: 'B', minLevel: 21 },
  { rank: 'A', minLevel: 31 },
  { rank: 'S', minLevel: 46 },
  { rank: 'MONARCA', minLevel: 66 },
] as const;
