import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

type Props = { open: boolean; onDone: () => void; questName: string };

// Anime-style "DÍA DE GIMNASIO" full-screen announcement.
// Triggered when the user completes their morning core missions on a gym day,
// to dramatize the upcoming challenge.
export function GymDayAnnouncement({ open, onDone, questName }: Props) {
  const [visible, setVisible] = useState(open);
  useEffect(() => {
    if (!open) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 4200);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[55] bg-black flex flex-col items-center justify-center cursor-pointer overflow-hidden"
          onClick={() => setVisible(false)}
        >
          {/* Diagonal speed lines anime-style */}
          <div className="absolute inset-0 pointer-events-none opacity-50">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute h-px bg-gradient-to-r from-transparent via-orange-400 to-transparent"
                style={{
                  top: `${(i * 4.5) % 100}%`,
                  left: '-100%',
                  width: '300%',
                  transform: 'rotate(-15deg)',
                }}
                initial={{ x: 0 }}
                animate={{ x: '50%' }}
                transition={{ duration: 0.8, delay: i * 0.04, repeat: Infinity, ease: 'linear' }}
              />
            ))}
          </div>

          {/* Radial flash */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.6, 0.3] }}
            transition={{ duration: 1.5 }}
            style={{ background: 'radial-gradient(ellipse at center, rgba(255,150,30,0.6), rgba(0,0,0,0))' }}
          />

          {/* Muscle/dumbbell icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: [0, 1.4, 1], rotate: [-180, 10, 0] }}
            transition={{ duration: 0.8, type: 'spring' }}
            className="text-8xl mb-4 relative z-10"
            style={{ filter: 'drop-shadow(0 0 20px #f93)' }}
          >
            🏋️
          </motion.div>

          {/* Big text */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0, y: 50 }}
            animate={{ scale: [0.3, 1.15, 1], opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="relative z-10 text-center font-rajdhani"
          >
            <div className="text-xs tracking-[8px] text-orange-300 font-bold mb-2">⚔ ALERT · SYSTEM</div>
            <div
              className="text-5xl sm:text-6xl font-bold text-white tracking-[3px]"
              style={{ textShadow: '0 0 24px #f93, 0 0 48px #f43, 0 0 72px #f43' }}
            >
              DÍA DE
            </div>
            <div
              className="text-6xl sm:text-7xl font-bold text-white tracking-[4px] mt-1"
              style={{ textShadow: '0 0 24px #f93, 0 0 48px #f43, 0 0 72px #f43' }}
            >
              GIMNASIO
            </div>
          </motion.div>

          {/* Quest name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5 }}
            className="font-cormorant italic text-2xl text-orange-200 mt-6 relative z-10"
          >
            "{questName}"
          </motion.div>

          {/* Subtitle */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.6, 1] }}
            transition={{ delay: 1.5, duration: 1.5 }}
            className="text-sm text-orange-300 tracking-[5px] font-bold mt-4 relative z-10"
          >
            ▸ ¿ESTÁS PREPARADO?
          </motion.div>

          {/* Tap to skip hint */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 2.5 }}
            className="absolute bottom-10 text-xs text-white/50 tracking-widest"
          >
            tap para continuar
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
