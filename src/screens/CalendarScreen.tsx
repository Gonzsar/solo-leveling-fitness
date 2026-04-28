import { useEffect, useState } from 'react';
import { db } from '../db/schema';
import type { DailyLog } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
import { TabBar } from '../components/ui/TabBar';
import { computeCurrentStreak } from '../game/streak';

export function CalendarScreen() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  useEffect(() => {
    (async () => {
      const all = await db.dailyLogs.toArray();
      setLogs(all);
      setStreak(await computeCurrentStreak());
      const sorted = [...all].sort((a, b) => a.date.localeCompare(b.date));
      let best = 0, current = 0;
      for (const log of sorted) {
        if (log.perfect) current++; else current = 0;
        best = Math.max(best, current);
      }
      setBestStreak(best);
    })();
  }, []);

  const logsByDate = new Map(logs.map((l) => [l.date, l]));
  const days: { date: Date; log?: DailyLog }[] = [];
  for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
    days.push({ date: new Date(d), log: logsByDate.get(d.toISOString().slice(0, 10)) });
  }

  const monthName = today.toLocaleDateString('es', { month: 'long', year: 'numeric' }).toUpperCase();
  const firstDow = (monthStart.getDay() + 6) % 7;

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">RACHA ACTUAL</div>
        <div className="text-4xl text-white font-bold" style={{ textShadow: '0 0 14px #2af' }}>{streak} 🔥</div>
        <div className="text-xs">Bonus +{streak * 5}% XP · Récord: {bestStreak}d</div>
      </SystemPanel>

      <div className="text-center text-base font-bold tracking-[4px] text-white mt-5 mb-3" style={{ textShadow: '0 0 10px #2af' }}>
        {monthName}
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs text-cyan-glow font-bold text-center mb-2">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDow }).map((_, i) => <div key={`empty-${i}`} />)}
        {days.map(({ date, log }) => (
          <div
            key={date.toISOString()}
            className={`aspect-square text-base font-semibold flex items-center justify-center border-2 transition-all ${
              log?.perfect ? 'bg-green-700/50 border-green-400 text-white' :
              log?.isGymDay && log.gymSessionId ? 'bg-cyan-glow/40 border-cyan-glow text-white' :
              log?.isGymDay && !log.gymSessionId && date < today ? 'bg-red-700/40 border-red-400 text-red-200' :
              'bg-cyan-deep/20 border-cyan-mid/30 text-white/70'
            } ${date.toDateString() === today.toDateString() ? 'ring-2 ring-cyan-glow shadow-glow-cyan' : ''}`}
          >
            {date.getDate()}
          </div>
        ))}
      </div>

      <div className="flex justify-around text-xs mt-4 text-white/80 font-semibold">
        <span><span className="text-cyan-glow text-base">■</span> Gym</span>
        <span><span className="text-green-400 text-base">■</span> Perfecto</span>
        <span><span className="text-red-400 text-base">■</span> Falta</span>
      </div>

      <TabBar />
    </div>
  );
}
