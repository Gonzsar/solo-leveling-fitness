import { useEffect, useState } from 'react';

type Props = { seconds: number; onDone?: () => void };

export function RestTimer({ seconds, onDone }: Props) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (remaining <= 0) { onDone?.(); return; }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining, onDone]);
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  return (
    <div className="border border-green-500 bg-green-900/30 p-3 text-center font-rajdhani">
      <div className="text-[10px] text-green-300 tracking-widest">⏱ DESCANSO</div>
      <div className="text-3xl text-white font-bold">{mm}:{ss}</div>
    </div>
  );
}
