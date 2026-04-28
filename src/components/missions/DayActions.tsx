import { useState } from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { db } from '../../db/schema';
import { ensureTodayLog } from '../../game/missions';
import { ConfirmModal } from '../ui/ConfirmModal';

type DialogKind = null | 'pass-no-stock' | 'pass-confirm' | 'sick-no-stock' | 'sick-confirm' | 'pass-applied' | 'sick-applied';

export function DayActions() {
  const { settings, update } = useSettingsStore();
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<DialogKind>(null);
  if (!settings) return null;

  const useDungeonPass = () => {
    if (settings.dungeonPassesAvailable <= 0) {
      setDialog('pass-no-stock');
      return;
    }
    setDialog('pass-confirm');
  };

  const confirmDungeonPass = async () => {
    setDialog(null);
    setBusy(true);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, usedDungeonPass: true });
    await update({ dungeonPassesAvailable: settings.dungeonPassesAvailable - 1 });
    setBusy(false);
    setDialog('pass-applied');
  };

  const markSick = () => {
    if (settings.sickDaysUsedThisMonth >= 3) {
      setDialog('sick-no-stock');
      return;
    }
    setDialog('sick-confirm');
  };

  const confirmSick = async () => {
    setDialog(null);
    setBusy(true);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, usedSickDay: true });
    await update({ sickDaysUsedThisMonth: settings.sickDaysUsedThisMonth + 1 });
    setBusy(false);
    setDialog('sick-applied');
  };

  return (
    <>
      <div className="flex gap-2 my-3 text-xs">
        <button
          onClick={useDungeonPass}
          disabled={busy}
          className="flex-1 border-2 border-purple-500 text-purple-300 py-2 font-bold tracking-widest hover:bg-purple-900/40 disabled:opacity-50 transition-colors"
        >
          🎫 DUNGEON PASS · {settings.dungeonPassesAvailable}
        </button>
        <button
          onClick={markSick}
          disabled={busy}
          className="flex-1 border-2 border-yellow-500 text-yellow-300 py-2 font-bold tracking-widest hover:bg-yellow-900/40 disabled:opacity-50 transition-colors"
        >
          🤒 DÍA ENFERMO
        </button>
      </div>

      <ConfirmModal
        open={dialog === 'pass-no-stock'}
        title="SIN PASES"
        message="No tenés Dungeon Pass disponibles este mes. Se regenera 1 al inicio de cada mes."
        variant="default"
        confirmLabel="ENTENDIDO"
        cancelLabel="CERRAR"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'pass-confirm'}
        title="¿USAR DUNGEON PASS?"
        message={
          <>
            Esto perdona la penalización del día.
            <br />
            <span className="text-purple-300 font-bold">Tenés {settings.dungeonPassesAvailable} disponible(s).</span>
          </>
        }
        variant="default"
        confirmLabel="USAR PASS"
        cancelLabel="CANCELAR"
        onConfirm={confirmDungeonPass}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'sick-no-stock'}
        title="LÍMITE ALCANZADO"
        message="Ya usaste 3 Sick Days este mes. Se reinician el próximo mes."
        variant="default"
        confirmLabel="ENTENDIDO"
        cancelLabel="CERRAR"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'sick-confirm'}
        title="¿MARCAR COMO ENFERMO?"
        message={
          <>
            El día queda exento de penalización.
            <br />
            <span className="text-yellow-300 font-bold">
              Usados este mes: {settings.sickDaysUsedThisMonth} / 3
            </span>
          </>
        }
        variant="danger"
        confirmLabel="MARCAR ENFERMO"
        cancelLabel="CANCELAR"
        onConfirm={confirmSick}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'pass-applied'}
        title="DUNGEON PASS APLICADO"
        message="El día queda perdonado. El Sistema lo registra."
        variant="default"
        confirmLabel="CERRAR"
        cancelLabel="CERRAR"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'sick-applied'}
        title="DÍA MARCADO"
        message="Reposá, Cazador. Mañana retomamos."
        variant="default"
        confirmLabel="CERRAR"
        cancelLabel="CERRAR"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />
    </>
  );
}
