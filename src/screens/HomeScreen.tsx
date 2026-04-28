import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { SystemMessage } from '../components/system/SystemMessage';
import { MissionList } from '../components/missions/MissionList';
import { WeeklyMissionPanel } from '../components/missions/WeeklyMissionPanel';
import { DayActions } from '../components/missions/DayActions';
import { TabBar } from '../components/ui/TabBar';
import { xpToNext } from '../game/xp';
import { workoutDayName } from '../game/plan';
import { computeCurrentStreak } from '../game/streak';
import { pickMessage } from '../game/systemMessages';

export function HomeScreen() {
  const player = usePlayerStore((s) => s.player);
  const [streak, setStreak] = useState(0);
  const [morningMsg, setMorningMsg] = useState<string | null>(null);
  useEffect(() => { computeCurrentStreak().then(setStreak); }, []);
  useEffect(() => {
    // Show System morning message once per day (per browser session)
    const k = 'morning-shown-' + new Date().toISOString().slice(0, 10);
    if (!sessionStorage.getItem(k)) {
      pickMessage('morning').then((m) => {
        if (m) {
          setMorningMsg(m);
          sessionStorage.setItem(k, '1');
        }
      });
    }
  }, []);
  if (!player) return null;
  const nextXP = xpToNext(player.level);
  const todayWorkout = workoutDayName(new Date());

  return (
    <div className="min-h-screen pb-24 px-4 pt-4 max-w-md mx-auto">
      {morningMsg && (
        <div className="mb-3 text-center">
          <SystemMessage text={morningMsg} />
        </div>
      )}
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">⚠ CAZADOR RANGO {player.rank}</div>
        <div className="text-2xl font-bold text-white mt-1" style={{ textShadow: '0 0 10px #2af' }}>
          NIVEL {player.level}
        </div>
        <XPBar current={player.currentXP} max={nextXP} className="mt-2" />
        <div className="text-xs mt-1">
          XP {player.currentXP}/{nextXP} · 🔥 RACHA {streak}d
        </div>
      </SystemPanel>

      {todayWorkout && (
        <Link to="/workout">
          <div className="border border-purple-500 bg-purple-900/30 p-3 mt-4 cursor-pointer hover:bg-purple-900/50">
            <div className="text-[10px] tracking-widest text-purple-300">⚔ HOY · DÍA DE GYM</div>
            <div className="text-base font-semibold text-white">"{todayWorkout}"</div>
            <div className="text-xs text-cyan-glow">Tap para iniciar la sesión</div>
          </div>
        </Link>
      )}

      <div className="mt-4">
        <MissionList includeGym={!!todayWorkout} />
      </div>

      <DayActions />

      <WeeklyMissionPanel />

      <TabBar />
    </div>
  );
}
