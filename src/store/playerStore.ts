import { create } from 'zustand';
import type { Player, Stats } from '../types';
import { getPlayer, initPlayer, updatePlayer } from '../db/repository';

type PlayerState = {
  player: Player | null;
  loaded: boolean;
  load: () => Promise<void>;
  initialize: (data: { age: number; height: number; weight: number; targetWeight: number }) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  updateStats: (delta: Partial<Stats>) => Promise<void>;
  updateWeight: (kg: number) => Promise<void>;
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  player: null,
  loaded: false,
  load: async () => {
    const p = await getPlayer();
    set({ player: p ?? null, loaded: true });
  },
  initialize: async ({ age, height, weight, targetWeight }) => {
    const newPlayer: Omit<Player, 'id'> = {
      level: 1,
      totalXP: 0,
      currentXP: 0,
      rank: 'E',
      stats: { strength: 0, vitality: 0, agility: 0, discipline: 0 },
      startWeight: weight,
      currentWeight: weight,
      targetWeight,
      height,
      age,
      startDate: new Date().toISOString().slice(0, 10),
      monarchUnlocked: false,
    };
    await initPlayer(newPlayer);
    await get().load();
  },
  addXP: async (amount) => {
    const p = get().player;
    if (!p) return;
    const newTotal = p.totalXP + amount;
    const newCurrent = p.currentXP + amount;
    await updatePlayer({ totalXP: newTotal, currentXP: newCurrent });
    await get().load();
    // Note: level/rank recompute happens in game/xp.ts after addXP returns
  },
  updateStats: async (delta) => {
    const p = get().player;
    if (!p) return;
    const newStats = {
      strength: p.stats.strength + (delta.strength ?? 0),
      vitality: p.stats.vitality + (delta.vitality ?? 0),
      agility: p.stats.agility + (delta.agility ?? 0),
      discipline: p.stats.discipline + (delta.discipline ?? 0),
    };
    await updatePlayer({ stats: newStats });
    await get().load();
  },
  updateWeight: async (kg) => {
    await updatePlayer({ currentWeight: kg });
    await get().load();
  },
}));
