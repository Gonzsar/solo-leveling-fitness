import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { Button } from '../components/ui/Button';
import { SystemMessage } from '../components/system/SystemMessage';
import { playSound, vibrate } from '../utils/feedback';

type Phase = 'logo' | 'form' | 'awakening';

// Onboarding flow with cinematic intro:
// 1. Logo glows in
// 2. Form fades up
// 3. "INICIAR DESPERTAR" → flash + sound + persist player → app routes to home
export function OnboardingScreen() {
  const initialize = usePlayerStore((s) => s.initialize);
  const [phase, setPhase] = useState<Phase>('logo');
  const [age, setAge] = useState(21);
  const [height, setHeight] = useState(182);
  const [weight, setWeight] = useState(99);
  const [target, setTarget] = useState(80);

  useEffect(() => {
    const t = setTimeout(() => setPhase('form'), 2200);
    return () => clearTimeout(t);
  }, []);

  const onAwaken = async () => {
    setPhase('awakening');
    playSound('rank-up'); // dungeon-opening feel
    vibrate([120, 80, 120]);
    // Let the awakening animation play before persisting
    await new Promise((r) => setTimeout(r, 2400));
    await initialize({ age, height, weight, targetWeight: target });
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center p-6">
      {/* Background pulse during awakening */}
      <AnimatePresence>
        {phase === 'awakening' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.7, 1, 0.5] }}
            transition={{ duration: 2.4, times: [0, 0.4, 0.7, 1] }}
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(0,120,255,0.4) 0%, rgba(0,0,0,0) 70%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Title — always visible, but glow intensifies during awakening */}
      <motion.h1
        initial={{ opacity: 0, scale: 0.85, filter: 'blur(8px)' }}
        animate={{
          opacity: 1,
          scale: phase === 'awakening' ? [1, 1.05, 0.95, 1] : 1,
          filter: 'blur(0px)',
        }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="text-3xl sm:text-4xl text-white tracking-[5px] font-bold mb-3 relative z-10 text-center"
        style={{
          textShadow: phase === 'awakening'
            ? '0 0 24px #6df, 0 0 48px #2af, 0 0 72px #2af'
            : '0 0 14px #2af, 0 0 28px #2af',
        }}
      >
        ⚔ SOLO LEVELING FITNESS
      </motion.h1>

      {/* Decorative line */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
        className="h-px bg-cyan-glow w-48 mb-6 relative z-10"
        style={{ boxShadow: '0 0 8px #6df' }}
      />

      <AnimatePresence>
        {phase === 'logo' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1.0, duration: 0.6 }}
            className="text-center relative z-10"
          >
            <SystemMessage text="Bienvenido, futuro Cazador. El Sistema te observa." className="text-base sm:text-lg" />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'form' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm relative z-10"
          >
            <div className="mb-3 text-center">
              <SystemMessage text="Antes de comenzar, debo conocerte." className="text-sm" />
            </div>
            <SystemPanel className="py-5">
              <div className="text-cyan-glow text-xs tracking-[4px] font-bold mb-3">DATOS DEL CAZADOR</div>
              <div className="space-y-3">
                <Field label="EDAD" value={age} onChange={setAge} />
                <Field label="ALTURA (CM)" value={height} onChange={setHeight} />
                <Field label="PESO ACTUAL (KG)" value={weight} onChange={setWeight} />
                <Field label="PESO OBJETIVO (KG)" value={target} onChange={setTarget} />
              </div>
              <Button className="w-full mt-5 text-sm tracking-[3px]" onClick={onAwaken}>
                ▸ INICIAR DESPERTAR
              </Button>
            </SystemPanel>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'awakening' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 text-center"
          >
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="text-xs tracking-[8px] text-cyan-glow font-bold mb-3"
            >
              ⚠ DESPERTANDO
            </motion.div>
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                textShadow: [
                  '0 0 14px #2af',
                  '0 0 36px #6df',
                  '0 0 14px #2af',
                ],
              }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="text-2xl text-white font-bold tracking-widest"
            >
              EL SISTEMA TE RECONOCE
            </motion.div>
            {/* Particles streaming inward */}
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-cyan-glow pointer-events-none"
                initial={{
                  x: Math.cos(i * (Math.PI * 2 / 12)) * 400,
                  y: Math.sin(i * (Math.PI * 2 / 12)) * 400,
                  opacity: 0,
                }}
                animate={{ x: 0, y: 0, opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, delay: i * 0.05, ease: 'easeIn' }}
                style={{ left: '50%', top: '50%', boxShadow: '0 0 10px #6df' }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-[10px] text-cyan-glow tracking-[3px] font-bold">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-1 bg-cyan-deep/30 border border-cyan-mid text-white px-3 py-2 font-rajdhani font-semibold text-base focus:outline-none focus:border-cyan-glow focus:shadow-glow-cyan transition-all"
      />
    </label>
  );
}
