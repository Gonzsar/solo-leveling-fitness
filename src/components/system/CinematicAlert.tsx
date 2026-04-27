import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export type CinematicData = {
  id: string;
  type: 'levelUp' | 'rankUp' | 'bossSlain' | 'monarcaUnlock';
  bigText: string;
  subText: string;
  questItalic?: string;
  durationMs?: number;
};

export function CinematicAlert({ data, onDone }: { data: CinematicData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), data.durationMs ?? 2500);
    return () => clearTimeout(t);
  }, [data]);
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,80,160,0.85), rgba(0,0,0,0.95))',
          }}
          onClick={() => setVisible(false)}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 1.1, 1, 1, 1.4], opacity: [0, 1, 1, 1, 0] }}
            transition={{ duration: (data.durationMs ?? 2500) / 1000, times: [0, 0.2, 0.3, 0.85, 1] }}
            className="text-center font-rajdhani"
          >
            <div className="text-xs tracking-[6px] text-cyan-glow">⚠ ALERT · SYSTEM</div>
            <div
              className="text-5xl font-bold text-white tracking-wider my-2"
              style={{ textShadow: '0 0 20px #2af, 0 0 40px #2af' }}
            >
              {data.bigText}
            </div>
            <div className="text-base text-cyan-glow tracking-widest">{data.subText}</div>
            {data.questItalic && (
              <div className="font-cormorant italic text-lg text-cyan-glow mt-3">
                "{data.questItalic}"
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
