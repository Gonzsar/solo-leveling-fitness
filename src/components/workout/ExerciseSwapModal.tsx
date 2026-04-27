import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Exercise } from '../../types/exercise';
import { EXERCISES } from '../../data/exercises';

type Props = {
  current: Exercise | null;
  onClose: () => void;
  onSwap: (newId: string) => void;
};

export function ExerciseSwapModal({ current, onClose, onSwap }: Props) {
  const [chosen, setChosen] = useState<string | null>(null);
  if (!current) return null;
  const alts = current.alternativeIds.map((id) => EXERCISES.find((e) => e.id === id)).filter(Boolean) as Exercise[];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4" onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-cyan-deep/40 border border-cyan-mid shadow-glow-cyan p-4 font-rajdhani"
        >
          <div className="text-[10px] tracking-widest text-cyan-glow">CAMBIAR EJERCICIO</div>
          <div className="text-base font-semibold text-white">{current.name}</div>
          <div className="text-xs text-cyan-glow mt-3 mb-2">Alternativas que trabajan lo mismo:</div>
          <div className="space-y-2">
            {alts.map((alt) => (
              <button
                key={alt.id}
                onClick={() => setChosen(alt.id)}
                className={`w-full text-left p-2 border ${chosen === alt.id ? 'border-cyan-glow bg-cyan-mid/30' : 'border-cyan-mid bg-cyan-deep/30 hover:bg-cyan-deep/50'}`}
              >
                <div className="text-white">{alt.name}</div>
                <div className="text-xs text-cyan-glow">{alt.description.slice(0, 80)}</div>
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={() => onSwap(current.id)} className="flex-1 border border-cyan-mid text-cyan-glow py-2">VOLVER AL ORIGINAL</button>
            <button
              disabled={!chosen}
              onClick={() => chosen && onSwap(chosen)}
              className="flex-1 bg-cyan-deep border border-cyan-mid text-white py-2 disabled:opacity-50"
            >
              GUARDAR
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
