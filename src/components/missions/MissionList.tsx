import { useEffect, useState } from 'react';
import { DAILY_MISSIONS } from '../../data/dailyMissions';
import type { DailyMissionTime } from '../../types/dailyMission';
import { MissionItem } from './MissionItem';
import { ensureTodayLog, completeMission, pulseAchievementChecks } from '../../game/missions';
import { useNotifications } from '../system/NotificationProvider';
import { usePlayerStore } from '../../store/playerStore';
import { playSound, vibrate } from '../../utils/feedback';
import { TRACKER_MISSION_IDS } from './DailyTracker';
import { GymDayAnnouncement } from '../system/GymDayAnnouncement';
import { getTodaysWorkout } from '../../data/workoutPlan';

const TIME_LABELS: Record<DailyMissionTime, string> = {
  morning: '— MAÑANA —',
  day: '— DURANTE EL DÍA —',
  night: '— NOCHE —',
  gym: '— DÍA DE GYM · EXTRA —',
};

const KEY_GYM_ANNOUNCED = 'gym-announced-';

export function MissionList({ includeGym }: { includeGym: boolean }) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [gymAnnounce, setGymAnnounce] = useState(false);
  const { showXP, showToast, showAchievement, showCinematic } = useNotifications();
  const reloadPlayer = usePlayerStore((s) => s.load);

  useEffect(() => {
    (async () => {
      const log = await ensureTodayLog();
      setCompleted(log.missionsCompleted);
    })();
  }, []);

  // Detect: morning core missions just got fully completed AND today is gym day
  // AND we haven't announced for this date yet.
  const checkMorningGymTrigger = (newlyCompletedIds: string[]) => {
    if (!includeGym) return;
    const today = new Date().toISOString().slice(0, 10);
    const announceKey = KEY_GYM_ANNOUNCED + today;
    if (sessionStorage.getItem(announceKey)) return;
    const morningCoreIds = DAILY_MISSIONS
      .filter((m) => m.time === 'morning' && m.isCore)
      .map((m) => m.id);
    const allMorningCoreDone = morningCoreIds.every((id) => newlyCompletedIds.includes(id));
    if (allMorningCoreDone) {
      sessionStorage.setItem(announceKey, '1');
      setTimeout(() => setGymAnnounce(true), 600); // tiny delay so XP/toast finishes
    }
  };

  const onComplete = async (id: string, name: string) => {
    const r = await completeMission(id);
    if (r.total > 0) {
      showXP(r.total);
      showToast({ label: '⚠ MISIÓN COMPLETADA', title: name, xp: r.total });
      playSound('mission');
      vibrate(40);
      const newCompleted = [...completed, id];
      setCompleted(newCompleted);
      await reloadPlayer();

      checkMorningGymTrigger(newCompleted);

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

  const todayWorkout = getTodaysWorkout();

  return (
    <>
      <div>
        {groups.map((time) => {
          // Numeric missions (calories/water/steps) are handled by DailyTracker, not tap.
          const list = DAILY_MISSIONS.filter((m) => m.time === time && !TRACKER_MISSION_IDS.includes(m.id));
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
      <GymDayAnnouncement
        open={gymAnnounce}
        onDone={() => setGymAnnounce(false)}
        questName={todayWorkout?.name ?? 'Sesión'}
      />
    </>
  );
}
