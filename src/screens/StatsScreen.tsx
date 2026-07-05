import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { ShadowAvatar } from '../components/shadow/ShadowAvatar';
import { xpToNext } from '../game/xp';
import { recomputeStats } from '../game/stats';
import { nextRankInfo } from '../game/rank';
import { db } from '../db/schema';
import { addWeighIn } from '../db/repository';
import { EXERCISES } from '../data/exercises';
import type { Stats, PR, Mastery } from '../types';
import { playSound, vibrate } from '../utils/feedback';

// Resolve an exercise id to its display name (falls back to the id if not found).
const exName = (id: string) => EXERCISES.find((e) => e.id === id)?.name ?? id;

// Milestone thresholds — stat bars fill toward the NEXT milestone so early
// progress feels visible instead of a tiny sliver against a fixed 200 cap.
const MILESTONES = [10, 25, 50, 100, 150, 200, 300, 500];
function nextMilestone(value: number): number {
  return MILESTONES.find((m) => value < m) ?? MILESTONES[MILESTONES.length - 1];
}

export function StatsScreen() {
  const player = usePlayerStore((s) => s.player);
  const reloadPlayer = usePlayerStore((s) => s.load);
  const [stats, setStats] = useState<Stats | null>(null);
  const [prs, setPrs] = useState<PR[]>([]);
  const [masteries, setMasteries] = useState<Mastery[]>([]);
  const [weighInOpen, setWeighInOpen] = useState(false);

  const refresh = () => {
    recomputeStats().then(setStats);
    db.prs.toArray().then((all) => {
      // Keep only the best PR per exercise, heaviest first
      const best = new Map<string, PR>();
      for (const pr of all) {
        const cur = best.get(pr.exerciseId);
        if (!cur || pr.weight > cur.weight) best.set(pr.exerciseId, pr);
      }
      setPrs([...best.values()].sort((a, b) => b.weight - a.weight));
    });
    db.masteries.toArray().then((m) => setMasteries(m.sort((a, b) => b.level - a.level)));
  };

  useEffect(() => { refresh(); }, []);

  if (!player || !stats) return null;
  const { nextRank, levelsToGo } = nextRankInfo(player.level);
  const lost = player.startWeight - player.currentWeight;
  const toGo = player.currentWeight - player.targetWeight;
  const totalToLose = player.startWeight - player.targetWeight;
  const lossPct = totalToLose > 0 ? Math.max(0, Math.min(100, (lost / totalToLose) * 100)) : 0;

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center py-5">
        <div className="text-xs tracking-[5px] text-cyan-glow font-bold">⚠ CAZADOR</div>
        <div className="text-4xl font-bold text-white mt-1 tracking-[3px]" style={{ textShadow: '0 0 14px #2af, 0 0 28px #2af' }}>
          RANGO {player.rank}
        </div>
        {nextRank && <div className="text-xs text-white/60 mt-1 tracking-wider">▸ PRÓXIMO: RANGO {nextRank} · EN {levelsToGo} NIVELES</div>}
        <XPBar current={player.currentXP} max={xpToNext(player.level)} className="mt-3 h-3" />
        <div className="text-sm mt-1.5 font-semibold tracking-wider">NIVEL {player.level} · XP {player.currentXP}/{xpToNext(player.level)}</div>
      </SystemPanel>

      <div className="mt-4">
        <ShadowAvatar rank={player.rank} />
      </div>

      <SystemPanel className="mt-4 py-4">
        <div className="text-sm font-bold tracking-[4px] text-cyan-glow mb-3 text-center" style={{ textShadow: '0 0 8px #2af' }}>— ATRIBUTOS —</div>
        <StatRow icon="💪" label="FUERZA" value={stats.strength} color="#f73" />
        <StatRow icon="❤️" label="VITALIDAD" value={stats.vitality} color="#f48" />
        <StatRow icon="⚡" label="AGILIDAD" value={stats.agility} color="#fc4" />
        <StatRow icon="🧠" label="DISCIPLINA" value={stats.discipline} color="#6df" />
      </SystemPanel>

      <SystemPanel className="mt-4 py-4">
        <div className="flex justify-between items-center mb-3">
          <div className="text-sm font-bold tracking-[4px] text-cyan-glow" style={{ textShadow: '0 0 8px #2af' }}>PESO</div>
          <button
            onClick={() => setWeighInOpen(true)}
            className="text-xs px-3 py-1 border border-cyan-glow text-cyan-glow font-bold tracking-widest hover:bg-cyan-deep/40 transition-colors"
          >
            ⚖ REGISTRAR
          </button>
        </div>
        <div className="flex justify-between text-sm text-white font-semibold">
          <span className="text-white/60">Inicio<br /><span className="text-white text-base">{player.startWeight}kg</span></span>
          <span className="text-center">Actual<br /><span className="text-cyan-glow text-lg">{player.currentWeight}kg</span></span>
          <span className="text-right text-white/60">Meta<br /><span className="text-green-400 text-base">{player.targetWeight}kg</span></span>
        </div>
        <div className="h-2 bg-cyan-deep/70 mt-3 rounded-sm overflow-hidden border border-cyan-mid/40">
          <div className="h-full bg-gradient-to-r from-green-500 to-green-300" style={{ width: `${lossPct}%`, boxShadow: '0 0 6px #6f9' }} />
        </div>
        <div className="text-xs text-center mt-1.5 tracking-wider">
          {lost > 0 ? (
            <span className="text-green-400 font-bold">↓ {lost.toFixed(1)}kg perdidos · faltan {Math.max(0, toGo).toFixed(1)}kg</span>
          ) : (
            <span className="text-white/60">Registrá tu peso para ver el progreso</span>
          )}
        </div>
      </SystemPanel>

      <SystemPanel className="mt-4 py-4">
        <div className="text-sm font-bold tracking-[4px] text-cyan-glow mb-2 text-center" style={{ textShadow: '0 0 8px #2af' }}>— RÉCORDS (PRs) —</div>
        {prs.length === 0 && <div className="text-xs text-white/60 text-center">Aún no tenés récords. ¡A la carga, Cazador!</div>}
        {prs.slice(0, 8).map((pr) => (
          <div key={pr.exerciseId} className="flex justify-between text-sm text-white py-1 border-b border-cyan-mid/10 last:border-0">
            <span className="font-semibold">{exName(pr.exerciseId)}</span>
            <span className="text-cyan-glow font-bold shrink-0 ml-2">{pr.weight}kg × {pr.reps}</span>
          </div>
        ))}
      </SystemPanel>

      <SystemPanel className="mt-4 py-4">
        <div className="text-sm font-bold tracking-[4px] text-cyan-glow mb-2 text-center" style={{ textShadow: '0 0 8px #2af' }}>— MAESTRÍAS —</div>
        {masteries.length === 0 && <div className="text-xs text-white/60 text-center">Entrená un ejercicio compuesto para ganar maestría</div>}
        {masteries.map((m) => (
          <div key={m.exerciseId} className="py-1.5">
            <div className="flex justify-between text-sm text-white font-semibold">
              <span>{exName(m.exerciseId)}</span>
              <span className="text-cyan-glow shrink-0 ml-2">M{m.level} / 100</span>
            </div>
            <div className="h-1.5 bg-cyan-deep/70 mt-1 rounded-sm overflow-hidden">
              <div className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300" style={{ width: `${m.level}%` }} />
            </div>
          </div>
        ))}
      </SystemPanel>

      <WeighInModal
        open={weighInOpen}
        current={player.currentWeight}
        onClose={() => setWeighInOpen(false)}
        onSave={async (kg) => {
          await addWeighIn(kg);
          await reloadPlayer();
          refresh();
          setWeighInOpen(false);
          playSound('mission');
          vibrate(40);
        }}
      />
    </div>
  );
}

