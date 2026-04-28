import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Exercise } from '../../types/exercise';

type Props = { exercise: Exercise | null; onClose: () => void };

// Animated SVG silhouette placeholder shown when the GIF asset is missing.
// Highlights the primary muscle group with a pulsing red overlay.
function ExerciseSilhouette({ muscles }: { muscles: string[] }) {
  const groups = muscles.map((m) => m.toLowerCase()).join(' ');
  const isUpper = /pecho|hombro|tríceps|bíceps|espalda|lat|trapecio/.test(groups);
  const isLegs = /pierna|cuádricep|isquio|glúteo|cadera|gemelo|pantorrilla/.test(groups);
  const isCore = /abdomen|core|lumbar|oblicuo|plancha/.test(groups);

  return (
    <div className="relative w-full h-48 bg-black border border-cyan-mid flex items-center justify-center overflow-hidden">
      <svg viewBox="0 0 100 200" className="h-44">
        {/* Body silhouette */}
        <ellipse cx="50" cy="22" rx="11" ry="13" fill="#1a3a5a" stroke="#2a6a9a" strokeWidth="0.6" />
        <path d="M 35 36 Q 30 60 28 95 L 32 130 L 30 175 L 38 175 L 42 130 L 50 95 L 58 130 L 62 175 L 70 175 L 68 130 L 72 95 Q 70 60 65 36 Z"
          fill="#1a3a5a" stroke="#2a6a9a" strokeWidth="0.6" />
        <path d="M 30 42 L 18 80 L 22 95 M 70 42 L 82 80 L 78 95"
          stroke="#2a6a9a" strokeWidth="0.6" fill="#1a3a5a" />

        {/* Highlighted region — pulses */}
        {isUpper && (
          <motion.path
            d="M 32 38 Q 50 50 68 38 L 70 70 Q 50 76 30 70 Z"
            fill="#f43"
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}
        {isLegs && (
          <motion.path
            d="M 32 130 L 38 175 L 42 175 L 46 130 Z M 54 130 L 58 175 L 62 175 L 68 130 Z"
            fill="#f43"
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}
        {isCore && (
          <motion.ellipse
            cx="50" cy="80" rx="14" ry="20"
            fill="#f43"
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        )}
      </svg>
      <div className="absolute bottom-1 right-2 text-[9px] tracking-widest text-cyan-glow/60 font-bold">
        SISTEMA · DEMOSTRACIÓN PRÓXIMAMENTE
      </div>
    </div>
  );
}

export function ExerciseInfoModal({ exercise, onClose }: Props) {
  const [gifFailed, setGifFailed] = useState(false);
  return (
    <AnimatePresence
      onExitComplete={() => setGifFailed(false)}
    >
      {exercise && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-cyan-deep/40 backdrop-blur-md border-2 border-cyan-mid shadow-glow-cyan p-5 max-h-[90vh] overflow-y-auto font-rajdhani"
          >
            <span className="absolute -top-px -left-px h-3 w-3 border-l-2 border-t-2 border-cyan-glow" />
            <span className="absolute -bottom-px -right-px h-3 w-3 border-r-2 border-b-2 border-cyan-glow" />
            <div className="text-xs tracking-[3px] text-cyan-glow font-bold">⚠ INFO · SYSTEM</div>
            <div className="text-xl text-white font-bold tracking-wide mt-1 mb-3" style={{ textShadow: '0 0 8px #2af' }}>
              {exercise.name}
            </div>
            {gifFailed ? (
              <ExerciseSilhouette muscles={exercise.primaryMuscles} />
            ) : (
              <img
                src={exercise.demoGifPath}
                alt={exercise.name}
                className="w-full border border-cyan-mid bg-black"
                onError={() => setGifFailed(true)}
              />
            )}
            <Section label="— DESCRIPCIÓN —">{exercise.description}</Section>
            <Section label="— MÚSCULOS QUE TRABAJA —">
              <ul className="list-disc ml-5">{exercise.primaryMuscles.map((m) => <li key={m}>{m}</li>)}</ul>
            </Section>
            <Section label="— CLAVES DE TÉCNICA —">
              <ul className="list-disc ml-5">{exercise.formCues.map((c) => <li key={c}>{c}</li>)}</ul>
            </Section>
            <Section label="— ERRORES COMUNES —">
              <ul className="list-disc ml-5">{exercise.commonMistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            </Section>
            {exercise.videoUrl && (
              <a
                href={exercise.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center mt-4 text-cyan-glow underline text-sm font-semibold tracking-wider"
              >
                🎥 VER VIDEO EN YOUTUBE
              </a>
            )}
            <button
              onClick={onClose}
              className="w-full mt-5 bg-cyan-deep border-2 border-cyan-mid text-white py-2.5 font-bold tracking-widest hover:brightness-125 transition-all"
            >
              ▸ CERRAR
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <div className="text-xs tracking-[3px] text-cyan-glow font-bold mb-1.5">{label}</div>
      <div className="text-sm text-white leading-relaxed">{children}</div>
    </div>
  );
}
