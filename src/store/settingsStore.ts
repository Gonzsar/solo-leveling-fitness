import { create } from 'zustand';
import type { Settings } from '../types';
import { getSettings, updateSettings as repoUpdateSettings } from '../db/repository';

type SettingsState = {
  settings: Settings | null;
  load: () => Promise<void>;
  update: (updates: Partial<Settings>) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  load: async () => {
    const s = await getSettings();
    set({ settings: s });
  },
  update: async (updates) => {
    await repoUpdateSettings(updates);
    await get().load();
  },
}));
