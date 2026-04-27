import { useEffect, useState } from 'react';
import { DAILY_MISSIONS } from '../../data/dailyMissions';
import type { DailyMissionTime } from '../../types/dailyMission';
import { MissionItem } from './MissionItem';
import { ensureTodayLog, completeMission, pulseAchievementChecks } from '../../game/missions';
import { useNotifications } from '../system/NotificationProvider';
import { usePlayerStore } from '../../store/playerStore';
import { playSound, vibrate } from '../../utils/feedback';

const TIME_LABELS: Record<DailyMissionTime, string> = {
  morning: '🌅 MAÑANA',
  day: '☀️ DURANTE EL DÍA',
  night: '🌙 NOCHE',
  gym: '🏋️ DÍA DE GYM (EXTRA)',
};

export function MissionList({ includeGym }: { includeGym: boolean }) {
  const [completed, setCompleted] = useState<string[]>([]);
  const { showXP, showToast, showAchievement } = useNotifications();
  const reloadPlayer = usePlayerStore((s) => s.load);

  useEffect(() => {
    (async () => {
      const log = await ensureTodayLog();
      setCompleted(log.missionsCompleted);
    })();
  }, []);

  const onComplete = async (id: string, name: string) => {
    const { total } = await completeMission(id);
    if (total > 0) {
      showXP(total);
      showToast({ label: '⚠ MISIÓN COMPLETADA', title: name, xp: total });
      playSound('mission');
      vibrate(40);
      setCompleted((c) => [...c, id]);
      await reloadPlayer();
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
          <div key={time} className="mb-4">
            <div className="text-xs tracking-widest text-cyan-glow mb-2">{TIME_LABELS[time]}</div>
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
