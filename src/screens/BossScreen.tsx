import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { isBossActive, getOrCreateBoss, defeatBoss } from '../game/boss';
import type { BossLog } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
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
    return <BossDormido onBack={() => navigate('/')} />;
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
    <div className="min-h-screen relative p-4 pb-28 max-w-md mx-auto overflow-hidden">
      {/* Awake dragon background — red aura, mouth open, pulsing */}
      <DragonAwake />

      <div className="relative z-10">
        <div className="border-2 border-red-500 bg-red-950/40 backdrop-blur-sm p-4 text-center relative" style={{ boxShadow: '0 0 24px rgba(244,68,68,0.6), inset 0 0 14px rgba(244,68,68,0.3)' }}>
          <span className="absolute -top-px -left-px h-3 w-3 border-l-2 border-t-2 border-red-400" />
          <span className="absolute -bottom-px -right-px h-3 w-3 border-r-2 border-b-2 border-red-400" />
          <motion.div
            className="text-xs tracking-[5px] text-red-300 font-bold"
            animate={{ opacity: [1, 0.6, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            ⚠ BOSS ACTIVO · ¿ESTÁS PREPARADO?
          </motion.div>
          <div className="text-2xl text-white font-bold tracking-widest mt-2" style={{ textShadow: '0 0 14px #f43, 0 0 28px #f43' }}>
            GUARDIÁN DE {boss.monthYear}
          </div>
          <div className="text-sm text-red-200 mt-1 font-semibold">Recompensa: 3000+ XP</div>
        </div>

        <SystemPanel className="mt-4 py-4 backdrop-blur-sm">
          <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3">— CHEQUEOS REQUERIDOS —</div>
          <Field label="⚖️ PESO (KG)" value={weight} onChange={setWeight} />
          <Field label="💪 FLEXIONES EN 60s" value={pushups} onChange={setPushups} />
          <Field label="🧘 PLANCHA (SEGUNDOS)" value={plank} onChange={setPlank} />
          <Field label="🏃 CAMINATA 1KM (SEGUNDOS)" value={walkTime} onChange={setWalkTime} />
          <PhotoField label="📸 FOTO FRONTAL" preview={photoFront} onChange={handlePhoto('front')} />
          <PhotoField label="📸 FOTO LATERAL" preview={photoSide} onChange={handlePhoto('side')} />
        </SystemPanel>

        <Button disabled={!allDone} onClick={onDefeat} className="w-full mt-4 bg-red-600 border-red-400 text-base">
          ⚔ DERROTAR BOSS
        </Button>
      </div>
    </div>
  );
}

// Awake dragon — red, intense aura, mouth open, slight breathing motion.
// Background art for active Boss screen.
function DragonAwake() {
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      animate={{ opacity: [0.22, 0.4, 0.22] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 400 300" className="w-full max-w-2xl" style={{ filter: 'drop-shadow(0 0 40px #f43)' }}>
        <defs>
          <radialGradient id="dragonAuraAwake" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#f43" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="200" cy="140" rx="200" ry="120" fill="url(#dragonAuraAwake)" />
        {/* Dragon head, ready to attack */}
        <motion.g
          animate={{ rotate: [0, -2, 0, 2, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          style={{ transformOrigin: '200px 140px' }}
        >
          {/* Body / neck */}
          <path
            d="M 120 220 Q 150 150 200 120 Q 250 95 280 110 Q 290 120 285 145 Q 270 170 250 175 L 240 200 Q 230 215 210 215 L 150 230 Z"
            fill="#a01818"
            stroke="#3a0606"
            strokeWidth="2"
          />
          {/* Head */}
          <path
            d="M 250 100 Q 290 80 320 95 Q 340 110 335 130 L 305 140 Q 280 150 260 145 Z"
            fill="#a01818"
            stroke="#3a0606"
            strokeWidth="2"
          />
          {/* Open mouth — fangs */}
          <path d="M 295 130 L 300 145 L 305 132 L 310 148 L 315 134 L 320 148 L 325 130"
            stroke="#fff" strokeWidth="2" fill="#5a0a0a" />
          {/* Eye — glowing red */}
          <motion.circle
            cx="285" cy="115" r="4"
            fill="#fff"
            animate={{ opacity: [1, 0.4, 1], r: [4, 5.5, 4] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ filter: 'drop-shadow(0 0 6px #fff)' }}
          />
          {/* Horn */}
          <path d="M 305 95 L 300 75 L 312 80 Z" fill="#3a0606" />
          {/* Spine spikes */}
          <path d="M 200 120 L 195 105 M 220 110 L 217 92 M 240 105 L 240 88"
            stroke="#3a0606" strokeWidth="3" />
          {/* Wing hint */}
          <path
            d="M 180 130 Q 130 100 100 130 Q 110 150 150 145 Z"
            fill="#7a1010"
            opacity="0.8"
          />
        </motion.g>
        {/* Fire breath particles */}
        {[...Array(6)].map((_, i) => (
          <motion.circle
            key={i}
            cx={335 + i * 8}
            cy={140 + i * 2}
            r={2.5}
            fill="#fc4"
            animate={{
              cx: [335 + i * 8, 380 + i * 12],
              cy: [140 + i * 2, 145 + i * 4 + Math.sin(i) * 6],
              opacity: [0, 1, 0],
              r: [2.5, 4, 1],
            }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.15 }}
            style={{ filter: 'drop-shadow(0 0 6px #fc4)' }}
          />
        ))}
      </svg>
    </motion.div>
  );
}

// Boss Dormido — full-screen scene with a sleeping red dragon silhouette.
// Shown when no Boss is currently active. Tab bar is rendered globally in App.
function BossDormido({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-6 pb-32">
      {/* Sleeping dragon silhouette — pulses red aura slowly */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        animate={{ opacity: [0.18, 0.32, 0.18] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg viewBox="0 0 400 300" className="w-full max-w-2xl" style={{ filter: 'drop-shadow(0 0 30px #f43)' }}>
          <defs>
            <radialGradient id="dragonAura" cx="50%" cy="60%" r="50%">
              <stop offset="0%" stopColor="#f43" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="200" cy="180" rx="180" ry="80" fill="url(#dragonAura)" />
          {/* Coiled sleeping dragon body */}
          <path
            d="M 80 200 Q 60 160 120 130 Q 200 100 280 130 Q 340 160 320 200 Q 300 230 240 220 Q 200 215 180 230 Q 140 240 120 230 Q 90 220 80 200 Z"
            fill="#8a1a1a"
            opacity="0.85"
          />
          {/* Spine ridges */}
          <path d="M 130 130 L 145 115 M 170 115 L 185 100 M 215 110 L 230 95 M 260 120 L 275 105"
            stroke="#5a0e0e" strokeWidth="3" fill="none" />
          {/* Closed eye (just a slit) */}
          <ellipse cx="265" cy="155" rx="8" ry="1.5" fill="#000" />
          {/* Slow breath shimmer */}
          <motion.ellipse
            cx="295" cy="165" rx="14" ry="6" fill="none" stroke="#f88" strokeWidth="1"
            animate={{ opacity: [0, 0.6, 0], scale: [0.7, 1.4, 1.8] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeOut' }}
          />
        </svg>
      </motion.div>

      <div className="relative z-10 border-2 border-cyan-mid bg-cyan-deep/40 shadow-glow-cyan p-6 w-full max-w-md text-center backdrop-blur-sm">
        <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l border-t border-cyan-glow" />
        <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r border-b border-cyan-glow" />
        <div className="text-xs tracking-[5px] text-cyan-glow font-bold mb-3">⚠ SYSTEM</div>
        <h1 className="text-2xl text-white font-bold tracking-widest">EL BOSS DUERME</h1>
        <p className="text-sm text-cyan-glow mt-3 font-semibold">
          Aparece el último día del mes
        </p>
        <p className="text-xs text-white/70 mt-1 tracking-wider">
          (período de gracia hasta el día 3 del siguiente)
        </p>
        <button
          onClick={onBack}
          className="mt-5 px-6 py-2 border-2 border-cyan-mid text-cyan-glow font-bold tracking-widest hover:bg-cyan-deep/40 transition-colors"
        >
          ▸ VOLVER
        </button>
      </div>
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
