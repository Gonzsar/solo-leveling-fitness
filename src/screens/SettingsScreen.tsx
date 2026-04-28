import { useState } from 'react';
import { useSettingsStore } from '../store/settingsStore';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { Button } from '../components/ui/Button';
import { TabBar } from '../components/ui/TabBar';
import { exportAll, importAll, resetAll } from '../db/repository';

export function SettingsScreen() {
  const { settings, update } = useSettingsStore();
  const player = usePlayerStore((s) => s.player);
  const reloadPlayer = usePlayerStore((s) => s.load);
  const [importText, setImportText] = useState('');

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

  const onImport = async () => {
    if (!confirm('Esto sobrescribe TODOS tus datos. ¿Continuar?')) return;
    try {
      await importAll(importText);
      await reloadPlayer();
      alert('Importado correctamente. Recargando…');
      window.location.reload();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      alert('Error: ' + msg);
    }
  };

  const onReset = async () => {
    if (!confirm('⚠ Esto borra TODO tu progreso. ¿Estás seguro?')) return;
    if (!confirm('Última oportunidad. ¿De verdad querés borrar todo?')) return;
    await resetAll();
    window.location.reload();
  };

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel>
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">PERFIL</div>
        <div className="text-xs text-white">Altura · {player.height}cm</div>
        <div className="text-xs text-white">Peso · {player.currentWeight}kg → meta {player.targetWeight}kg</div>
        <div className="text-xs text-white">Edad · {player.age}</div>
      </SystemPanel>

      <SystemPanel className="mt-3">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">JUEGO</div>
        <Toggle label="🔊 Sonidos" value={settings.soundsEnabled} onChange={(v) => update({ soundsEnabled: v })} />
        <Toggle label="📳 Vibración" value={settings.vibrationEnabled} onChange={(v) => update({ vibrationEnabled: v })} />
        <Toggle label="🤫 Modo gym (no molestar)" value={settings.doNotDisturbDuringGym} onChange={(v) => update({ doNotDisturbDuringGym: v })} />
        <div className="text-xs text-white mt-2">🎫 Dungeon Pass disponibles: {settings.dungeonPassesAvailable}</div>
        <div className="text-xs text-white">🤒 Sick days usados este mes: {settings.sickDaysUsedThisMonth} / 3</div>
      </SystemPanel>

      <SystemPanel className="mt-3">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">DATOS</div>
        <Button onClick={onExport} variant="secondary" className="w-full mb-2">📥 EXPORTAR BACKUP</Button>
        <textarea
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder="Pegá aquí el contenido del JSON de backup"
          className="w-full h-20 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-1 text-xs"
        />
        <Button onClick={onImport} variant="secondary" className="w-full mt-2" disabled={!importText}>📤 IMPORTAR</Button>
      </SystemPanel>

      <SystemPanel className="mt-3" variant="alert">
        <div className="text-[10px] tracking-widest text-red-300 mb-2">⚠ ZONA PELIGROSA</div>
        <Button onClick={onReset} variant="danger" className="w-full">🗑 REINICIAR PROGRESO</Button>
      </SystemPanel>

      <TabBar />
    </div>
  );
}

type ToggleProps = { label: string; value: boolean; onChange: (v: boolean) => void };
function Toggle({ label, value, onChange }: ToggleProps) {
  return (
    <div className="flex justify-between text-xs my-1.5">
      <span className="text-white">{label}</span>
      <button
        onClick={() => onChange(!value)}
        className={`px-3 py-0.5 border ${value ? 'border-cyan-glow text-cyan-glow' : 'border-white/30 text-white/50'}`}
      >
        {value ? '● ON' : '○ OFF'}
      </button>
    </div>
  );
}
