import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { db } from '../db/schema';
import { SystemPanel } from '../components/system/SystemPanel';
import { TabBar } from '../components/ui/TabBar';
import { usePlayerStore } from '../store/playerStore';

export function ChartsScreen() {
  const player = usePlayerStore((s) => s.player);
  const [weightData, setWeightData] = useState<{ date: string; kg: number }[]>([]);
  const [xpData, setXpData] = useState<{ date: string; xp: number }[]>([]);

  useEffect(() => {
    (async () => {
      const bosses = await db.bosses.toArray();
      const wd = bosses.map((b) => ({ date: b.monthYear, kg: b.weight }));
      if (player) wd.unshift({ date: player.startDate.slice(0, 7), kg: player.startWeight });
      setWeightData(wd.sort((a, b) => a.date.localeCompare(b.date)));

      const logs = await db.dailyLogs.orderBy('date').reverse().limit(60).toArray();
      setXpData(logs.reverse().map((l) => ({ date: l.date.slice(5), xp: l.xpEarnedToday })));
    })();
  }, [player]);

  if (!player) return null;

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel>
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">📉 EVOLUCIÓN DEL PESO</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={weightData}>
            <XAxis dataKey="date" stroke="#6df" tick={{ fontSize: 10 }} />
            <YAxis stroke="#6df" tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#000', border: '1px solid #2af', color: '#fff', fontSize: 11 }} />
            <ReferenceLine y={player.targetWeight} stroke="#6f9" strokeDasharray="3 3" label={{ value: `Meta ${player.targetWeight}`, fill: '#6f9', fontSize: 10 }} />
            <Line type="monotone" dataKey="kg" stroke="#6df" strokeWidth={2} dot={{ fill: '#6df', r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">📊 XP POR DÍA (60d)</div>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={xpData}>
            <XAxis dataKey="date" stroke="#6df" tick={{ fontSize: 9 }} />
            <YAxis stroke="#6df" tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#000', border: '1px solid #2af', color: '#fff', fontSize: 11 }} />
            <Line type="monotone" dataKey="xp" stroke="#26f" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </SystemPanel>

      <TabBar />
    </div>
  );
}
