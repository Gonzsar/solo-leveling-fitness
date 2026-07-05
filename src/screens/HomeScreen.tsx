import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { SystemMessage } from '../components/system/SystemMessage';
import { MissionList } from '../components/missions/MissionList';
import { DailyTracker } from '../components/missions/DailyTracker';
import { WeeklyMissionPanel } from '../components/missions/WeeklyMissionPanel';
import { DayActions } from '../components/missions/DayActions';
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
      <SystemPanel className="text-center py-5">
        <div className="text-xs tracking-[5px] text-cyan-glow font-bold">⚠ ALERTA · SYSTEM</div>
        <div className="text-sm tracking-[6px] text-cyan-glow font-bold mt-1.5">CAZADOR · RANGO {player.rank}</div>
        <div className="text-5xl font-bold text-white mt-2 tracking-[4px]" style={{ textShadow: '0 0 14px #2af, 0 0 28px #2af' }}>
          NIVEL {player.level}
        </div>
        <XPBar current={player.currentXP} max={nextXP} className="mt-4 h-3.5" />
        <div className="text-sm mt-2 font-semibold tracking-wider">
          XP {player.currentXP} / {nextXP}
        </div>
        <div className="text-xs mt-1 text-cyan-glow tracking-widest font-bold">
          RACHA · {streak} DÍAS
        </div>
      </SystemPanel>

      {todayWorkout && (
        <Link to="/workout">
          <div className="border-2 border-purple-500 bg-purple-900/40 p-4 mt-4 cursor-pointer hover:bg-purple-900/60 transition-colors relative" style={{ boxShadow: '0 0 14px rgba(160,60,255,0.4)' }}>
            <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l-2 border-t-2 border-purple-300" />
            <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r-2 border-b-2 border-purple-300" />
            <div className="text-xs font-bold tracking-[5px] text-purple-300">⚔ HOY · DÍA DE GYM</div>
            <div className="text-xl font-bold text-white mt-1 tracking-wide" style={{ textShadow: '0 0 8px #a3f' }}>"{todayWorkout}"</div>
            <div className="text-xs text-cyan-glow mt-1 font-semibold tracking-wider">▸ TAP PARA INICIAR LA SESIÓN</div>
          </div>
        </Link>
      )}

      <div className="mt-4">
        <MissionList includeGym={!!todayWorkout} />
      </div>

      <DailyTracker />

      <DayActions />

      <WeeklyMissionPanel />
    </div>
  );
}
