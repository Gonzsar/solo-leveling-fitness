import { useState } from 'react';
import { SystemPanel } from '../system/SystemPanel';
import { Button } from '../ui/Button';
import { ConfirmModal } from '../ui/ConfirmModal';
import { usePlayerStore } from '../../store/playerStore';
import {
  getSyncConfig, setSyncConfig, disableSync, isConfigured,
  generateCode, testConnection, pushBackup, pullBackup,
} from '../../sync/cloudSync';

type Status = { kind: 'idle' | 'working' | 'ok' | 'error'; msg?: string };

export function CloudBackupPanel() {
  const reloadPlayer = usePlayerStore((s) => s.load);
  const [cfg, setCfg] = useState(getSyncConfig());
  const [url, setUrl] = useState(cfg.url);
  const [anonKey, setAnonKey] = useState(cfg.anonKey);
  const [code, setCode] = useState(cfg.code);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [confirmRestore, setConfirmRestore] = useState(false);

  const connected = isConfigured() && cfg.enabled;

  const connect = async () => {
    if (!url.trim() || !anonKey.trim() || !code.trim()) {
      setStatus({ kind: 'error', msg: 'Completá los 3 campos' });
      return;
    }
    setStatus({ kind: 'working', msg: 'Probando conexión…' });
    setSyncConfig({ url, anonKey, code });
    const test = await testConnection();
    if (!test.ok) {
      setStatus({ kind: 'error', msg: 'No conecta: ' + (test.error ?? '') });
      return;
    }
    const push = await pushBackup();
    if (!push.ok) {
      setStatus({ kind: 'error', msg: 'Conecta pero no guarda: ' + (push.error ?? '') });
      return;
    }
    setCfg(getSyncConfig());
    setStatus({ kind: 'ok', msg: 'Conectado y primer backup guardado ✓' });
  };

  const backupNow = async () => {
    setStatus({ kind: 'working', msg: 'Respaldando…' });
    const r = await pushBackup();
    setCfg(getSyncConfig());
    setStatus(r.ok ? { kind: 'ok', msg: 'Backup guardado en la nube ✓' } : { kind: 'error', msg: r.error });
  };

  const restore = async () => {
    setConfirmRestore(false);
    setStatus({ kind: 'working', msg: 'Restaurando…' });
    const r = await pullBackup();
    if (r.ok) {
      await reloadPlayer();
      setStatus({ kind: 'ok', msg: 'Restaurado ✓ Recargando…' });
      setTimeout(() => window.location.reload(), 900);
    } else {
      setStatus({ kind: 'error', msg: r.error });
    }
  };

  const disconnect = () => {
    disableSync();
    setCfg(getSyncConfig());
    setStatus({ kind: 'idle' });
  };

  return (
    <SystemPanel className="mt-4 py-4">
      <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3">— ☁ BACKUP EN LA NUBE —</div>

      {connected ? (
        <>
          <div className="text-sm text-green-400 font-bold mb-1">● CONECTADO</div>
          <div className="text-xs text-white/60 mb-3">
            Último backup: {cfg.lastSync ? new Date(cfg.lastSync).toLocaleString() : '—'}
          </div>
          <div className="bg-cyan-deep/30 border border-cyan-mid/40 p-2 mb-3">
            <div className="text-[10px] text-cyan-glow tracking-widest">TU CÓDIGO DE RESTAURACIÓN</div>
            <div className="text-sm text-white font-bold break-all select-all">{cfg.code}</div>
            <div className="text-[10px] text-white/50 mt-1">Guardalo. Con esto recuperás todo en otro dispositivo.</div>
          </div>
          <Button onClick={backupNow} variant="secondary" className="w-full mb-2">☁ RESPALDAR AHORA</Button>
          <Button onClick={() => setConfirmRestore(true)} variant="secondary" className="w-full mb-2">⬇ RESTAURAR DESDE LA NUBE</Button>
          <button onClick={disconnect} className="w-full text-xs text-white/50 underline mt-1">Desconectar sync</button>
        </>
      ) : (
        <>
          <div className="text-xs text-white/70 mb-3 leading-relaxed">
            Pegá los datos de tu proyecto Supabase. Seguí la guía que te pasó el asistente para obtenerlos (es gratis y 5 minutos).
          </div>
          <Field label="URL DEL PROYECTO" value={url} onChange={setUrl} placeholder="https://xxxx.supabase.co" />
          <Field label="ANON KEY (clave pública)" value={anonKey} onChange={setAnonKey} placeholder="eyJhbGci..." />
          <div className="mb-2">
            <div className="text-[10px] text-cyan-glow tracking-widest mb-1">CÓDIGO DE SYNC (secreto)</div>
            <div className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Generá uno o poné el tuyo"
                className="flex-1 min-w-0 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-2 text-sm font-rajdhani focus:outline-none focus:border-cyan-glow"
              />
              <button onClick={() => setCode(generateCode())} className="px-3 border border-cyan-mid text-cyan-glow text-xs font-bold tracking-widest shrink-0 hover:bg-cyan-deep/40">GENERAR</button>
            </div>
            <div className="text-[10px] text-white/50 mt-1">Es tu llave secreta. En un dispositivo nuevo, ponés el MISMO código para recuperar tus datos.</div>
          </div>
          <Button onClick={connect} className="w-full mt-2">🔗 CONECTAR Y PROBAR</Button>
        </>
      )}

      {status.kind !== 'idle' && (
        <div className={`text-xs mt-3 font-semibold ${status.kind === 'ok' ? 'text-green-400' : status.kind === 'error' ? 'text-red-300' : 'text-cyan-glow'}`}>
          {status.msg}
        </div>
      )}

      <ConfirmModal
        open={confirmRestore}
        title="¿RESTAURAR DESDE LA NUBE?"
        message="Esto SOBRESCRIBE los datos de este dispositivo con la copia de la nube. Útil en un celular nuevo o si perdiste el progreso."
        variant="danger"
        confirmLabel="RESTAURAR"
        cancelLabel="CANCELAR"
        onConfirm={restore}
        onCancel={() => setConfirmRestore(false)}
      />
    </SystemPanel>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="mb-2">
      <div className="text-[10px] text-cyan-glow tracking-widest mb-1">{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-2 text-sm font-rajdhani focus:outline-none focus:border-cyan-glow"
      />
    </div>
  );
}
