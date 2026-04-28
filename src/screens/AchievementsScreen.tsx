import { useEffect, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { db } from '../db/schema';
import type { AchievementTier } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { TabBar } from '../components/ui/TabBar';

const TIER_EMOJI: Record<AchievementTier, string> = {
  bronze: '🥉', silver: '🥈', gold: '🥇', platinum: '🏆', monarch: '👑',
};

export function AchievementsScreen() {
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<AchievementTier | 'all'>('all');
  useEffect(() => {
    db.achievements.toArray().then((arr) => setUnlocked(new Set(arr.map((a) => a.id))));
  }, []);
  const total = ACHIEVEMENTS.length;
  const unlockedCount = unlocked.size;
  const filtered = filter === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.tier === filter);

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">DESBLOQUEADOS</div>
        <div className="text-2xl text-white font-bold">{unlockedCount} / {total}</div>
        <XPBar current={unlockedCount} max={Math.max(total, 1)} className="mt-2" />
        <div className="text-xs">{((unlockedCount / Math.max(total, 1)) * 100).toFixed(1)}% completado</div>
      </SystemPanel>

      <div className="flex gap-1 mt-3 text-[10px] tracking-widest">
        <FilterTab active={filter === 'all'} onClick={() => setFilter('all')}>TODOS</FilterTab>
        <FilterTab active={filter === 'bronze'} onClick={() => setFilter('bronze')}>🥉</FilterTab>
        <FilterTab active={filter === 'silver'} onClick={() => setFilter('silver')}>🥈</FilterTab>
        <FilterTab active={filter === 'gold'} onClick={() => setFilter('gold')}>🥇</FilterTab>
        <FilterTab active={filter === 'platinum'} onClick={() => setFilter('platinum')}>🏆</FilterTab>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-3">
        {filtered.map((a) => {
          const isUnlocked = unlocked.has(a.id);
          if (a.hidden && !isUnlocked) {
            return (
              <div key={a.id} className="aspect-square border border-cyan-mid/30 bg-cyan-deep/20 opacity-30 flex items-center justify-center text-2xl">
                ?
              </div>
            );
          }
          return (
            <div
              key={a.id}
              className={`aspect-square border-2 ${isUnlocked ? 'border-cyan-glow bg-cyan-deep/40 shadow-glow-cyan' : 'border-cyan-mid/30 bg-cyan-deep/20 opacity-40'} flex flex-col items-center justify-center text-center p-2 transition-all`}
              title={a.name}
            >
              <div className="text-2xl mb-1">{TIER_EMOJI[a.tier]}</div>
              <div className="text-[10px] font-semibold text-white leading-tight tracking-wide">{a.name}</div>
            </div>
          );
        })}
      </div>

      <TabBar />
    </div>
  );
}

type FilterTabProps = { children: React.ReactNode; active: boolean; onClick: () => void };
function FilterTab({ children, active, onClick }: FilterTabProps) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-1 ${active ? 'bg-cyan-mid/30 text-white border border-cyan-glow' : 'bg-cyan-deep/30 text-cyan-glow/70'}`}
    >
      {children}
    </button>
  );
}
