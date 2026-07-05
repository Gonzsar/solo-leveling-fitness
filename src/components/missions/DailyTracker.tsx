import { useEffect, useState } from 'react';
import { SystemPanel } from '../system/SystemPanel';
import { db } from '../../db/schema';
import { ensureTodayLog, completeMission, pulseAchievementChecks } from '../../game/missions';
import { stepGoalForWeek } from '../../game/plan';
import { useNotifications } from '../system/NotificationProvider';
import { usePlayerStore } from '../../store/playerStore';
import { playSound, vibrate } from '../../utils/feedback';

// Missions whose fulfillment is driven by real numeric entry here (not tap).
export const TRACKER_MISSION_IDS = ['calories', 'water-3l', 'steps'];

const CAL_TARGET = 1950;
const CAL_TOLERANCE = 100;
const WATER_TARGET = 3000; // ml

export function DailyTracker() {
  const player = usePlayerStore((s) => s.player);
  const reloadPlayer = usePlayerStore((s) => s.load);
  const { showXP, showToast, showAchievement } = useNotifications();

  const [calories, setCalories] = useState('');
  const [waterMl, setWaterMl] = useState(0);
  const [steps, setSteps] = useState('');
  const [done, setDone] = useState<string[]>([]);

  const weekNumber = player
    ? Math.floor((Date.now() - new Date(player.startDate).getTime()) / (1000 * 60 * 60 * 24 * 7)) + 1
    : 1;
  const stepGoal = stepGoalForWeek(weekNumber);

  useEffect(() => {
    (async () => {
      const log = await ensureTodayLog();
      setWaterMl(log.waterMl);
      setCalories(log.caloriesIn != null ? String(log.caloriesIn) : '');
      setSteps(log.steps ? String(log.steps) : '');
      setDone(log.missionsCompleted);
    })();
  }, []);

  const award = async (missionId: string, label: string) => {
    if (done.includes(missionId)) return;
    const r = await completeMission(missionId);
    if (r.total > 0) {
      showXP(r.total);
      showToast({ label: '⚠ MISIÓN COMPLETADA', title: label, xp: r.total });
      playSound('mission');
      vibrate(40);
      setDone((d) => [...d, missionId]);
      await reloadPlayer();
      await pulseAchievementChecks(showAchievement);
    }
  };

  const saveCalories = async () => {
    const val = Number(calories);
    if (!val) return;
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, caloriesIn: val });
    if (Math.abs(val - CAL_TARGET) <= CAL_TOLERANCE) await award('calories', 'Cumplir calorías');
  };

  const addWater = async (delta: number) => {
    const next = Math.max(0, waterMl + delta);
    setWaterMl(next);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, waterMl: next });
    if (next >= WATER_TARGET) await award('water-3l', '3L de agua total');
  };

  const saveSteps = async () => {
    const val = Number(steps);
    if (!val) return;
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, steps: val });
    if (val >= stepGoal) await award('steps', 'Cumplir pasos del día');
  };

  const calDone = done.includes('calories');
  const waterDone = done.includes('water-3l');
  const stepsDone = done.includes('steps');

  return (
    <SystemPanel className="mt-4 py-4">
      <div className="text-sm font-bold tracking-[4px] text-cyan-glow mb-3 text-center" style={{ textShadow: '0 0 8px #2af' }}>
        — REGISTRO DEL DÍA —
      </div>

      {/* Calorías */}
      <div className={`mb-3 ${calDone ? 'opacity-60' : ''}`}>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-cyan-glow font-bold tracking-wider">🔥 CALORÍAS (META {CAL_TARGET} ±{CAL_TOLERANCE})</span>
          {calDone && <span className="text-xs text-green-400 font-bold">✓ +50</span>}
        </div>
        <div className="flex gap-2">
          <input
            type="number" inputMode="numeric" value={calories} placeholder="0"
            onChange={(e) => setCalories(e.target.value)}
            className="flex-1 min-w-0 bg-cyan-deep/40 border border-cyan-mid text-white px-3 py-2 text-lg font-bold outline-none focus:border-cyan-glow"
          />
          <button onClick={saveCalories} className="px-4 border border-cyan-mid text-cyan-glow font-bold tracking-widest hover:bg-cyan-deep/40 shrink-0">OK</button>
        </div>
      </div>

      {/* Agua */}
      <div className={`mb-3 ${waterDone ? 'opacity-60' : ''}`}>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-cyan-glow font-bold tracking-wider">💧 AGUA</span>
          <span className="text-xs text-white font-bold">{(waterMl / 1000).toFixed(2)}L / {(WATER_TARGET / 1000)}L {waterDone && <span className="text-green-400">✓ +25</span>}</span>
        </div>
        <div className="h-2 bg-cyan-deep/70 border border-cyan-mid/40 rounded-sm overflow-hidden mb-2">
          <div className="h-full bg-gradient-to-r from-cyan-deep to-cyan-glow" style={{ width: `${Math.min(100, (waterMl / WATER_TARGET) * 100)}%` }} />
        </div>
        <div className="flex gap-2">
          <button onClick={() => addWater(250)} className="flex-1 border border-cyan-mid text-cyan-glow py-1.5 text-sm font-bold tracking-wider hover:bg-cyan-deep/40">+250ml</button>
          <button onClick={() => addWater(500)} className="flex-1 border border-cyan-mid text-cyan-glow py-1.5 text-sm font-bold tracking-wider hover:bg-cyan-deep/40">+500ml</button>
          <button onClick={() => addWater(-250)} className="px-3 border border-white/30 text-white/60 py-1.5 text-sm font-bold hover:bg-white/5">−</button>
        </div>
      </div>

      {/* Pasos */}
      <div className={stepsDone ? 'opacity-60' : ''}>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-cyan-glow font-bold tracking-wider">👣 PASOS (META {stepGoal.toLocaleString()})</span>
          {stepsDone && <span className="text-xs text-green-400 font-bold">✓ +40</span>}
        </div>
        <div className="flex gap-2">
          <input
            type="number" inputMode="numeric" value={steps} placeholder="0"
            onChange={(e) => setSteps(e.target.value)}
            className="flex-1 min-w-0 bg-cyan-deep/40 border border-cyan-mid text-white px-3 py-2 text-lg font-bold outline-none focus:border-cyan-glow"
          />
          <button onClick={saveSteps} className="px-4 border border-cyan-mid text-cyan-glow font-bold tracking-widest hover:bg-cyan-deep/40 shrink-0">OK</button>
        </div>
      </div>
    </SystemPanel>
  );
}
