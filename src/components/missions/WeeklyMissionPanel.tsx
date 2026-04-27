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
    <SystemPanel className="mt-4">
      <div className="text-[10px] tracking-widest text-cyan-glow mb-2">📆 MISIONES SEMANALES</div>
      {assign.missions.map((m) => {
        const def = WEEKLY_MISSIONS.find((w) => w.id === m.id);
        if (!def) return null;
        return (
          <div key={m.id} className={`border-l-2 ${TIER_COLOR[m.tier]} bg-cyan-deep/30 p-2 mb-1.5 ${m.completed ? 'opacity-50' : ''}`}>
            <div className="flex justify-between text-xs">
              <span className="text-white">{TIER_EMOJI[m.tier]} {def.name}</span>
              <span className="text-cyan-glow">+{def.xpReward}</span>
            </div>
            <div className="text-[10px] text-white/60">{def.description}</div>
            <div className="h-1 bg-cyan-deep/70 mt-1">
              <div className="h-full bg-cyan-glow" style={{ width: `${Math.min(100, m.progress * 100)}%` }} />
            </div>
          </div>
        );
      })}
    </SystemPanel>
  );
}
