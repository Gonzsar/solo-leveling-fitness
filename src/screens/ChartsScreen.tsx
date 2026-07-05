import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid, Area, AreaChart } from 'recharts';
import { db } from '../db/schema';
import { SystemPanel } from '../components/system/SystemPanel';
import { usePlayerStore } from '../store/playerStore';

export function ChartsScreen() {
  const player = usePlayerStore((s) => s.player);
  const [weightData, setWeightData] = useState<{ date: string; kg: number }[]>([]);
  const [xpData, setXpData] = useState<{ date: string; xp: number }[]>([]);

  useEffect(() => {
    (async () => {
      // Weight chart: prefer explicit weigh-ins; fall back to boss records.
      const weighIns = await db.weighIns.orderBy('date').toArray();
      const bosses = await db.bosses.toArray();
      const points = new Map<string, number>();
      if (player) points.set(player.startDate.slice(0, 10), player.startWeight);
      for (const b of bosses) points.set(b.monthYear + '-28', b.weight);
      for (const w of weighIns) points.set(w.date, w.kg);
      const wd = [...points.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, kg]) => ({ date: date.slice(5), kg }));
      setWeightData(wd);

      const logs = await db.dailyLogs.orderBy('date').reverse().limit(60).toArray();
      setXpData(logs.reverse().map((l) => ({ date: l.date.slice(5), xp: l.xpEarnedToday })));
    })();
  }, [player]);

  if (!player) return null;

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <div className="text-center mb-5">
        <div className="text-xs tracking-[5px] text-cyan-glow font-bold">⚠ ESTADÍSTICAS · SYSTEM</div>
        <div className="text-2xl font-bold text-white tracking-wider mt-1" style={{ textShadow: '0 0 10px #2af' }}>
          DATOS DEL CAZADOR
        </div>
      </div>

      <SystemPanel className="py-5">
        <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3 text-center">— EVOLUCIÓN DEL PESO —</div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={weightData} margin={{ top: 5, right: 12, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6df" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#6df" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(40,170,255,0.15)" />
            <XAxis dataKey="date" stroke="#6df" tick={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 600 }} />
            <YAxis stroke="#6df" tick={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 600 }} />
            <Tooltip
              contentStyle={{
                background: 'rgba(0,30,60,0.95)',
                border: '1px solid #2af',
                boxShadow: '0 0 14px rgba(40,170,255,0.6)',
                color: '#fff',
                fontFamily: 'Rajdhani',
                fontSize: 13,
                fontWeight: 600,
              }}
            />
            <ReferenceLine
              y={player.targetWeight}
              stroke="#6f9"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: `META · ${player.targetWeight} KG`,
                fill: '#6f9',
                fontSize: 11,
                fontFamily: 'Rajdhani',
                fontWeight: 700,
                position: 'insideTopRight',
                offset: 8,
              }}
            />
            <Area
              type="monotone"
              dataKey="kg"
              stroke="#6df"
              strokeWidth={2.5}
              fill="url(#weightGrad)"
              dot={{ fill: '#6df', r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: '#fff', stroke: '#6df', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </SystemPanel>

      <SystemPanel className="mt-4 py-5">
        <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-3 text-center">— XP POR DÍA · 60d —</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={xpData} margin={{ top: 5, right: 12, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(40,170,255,0.15)" />
            <XAxis dataKey="date" stroke="#6df" tick={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 600 }} />
            <YAxis stroke="#6df" tick={{ fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 600 }} />
            <Tooltip
              contentStyle={{
                background: 'rgba(0,30,60,0.95)',
                border: '1px solid #2af',
                color: '#fff',
                fontFamily: 'Rajdhani',
                fontSize: 13,
                fontWeight: 600,
              }}
            />
            <Line
              type="monotone"
              dataKey="xp"
              stroke="#26f"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#6df' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </SystemPanel>

    </div>
  );
}
