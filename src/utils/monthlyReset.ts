import { useSettingsStore } from '../store/settingsStore';

const KEY = 'last-monthly-reset';

// Run on app boot — reset Dungeon Pass + sick days at month boundaries.
// Idempotent: stores the year-month of the last reset in localStorage.
export async function checkMonthlyReset(): Promise<void> {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const last = localStorage.getItem(KEY);
  if (last !== yearMonth) {
    await useSettingsStore.getState().update({
      dungeonPassesAvailable: 1,
      sickDaysUsedThisMonth: 0,
    });
    localStorage.setItem(KEY, yearMonth);
  }
}
