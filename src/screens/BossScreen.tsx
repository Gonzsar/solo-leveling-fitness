import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isBossActive, getOrCreateBoss, defeatBoss } from '../game/boss';
import type { BossLog } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
import { TabBar } from '../components/ui/TabBar';
import { Button } from '../components/ui/Button';
import { usePlayerStore } from '../store/playerStore';
import { useNotifications } from '../components/system/NotificationProvider';
import { applyXP } from '../game/xp';
import { rankFromLevel } from '../game/rank';
import { updatePlayer } from '../db/repository';
import { playSound } from '../utils/feedback';
import { pulseAchievementChecks } from '../game/missions';

export function BossScreen() {
  const navigate = useNavigate();
  const player = usePlayerStore((s) => s.player);
  const reload = usePlayerStore((s) => s.load);
  const { showCinematic, showAchievement } = useNotifications();
  const [boss, setBoss] = useState<BossLog | null>(null);
  const [weight, setWeight] = useState(player?.currentWeight ?? 99);
  const [pushups, setPushups] = useState(0);
  const [plank, setPlank] = useState(0);
  const [walkTime, setWalkTime] = useState(0);
  const [photoFront, setPhotoFront] = useState<string | undefined>();
  const [photoSide, setPhotoSide] = useState<string | undefined>();

  useEffect(() => {
    if (!isBossActive()) return;
    getOrCreateBoss().then(setBoss);
  }, []);

  if (!isBossActive()) {
    return (
      <div className="p-8 text-center pb-24">
        <h1 className="text-xl text-white">El Boss aún no aparece</h1>
        <p className="text-cyan-glow text-sm mt-2">Aparece el último día del mes (hasta el 3 del mes siguiente).</p>
        <Button onClick={() => navigate('/')} className="mt-4">VOLVER</Button>
        <TabBar />
      </div>
    );
  }
  if (!boss) return null;

  const handlePhoto = (side: 'front' | 'side') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = reader.result as string;
      if (side === 'front') setPhotoFront(b64); else setPhotoSide(b64);
    };
    reader.readAsDataURL(file);
  };

  const allDone = weight > 0 && pushups > 0 && plank > 0 && walkTime > 0 && photoFront && photoSide;

  const onDefeat = async () => {
    boss.weight = weight;
    boss.pushupsIn60s = pushups;
    boss.plankSeconds = plank;
    boss.walkKmTime = walkTime;
    boss.photoFrontUri = photoFront;
    boss.photoSideUri = photoSide;
    const { xp } = await defeatBoss(boss);
    if (player) {
      const result = applyXP(player.totalXP, xp, player.level);
      await updatePlayer({
        totalXP: result.totalXP,
        currentXP: result.currentXP,
        level: result.level,
        rank: rankFromLevel(result.level),
        currentWeight: weight,
      });
      await reload();
    }
    showCinematic({ type: 'bossSlain', bigText: '[VICTORIA]', subText: `+${xp} XP`, durationMs: 6000 });
    playSound('boss-slain');
    await pulseAchievementChecks(showAchievement);
    setTimeout(() => navigate('/'), 6500);
  };

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel variant="alert" className="text-center">
        <div className="text-[10px] tracking-widest text-red-300">⚠ BOSS ACTIVO</div>
        <div className="text-4xl my-2">👹</div>
        <div className="text-base text-white">"GUARDIÁN DE {boss.monthYear}"</div>
        <div className="text-xs text-red-200">Recompensa: 3000+ XP</div>
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">CHEQUEOS REQUERIDOS</div>
        <Field label="⚖️ Peso (kg)" value={weight} onChange={setWeight} />
        <Field label="💪 Flexiones en 60s" value={pushups} onChange={setPushups} />
        <Field label="🧘 Plancha (segundos)" value={plank} onChange={setPlank} />
        <Field label="🏃 Caminata 1km (segundos)" value={walkTime} onChange={setWalkTime} />
        <PhotoField label="📸 Foto frontal" preview={photoFront} onChange={handlePhoto('front')} />
        <PhotoField label="📸 Foto lateral" preview={photoSide} onChange={handlePhoto('side')} />
      </SystemPanel>

      <Button disabled={!allDone} onClick={onDefeat} className="w-full mt-4 bg-red-600 border-red-400">
        ⚔ DERROTAR BOSS
      </Button>

      <TabBar />
    </div>
  );
}

type FieldProps = { label: string; value: number; onChange: (v: number) => void };
function Field({ label, value, onChange }: FieldProps) {
  return (
    <label className="block my-2 text-xs">
      <span className="text-cyan-glow">{label}</span>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full mt-1 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-1" />
    </label>
  );
}

type PhotoFieldProps = { label: string; preview: string | undefined; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void };
function PhotoField({ label, preview, onChange }: PhotoFieldProps) {
  return (
    <label className="block my-2 text-xs">
      <span className="text-cyan-glow">{label}</span>
      <input type="file" accept="image/*" capture="environment" onChange={onChange} className="w-full mt-1 text-white text-[10px]" />
      {preview && <img src={preview} alt="" className="w-20 mt-1 border border-cyan-mid" />}
    </label>
  );
}
