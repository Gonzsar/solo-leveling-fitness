import { useEffect, useState } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { ShadowAvatar } from '../components/shadow/ShadowAvatar';
import { TabBar } from '../components/ui/TabBar';
import { xpToNext } from '../game/xp';
import { recomputeStats } from '../game/stats';
import { nextRankInfo } from '../game/rank';
import { db } from '../db/schema';
import type { Stats, PR, Mastery } from '../types';

export function StatsScreen() {
  const player = usePlayerStore((s) => s.player);
  const [stats, setStats] = useState<Stats | null>(null);
  const [prs, setPrs] = useState<PR[]>([]);
  const [masteries, setMasteries] = useState<Mastery[]>([]);

  useEffect(() => {
    recomputeStats().then(setStats);
    db.prs.toArray().then(setPrs);
    db.masteries.toArray().then(setMasteries);
  }, []);

  if (!player || !stats) return null;
  const { nextRank, levelsToGo } = nextRankInfo(player.level);

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">CAZADOR</div>
        <div className="text-3xl font-bold text-white" style={{ textShadow: '0 0 12px #2af' }}>RANGO {player.rank}</div>
        {nextRank && <div className="text-xs text-white/60">→ Próximo: {nextRank} (en {levelsToGo} niveles)</div>}
        <XPBar current={player.currentXP} max={xpToNext(player.level)} className="mt-2" />
        <div className="text-xs">NIVEL {player.level} · XP {player.currentXP}/{xpToNext(player.level)}</div>
      </SystemPanel>

      <div className="mt-4">
        <ShadowAvatar rank={player.rank} />
      </div>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">STATS</div>
        <StatRow icon="💪" label="FUERZA" value={stats.strength} max={200} color="#f73" />
        <StatRow icon="❤️" label="VITALIDAD" value={stats.vitality} max={200} color="#f48" />
        <StatRow icon="⚡" label="AGILIDAD" value={stats.agility} max={200} color="#fc4" />
        <StatRow icon="🧠" label="DISCIPLINA" value={stats.discipline} max={200} color="#6df" />
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">PRs ACTIVOS</div>
        {prs.length === 0 ? <div className="text-xs text-white/60">Aún no tenés PRs registrados</div> : null}
        {prs.slice(0, 5).map((pr) => (
          <div key={pr.exerciseId + pr.date} className="text-xs text-white">
            {pr.exerciseId} · {pr.weight}kg × {pr.reps}
          </div>
        ))}
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">MAESTRÍAS</div>
        {masteries.length === 0 ? <div className="text-xs text-white/60">Aún no entrenaste un compound</div> : null}
        {masteries.map((m) => (
          <div key={m.exerciseId} className="text-xs text-white flex justify-between">
            <span>{m.exerciseId}</span><span className="text-cyan-glow">M{m.level}</span>
          </div>
        ))}
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-1">PESO</div>
        <div className="flex justify-between text-xs text-white">
          <span>Inicio: {player.startWeight}kg</span>
          <span>Hoy: {player.currentWeight}kg</span>
          <span className={player.currentWeight < player.startWeight ? 'text-green-400' : 'text-white/60'}>
            {player.currentWeight - player.startWeight > 0 ? '+' : ''}{(player.currentWeight - player.startWeight).toFixed(1)}
          </span>
        </div>
      </SystemPanel>

      <TabBar />
    </div>
  );
}

function StatRow({ icon, label, value, max, color }: { icon: string; label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="flex items-center gap-2 text-xs my-1">
      <span className="w-6">{icon}</span>
      <span className="w-24 text-cyan-glow">{label}</span>
      <div className="flex-1 h-1.5 bg-cyan-deep/70 border border-cyan-mid">
        <div className="h-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="w-10 text-right text-white">{value.toFixed(1)}</span>
    </div>
  );
}
