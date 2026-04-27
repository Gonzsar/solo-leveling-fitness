import { useState } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { Button } from '../components/ui/Button';
import { SystemMessage } from '../components/system/SystemMessage';

export function OnboardingScreen() {
  const initialize = usePlayerStore((s) => s.initialize);
  const [age, setAge] = useState(21);
  const [height, setHeight] = useState(182);
  const [weight, setWeight] = useState(99);
  const [target, setTarget] = useState(80);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl text-white tracking-widest font-bold mb-2">⚔ SOLO LEVELING FITNESS</h1>
      <SystemMessage text="Bienvenido, futuro Cazador. Antes de comenzar, debo conocerte." className="mb-6" />
      <SystemPanel className="w-full max-w-sm">
        <div className="text-cyan-glow text-xs tracking-widest mb-2">DATOS DEL CAZADOR</div>
        <div className="space-y-3">
          <Field label="Edad" value={age} onChange={setAge} />
          <Field label="Altura (cm)" value={height} onChange={setHeight} />
          <Field label="Peso actual (kg)" value={weight} onChange={setWeight} />
          <Field label="Peso objetivo (kg)" value={target} onChange={setTarget} />
        </div>
        <Button
          className="w-full mt-4"
          onClick={() => initialize({ age, height, weight, targetWeight: target })}
        >
          INICIAR DESPERTAR
        </Button>
      </SystemPanel>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-xs text-cyan-glow tracking-wider">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-1 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-1 font-rajdhani"
      />
    </label>
  );
}