function StatRow({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  const target = nextMilestone(value);
  const prevMilestone = MILESTONES[MILESTONES.indexOf(target) - 1] ?? 0;
  const pct = Math.max(4, Math.min(100, ((value - prevMilestone) / (target - prevMilestone)) * 100));
  return (
    <div className="flex items-center gap-2 my-2">
      <span className="w-6 text-lg">{icon}</span>
      <span className="w-24 text-xs text-cyan-glow font-bold tracking-wider">{label}</span>
      <div className="flex-1 h-2.5 bg-cyan-deep/70 border border-cyan-mid/50 rounded-sm overflow-hidden">
        <div className="h-full transition-all" style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}` }} />
      </div>
      <span className="w-14 text-right text-sm text-white font-bold">{Math.floor(value)}<span className="text-white/40 text-[10px]">/{target}</span></span>
    </div>
  );
}

function WeighInModal({ open, current, onClose, onSave }: { open: boolean; current: number; onClose: () => void; onSave: (kg: number) => void }) {
  const [kg, setKg] = useState(current);
  useEffect(() => { if (open) setKg(current); }, [open, current]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xs bg-cyan-deep/40 backdrop-blur-md border-2 border-cyan-mid shadow-glow-cyan p-5 font-rajdhani text-center"
          >
            <span className="absolute -top-px -left-px h-3 w-3 border-l-2 border-t-2 border-cyan-glow" />
            <span className="absolute -bottom-px -right-px h-3 w-3 border-r-2 border-b-2 border-cyan-glow" />
            <div className="text-xs tracking-[4px] text-cyan-glow font-bold">⚖ REGISTRAR PESO</div>
            <div className="flex items-center justify-center gap-3 mt-4">
              <button onClick={() => setKg((k) => Math.round((k - 0.1) * 10) / 10)} className="w-10 h-10 border border-cyan-mid text-cyan-glow text-2xl font-bold hover:bg-cyan-deep/40">−</button>
              <input
                type="number" step="0.1" value={kg}
                onChange={(e) => setKg(Number(e.target.value))}
                className="w-24 text-3xl text-white text-center bg-transparent border-b-2 border-cyan-mid outline-none font-bold"
              />
              <button onClick={() => setKg((k) => Math.round((k + 0.1) * 10) / 10)} className="w-10 h-10 border border-cyan-mid text-cyan-glow text-2xl font-bold hover:bg-cyan-deep/40">+</button>
            </div>
            <div className="text-xs text-white/50 mt-1">kg</div>
            <div className="flex gap-2 mt-5">
              <button onClick={onClose} className="flex-1 py-2.5 border border-white/30 text-white/70 font-bold tracking-widest text-sm hover:bg-white/5">CANCELAR</button>
              <button onClick={() => onSave(kg)} className="flex-1 py-2.5 bg-cyan-deep border border-cyan-glow text-white font-bold tracking-widest text-sm hover:brightness-125">GUARDAR</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
