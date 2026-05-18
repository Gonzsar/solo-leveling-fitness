import { useEffect, useState } from 'react';
import { WEEKLY_MISSIONS } from '../../data/weeklyMissions';
import { getOrAssignThisWeek, evaluateProgressAndComplete } from '../../game/weeklyMissions';
import { SystemPanel } from '../system/SystemPanel';
import type { WeeklyMissionAssignment, AchievementTier } from '../../types';
import { useNotifications } from '../system/NotificationProvider';
import { applyXP } from '../../game/xp';
import { rankFromLevel } from '../../game/rank';
import { getPlayer, updatePlayer } from '../../db/repository';
import { usePlayerStore } from '../../store/playerStore';
import { playSound } from '../../utils/feedback';

const TIER_COLOR: Record<'medium' | 'hard' | 'epic', string> = {
  medium: 'border-green-500',
  hard: 'border-yellow-500',
  epic: 'border-red-500',
};
const TIER_EMOJI: Record<'medium' | 'hard' | 'epic', string> = { medium: '🟢', hard: '🟡', epic: '🔴' };
const TIER_AS_ACH: Record<'medium' | 'hard' | 'epic', AchievementTier> = {
  medium: 'bronze', hard: 'silver', epic: 'gold',
};

export function WeeklyMissionPanel() {
  const [assign, setAssign] = useState<WeeklyMissionAssignment | null>(null);
  const { showAchievement } = useNotifications();
  const reload = usePlayerStore((s) => s.load);

  useEffect(() => {
    (async () => {
      const a = await getOrAssignThisWeek();
      setAssign(a);
      const completed = await evaluateProgressAndComplete();
      if (completed.length > 0) {
        const player = await getPlayer();
        if (player) {
          let totalXP = 0;
          for (const id of completed) {
            const def = WEEKLY_MISSIONS.find((w) => w.id === id)!;
            totalXP += def.xpReward;
            showAchievement({ name: def.name, tier: TIER_AS_ACH[def.tier], xp: def.xpReward });
            playSound('achievement-gold');
          }
          const result = applyXP(player.totalXP, totalXP, player.level);
          await updatePlayer({
            totalXP: result.totalXP,
            currentXP: result.currentXP,
            level: result.level,
            rank: rankFromLevel(result.level),
          });
          await reload();
        }
        setAssign(await getOrAssignThisWeek());
      }
    })();
  }, [reload, showAchievement]);

  if (!assign) return null;

  return (
    <SystemPanel className="mt-5 py-4">
      <div className="text-sm font-bold tracking-[4px] text-cyan-glow mb-3 text-center" style={{ textShadow: '0 0 8px #2af' }}>
        — MISIONES SEMANALES —
      </div>
      {assign.missions.map((m) => {
        const def = WEEKLY_MISSIONS.find((w) => w.id === m.id);
        if (!def) return null;
        return (
          <div key={m.id} className={`border-l-2 ${TIER_COLOR[m.tier]} bg-cyan-deep/40 px-3 py-2.5 mb-2 ${m.completed ? 'opacity-50 line-through' : ''}`}>
            <div className="flex justify-between items-center">
              <span className="text-sm text-white font-rajdhani font-semibold tracking-wide uppercase">
                {TIER_EMOJI[m.tier]} {def.name}
              </span>
              <span className="text-sm text-cyan-glow font-bold tracking-wider shrink-0 ml-2">+{def.xpReward}</span>
            </div>
            <div className="text-xs text-white/70 mt-0.5 font-rajdhani">{def.description}</div>
            <div className="h-1.5 bg-cyan-deep/70 mt-2 rounded-sm overflow-hidden">
              <div className="h-full bg-cyan-glow transition-all" style={{ width: `${Math.min(100, m.progress * 100)}%`, boxShadow: '0 0 6px #6df' }} />
            </div>
          </div>
        );
      })}
    </SystemPanel>
  );
}
