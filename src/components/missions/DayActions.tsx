import { useState } from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { db } from '../../db/schema';
import { ensureTodayLog } from '../../game/missions';

export function DayActions() {
  const { settings, update } = useSettingsStore();
  const [busy, setBusy] = useState(false);
  if (!settings) return null;

  const useDungeonPass = async () => {
    if (settings.dungeonPassesAvailable <= 0) return alert('No tenés Dungeon Pass disponibles este mes');
    if (!confirm('¿Usar tu Dungeon Pass para perdonar el día?')) return;
    setBusy(true);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, usedDungeonPass: true });
    await update({ dungeonPassesAvailable: settings.dungeonPassesAvailable - 1 });
    setBusy(false);
    alert('Dungeon Pass aplicado. Hoy no penaliza.');
  };

  const markSick = async () => {
    if (settings.sickDaysUsedThisMonth >= 3) return alert('Ya usaste 3 sick days este mes');
    if (!confirm('¿Marcar el día como enfermo? No habrá penalización.')) return;
    setBusy(true);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, usedSickDay: true });
    await update({ sickDaysUsedThisMonth: settings.sickDaysUsedThisMonth + 1 });
    setBusy(false);
    alert('Día marcado como enfermo.');
  };

  return (
    <div className="flex gap-2 my-3 text-xs">
      <button
        onClick={useDungeonPass}
        disabled={busy}
        className="flex-1 border border-purple-500 text-purple-300 py-1 hover:bg-purple-900/30 disabled:opacity-50"
      >
        🎫 Dungeon Pass ({settings.dungeonPassesAvailable})
      </button>
      <button
        onClick={markSick}
        disabled={busy}
        className="flex-1 border border-yellow-500 text-yellow-300 py-1 hover:bg-yellow-900/30 disabled:opacity-50"
      >
        🤒 Día enfermo
      </button>
    </div>
  );
}
