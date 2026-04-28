import { useEffect, useState } from 'react';
import { DAILY_MISSIONS } from '../../data/dailyMissions';
import type { DailyMissionTime } from '../../types/dailyMission';
import { MissionItem } from './MissionItem';
import { ensureTodayLog, completeMission, pulseAchievementChecks } from '../../game/missions';
import { useNotifications } from '../system/NotificationProvider';
import { usePlayerStore } from '../../store/playerStore';
import { playSound, vibrate } from '../../utils/feedback';

const TIME_LABELS: Record<DailyMissionTime, string> = {
  morning: '— MAÑANA —',
  day: '— DURANTE EL DÍA —',
  night: '— NOCHE —',
  gym: '— DÍA DE GYM · EXTRA —',
};

export function MissionList({ includeGym }: { includeGym: boolean }) {
  const [completed, setCompleted] = useState<string[]>([]);
  const { showXP, showToast, showAchievement, showCinematic } = useNotifications();
  const reloadPlayer = usePlayerStore((s) => s.load);

  useEffect(() => {
    (async () => {
      const log = await ensureTodayLog();
      setCompleted(log.missionsCompleted);
    })();
  }, []);

  const onComplete = async (id: string, name: string) => {
    const r = await completeMission(id);
    if (r.total > 0) {
      showXP(r.total);
      showToast({ label: '⚠ MISIÓN COMPLETADA', title: name, xp: r.total });
      playSound('mission');
      vibrate(40);
      setCompleted((c) => [...c, id]);
      await reloadPlayer();
      // Level up cinematic
      if (r.leveledUp) {
        showCinematic({
          type: 'levelUp',
          bigText: '¡SUBISTE DE NIVEL!',
          subText: `NIVEL ${r.fromLevel} → NIVEL ${r.toLevel}`,
          fromValue: String(r.fromLevel),
          toValue: String(r.toLevel),
          questItalic: 'El sendero continúa',
          durationMs: 4000,
        });
        playSound('level-up');
        vibrate([60, 40, 80]);
      }
      // Rank up cinematic — fires AFTER level up (queued)
      if (r.rankChanged) {
        setTimeout(() => {
          showCinematic({
            type: 'rankUp',
            bigText: '¡HAS ASCENDIDO!',
            subText: `CAZADOR · RANGO ${r.toRank}`,
            fromValue: r.fromRank,
            toValue: r.toRank,
            questItalic: 'El Sistema te observa con nuevos ojos',
            durationMs: 5000,
          });
          playSound('rank-up');
          vibrate([100, 60, 100, 60, 100]);
        }, 4200);
      }
      await pulseAchievementChecks(showAchievement);
    }
  };

  const groups: DailyMissionTime[] = includeGym
    ? ['morning', 'day', 'night', 'gym']
    : ['morning', 'day', 'night'];

  return (
    <div>
      {groups.map((time) => {
        const list = DAILY_MISSIONS.filter((m) => m.time === time);
        return (
          <div key={time} className="mb-5">
            <div className="text-sm font-bold tracking-[4px] text-cyan-glow mb-2.5 text-center" style={{ textShadow: '0 0 8px #2af' }}>
              {TIME_LABELS[time]}
            </div>
            {list.map((m) => (
              <MissionItem
                key={m.id}
                mission={m}
                done={completed.includes(m.id)}
                onComplete={() => onComplete(m.id, m.name)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
