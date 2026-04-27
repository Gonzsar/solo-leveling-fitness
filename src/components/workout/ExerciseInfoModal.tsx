import { motion, AnimatePresence } from 'framer-motion';
import type { Exercise } from '../../types/exercise';

type Props = { exercise: Exercise | null; onClose: () => void };

export function ExerciseInfoModal({ exercise, onClose }: Props) {
  return (
    <AnimatePresence>
      {exercise && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-cyan-deep/40 border border-cyan-mid shadow-glow-cyan p-4 max-h-[90vh] overflow-y-auto font-rajdhani"
          >
            <div className="text-[10px] tracking-widest text-cyan-glow">⚠ INFO · {exercise.name.toUpperCase()}</div>
            <img
              src={exercise.demoGifPath}
              alt={exercise.name}
              className="w-full mt-3 border border-cyan-mid bg-black"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <Section label="DESCRIPCIÓN">{exercise.description}</Section>
            <Section label="MÚSCULOS QUE TRABAJA">
              <ul className="list-disc ml-5">{exercise.primaryMuscles.map((m) => <li key={m}>{m}</li>)}</ul>
            </Section>
            <Section label="CLAVES DE TÉCNICA">
              <ul className="list-disc ml-5">{exercise.formCues.map((c) => <li key={c}>{c}</li>)}</ul>
            </Section>
            <Section label="ERRORES COMUNES">
              <ul className="list-disc ml-5">{exercise.commonMistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            </Section>
            {exercise.videoUrl && (
              <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer" className="block text-center mt-3 text-cyan-glow underline">
                🎥 Ver video en YouTube
              </a>
            )}
            <button onClick={onClose} className="w-full mt-4 bg-cyan-deep border border-cyan-mid text-white py-2 font-semibold">
              CERRAR
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <div className="text-[10px] tracking-widest text-cyan-glow">{label}</div>
      <div className="text-sm text-white mt-1">{children}</div>
    </div>
  );
}
