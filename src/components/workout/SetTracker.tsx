import { useState } from 'react';

type Props = {
  setIndex: number;
  totalSets: number;
  initialWeight: number;
  initialReps: number;
  onComplete: (weight: number, reps: number) => void;
};

export function SetTracker({ setIndex, totalSets, initialWeight, initialReps, onComplete }: Props) {
  const [weight, setWeight] = useState(initialWeight);
  const [reps, setReps] = useState(initialReps);
  return (
    <div className="border border-cyan-mid bg-cyan-deep/30 p-3 font-rajdhani">
      <div className="text-xs text-cyan-glow">SERIE {setIndex + 1} / {totalSets}</div>
      <div className="flex gap-2 mt-2">
        <NumField label="PESO (kg)" value={weight} onChange={setWeight} />
        <NumField label="REPS" value={reps} onChange={setReps} />
      </div>
      <button
        onClick={() => onComplete(weight, reps)}
        className="w-full mt-2 bg-cyan-deep border border-cyan-mid text-white py-2 font-bold tracking-widest"
      >
        ✓ COMPLETAR SERIE
      </button>
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex-1 border border-cyan-mid p-2 text-center">
      <div className="text-[10px] text-cyan-glow">{label}</div>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full text-xl text-white text-center bg-transparent border-none outline-none"
      />
    </div>
  );
}
