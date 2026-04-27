import { XP } from '../theme/tokens';

// XP needed to go from `level` to `level+1`
export function xpToNext(level: number): number {
  return Math.round(XP.base * Math.pow(level, XP.exponent));
}

// Cumulative XP needed to be at the start of `level`
export function totalXpForLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) total += xpToNext(i);
  return total;
}

// Given totalXP, what level is the player at + how much current XP into that level
export function levelFromTotal(totalXP: number): { level: number; currentXP: number; xpToNext: number } {
  let level = 1;
  let remaining = totalXP;
  while (remaining >= xpToNext(level)) {
    remaining -= xpToNext(level);
    level++;
  }
  return { level, currentXP: remaining, xpToNext: xpToNext(level) };
}

// Apply XP gain — returns new player state delta and whether a level up happened
export function applyXP(currentTotalXP: number, gainXP: number, currentLevel: number) {
  const newTotal = Math.max(0, currentTotalXP + gainXP); // clamp at 0 for penalties
  const computed = levelFromTotal(newTotal);
  return {
    totalXP: newTotal,
    level: computed.level,
    currentXP: computed.currentXP,
    leveledUp: computed.level > currentLevel,
    levelsGained: Math.max(0, computed.level - currentLevel),
  };
}
