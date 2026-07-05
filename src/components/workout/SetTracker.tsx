import { useState } from 'react';

type Props = {
  setIndex: number;
  totalSets: number;
  initialWeight: number;
  initialReps: number;
  previous?: { weight: number; reps: number } | null;
  onComplete: (weight: number, reps: number) => void;
};

export function SetTracker({ setIndex, totalSets, initialWeight, initialReps, previous, onComplete }: Props) {
  const [weight, setWeight] = useState(initialWeight);
  const [reps, setReps] = useState(initialReps);

  return (
    <div className="border-2 border-cyan-mid bg-cyan-deep/30 p-4 font-rajdhani shadow-glow-cyan relative">
      <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l-2 border-t-2 border-cyan-glow" />
      <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r-2 border-b-2 border-cyan-glow" />

      <div className="flex justify-between items-center">
        <div className="text-sm text-cyan-glow font-bold tracking-widest">SERIE {setIndex + 1} / {totalSets}</div>
        {previous && (
          <div className="text-xs text-white/50 tracking-wider">
            ANTERIOR: <span className="text-white/80 font-semibold">{previous.weight}kg × {previous.reps}</span>
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-3">
        <Stepper label="PESO (KG)" value={weight} step={2.5} onChange={setWeight} />
        <Stepper label="REPS" value={reps} step={1} onChange={setReps} />
      </div>

      <button
        onClick={() => onComplete(weight, reps)}
        className="w-full mt-4 bg-cyan-deep border-2 border-cyan-glow text-white py-3 font-bold tracking-[3px] text-base hover:brightness-125 transition-all"
        style={{ boxShadow: '0 0 12px rgba(108,221,255,0.35)' }}
      >
        ✓ COMPLETAR SERIE
      </button>
    </div>
  );
}

function Stepper({ label, value, step, onChange }: { label: string; value: number; step: number; onChange: (v: number) => void }) {
  const dec = () => onChange(Math.max(0, Math.round((value - step) * 10) / 10));
  const inc = () => onChange(Math.round((value + step) * 10) / 10);
  return (
    <div className="flex-1">
      <div className="text-[10px] text-cyan-glow tracking-widest text-center mb-1">{label}</div>
      <div className="flex items-stretch border border-cyan-mid">
        <button onClick={dec} className="w-10 text-cyan-glow text-2xl font-bold hover:bg-cyan-deep/50 active:bg-cyan-deep/80 shrink-0">−</button>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full min-w-0 text-2xl text-white text-center bg-transparent border-x border-cyan-mid/50 outline-none font-bold"
        />
        <button onClick={inc} className="w-10 text-cyan-glow text-2xl font-bold hover:bg-cyan-deep/50 active:bg-cyan-deep/80 shrink-0">+</button>
      </div>
    </div>
  );
}
