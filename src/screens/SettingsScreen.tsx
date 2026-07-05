import { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { CloudBackupPanel } from '../components/settings/CloudBackupPanel';
import { exportAll, importAll, resetAll } from '../db/repository';

type DialogKind =
  | null
  | 'import-confirm'
  | 'import-error'
  | 'import-success'
  | 'reset-1'
  | 'reset-2';

export function SettingsScreen() {
  const { settings, update } = useSettingsStore();
  const player = usePlayerStore((s) => s.player);
  const reloadPlayer = usePlayerStore((s) => s.load);
  const [importText, setImportText] = useState('');
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [errMsg, setErrMsg] = useState('');

  if (!settings || !player) return null;

  const onExport = async () => {
    const json = await exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sololeveling-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmImport = async () => {
    setDialog(null);
    try {
      await importAll(importText);
      await reloadPlayer();
      setDialog('import-success');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      setErrMsg(msg);
      setDialog('import-error');
    }
  };

  const confirmResetFinal = async () => {
    setDialog(null);
    await resetAll();
    window.location.reload();
  };

  return (
    <div className="min-h-screen p-4 pb-28 max-w-md mx-auto">
      <div className="text-center mb-4">
        <div className="text-xs tracking-[5px] text-cyan-glow font-bold">⚠ CONFIGURACIÓN · SYSTEM</div>
        <div className="text-2xl font-bold text-white tracking-wider mt-1" style={{ textShadow: '0 0 10px #2af' }}>
          AJUSTES DEL CAZADOR
        </div>
      </div>

      <SystemPanel className="py-4">
        <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3">— PERFIL —</div>
        <div className="text-sm text-white py-1">Altura · <span className="text-cyan-glow font-bold">{player.height} cm</span></div>
        <div className="text-sm text-white py-1">Peso · <span className="text-cyan-glow font-bold">{player.currentWeight} kg</span> → meta <span className="text-cyan-glow font-bold">{player.targetWeight} kg</span></div>
        <div className="text-sm text-white py-1">Edad · <span className="text-cyan-glow font-bold">{player.age} años</span></div>
      </SystemPanel>

      <SystemPanel className="mt-4 py-4">
        <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3">— JUEGO —</div>
        <Toggle label="🔊 Sonidos" value={settings.soundsEnabled} onChange={(v) => update({ soundsEnabled: v })} />
        <Toggle label="📳 Vibración" value={settings.vibrationEnabled} onChange={(v) => update({ vibrationEnabled: v })} />
        <Toggle label="🤫 Modo gym (no molestar)" value={settings.doNotDisturbDuringGym} onChange={(v) => update({ doNotDisturbDuringGym: v })} />
        <div className="text-sm text-white mt-3">🎫 Dungeon Pass · <span className="text-purple-300 font-bold">{settings.dungeonPassesAvailable} disponible(s)</span></div>
        <div className="text-sm text-white">🤒 Sick days · <span className="text-yellow-300 font-bold">{settings.sickDaysUsedThisMonth} / 3 usados</span></div>
      </SystemPanel>

      <CloudBackupPanel />

      <SystemPanel className="mt-4 py-4">
        <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3">— DATOS (BACKUP MANUAL) —</div>
        <Button onClick={onExport} variant="secondary" className="w-full mb-3">📥 EXPORTAR BACKUP</Button>
        <textarea
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder="Pegá aquí el contenido del JSON de backup"
          className="w-full h-20 bg-cyan-deep/30 border border-cyan-mid text-white px-3 py-2 text-sm font-rajdhani focus:outline-none focus:border-cyan-glow"
        />
        <Button onClick={() => setDialog('import-confirm')} variant="secondary" className="w-full mt-2" disabled={!importText}>
          📤 IMPORTAR
        </Button>
      </SystemPanel>

      <SystemPanel className="mt-4 py-4" variant="alert">
        <div className="text-xs tracking-[3px] text-red-300 font-bold mb-3">— ☠ ZONA PELIGROSA —</div>
        <Button onClick={() => setDialog('reset-1')} variant="danger" className="w-full">
          🗑 REINICIAR PROGRESO
        </Button>
      </SystemPanel>

      <ConfirmModal
        open={dialog === 'import-confirm'}
        title="¿IMPORTAR DATOS?"
        message="Esto SOBRESCRIBE TODO tu progreso actual con los datos del backup. La acción es irreversible."
        variant="danger"
        confirmLabel="IMPORTAR"
        cancelLabel="CANCELAR"
        onConfirm={confirmImport}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'import-success'}
        title="IMPORTADO"
        message="Backup restaurado correctamente. Recargando la app…"
        infoOnly
        confirmLabel="OK"
        onConfirm={() => window.location.reload()}
        onCancel={() => window.location.reload()}
      />

      <ConfirmModal
        open={dialog === 'import-error'}
        title="ERROR"
        message={`No se pudo importar el archivo: ${errMsg}`}
        variant="critical"
        infoOnly
        confirmLabel="CERRAR"
        onConfirm={() => setDialog(null)}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'reset-1'}
        title="¿REINICIAR PROGRESO?"
        message="Esto BORRA TODOS tus datos: nivel, XP, sesiones, logros, fotos, todo. No hay vuelta atrás."
        variant="danger"
        confirmLabel="ACEPTAR"
        cancelLabel="CANCELAR"
        onConfirm={() => setDialog('reset-2')}
        onCancel={() => setDialog(null)}
      />

      <ConfirmModal
        open={dialog === 'reset-2'}
        title="ÚLTIMA OPORTUNIDAD"
        message={
          <>
            ¿De verdad querés borrar TODO?
            <br />
            <span className="text-red-300 font-bold tracking-wider">No hay forma de recuperarlo.</span>
          </>
        }
        variant="critical"
        confirmLabel="BORRAR TODO"
        cancelLabel="CANCELAR"
        onConfirm={confirmResetFinal}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}

type ToggleProps = { label: string; value: boolean; onChange: (v: boolean) => void };
function Toggle({ label, value, onChange }: ToggleProps) {
  return (
    <div className="flex justify-between items-center text-sm my-2">
      <span className="text-white font-semibold">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`px-4 py-1 border-2 font-bold tracking-wider text-xs transition-all ${value ? 'border-cyan-glow text-cyan-glow shadow-glow-cyan' : 'border-white/30 text-white/50 hover:border-white/50'}`}
      >
        {value ? '● ON' : '○ OFF'}
      </button>
    </div>
  );
}
