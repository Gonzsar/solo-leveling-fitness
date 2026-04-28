import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export type CinematicData = {
  id: string;
  type: 'levelUp' | 'rankUp' | 'bossSlain' | 'monarcaUnlock';
  bigText: string;
  subText: string;
  questItalic?: string;
  durationMs?: number;
  // For levelUp / rankUp: shows old value cracking → new value with burst.
  fromValue?: string;
  toValue?: string;
};

// Tier 4 — full-screen cinematic. For level/rank up, shows the old number
// "shattering" then the new number appears with a particle burst.
export function CinematicAlert({ data, onDone }: { data: CinematicData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<'enter' | 'crack' | 'reveal' | 'hold'>('enter');
  const dur = data.durationMs ?? 4000;
  const isProgression = (data.type === 'levelUp' || data.type === 'rankUp') && !!data.fromValue && !!data.toValue;

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('crack'), dur * 0.18);
    const t2 = setTimeout(() => setPhase('reveal'), dur * 0.42);
    const t3 = setTimeout(() => setPhase('hold'), dur * 0.78);
    const t4 = setTimeout(() => setVisible(false), dur);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [dur]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden bg-black"
          onClick={() => setVisible(false)}
        >
          <motion.div
            className="absolute inset-0 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 'reveal' || phase === 'hold' ? 1 : 0 }}
            transition={{ duration: 0.6 }}
            style={{ background: 'radial-gradient(ellipse at center, rgba(0,80,180,0.6), rgba(0,0,0,0.95))' }}
          />
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              backgroundImage: 'linear-gradient(rgba(40,200,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(40,200,255,0.15) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          {(phase === 'reveal' || phase === 'hold') && Array.from({ length: 16 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-cyan-glow pointer-events-none"
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{
                x: Math.cos(i * (Math.PI * 2 / 16)) * 320,
                y: Math.sin(i * (Math.PI * 2 / 16)) * 320,
                opacity: 0,
              }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              style={{ left: '50%', top: '50%', boxShadow: '0 0 10px #6df' }}
            />
          ))}

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs tracking-[8px] text-cyan-glow font-bold mb-6 relative z-10"
          >
            ⚠ ALERT · SYSTEM
          </motion.div>

          <div className="relative z-10 text-center font-rajdhani px-4">
            {isProgression ? (
              // Both numbers occupy the SAME position (absolute, centered),
              // so the transition feels like the old shatters into the new
              // — never offset left/right.
              <div className="relative w-full h-40 flex items-center justify-center">
                <motion.div
                  className="absolute inset-0 flex items-center justify-center text-8xl sm:text-9xl font-bold text-white"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{
                    scale: phase === 'crack' ? [1, 1.15, 0.4] : phase === 'enter' ? 1 : 0,
                    opacity: phase === 'enter' ? 1 : phase === 'crack' ? [1, 1, 0] : 0,
                    filter: phase === 'crack' ? 'blur(4px)' : 'blur(0px)',
                    rotateZ: phase === 'crack' ? [0, -4, 10] : 0,
                  }}
                  transition={{ duration: 0.7 }}
                  style={{ textShadow: '0 0 14px #2af, 0 0 28px #2af' }}
                >
                  <span className="relative inline-block">
                    {data.fromValue}
                    {phase === 'crack' && (
                      <motion.svg
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <path d="M 50 0 L 45 30 L 55 50 L 40 70 L 60 100" stroke="#fff" strokeWidth="2.5" fill="none" />
                        <path d="M 0 50 L 30 45 L 50 55 L 70 40 L 100 60" stroke="#fff" strokeWidth="2.5" fill="none" />
                        <path d="M 30 10 L 40 40 L 50 30 L 65 60" stroke="#fff" strokeWidth="1.8" fill="none" />
                      </motion.svg>
                    )}
                  </span>
                </motion.div>

                <motion.div
                  className="absolute inset-0 flex items-center justify-center text-9xl sm:text-[10rem] font-bold text-white"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: phase === 'reveal' ? [0, 1.5, 1] : phase === 'hold' ? 1 : 0,
                    opacity: phase === 'reveal' || phase === 'hold' ? 1 : 0,
                  }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  style={{ textShadow: '0 0 22px #6df, 0 0 44px #6df, 0 0 66px #2af' }}
                >
                  {data.toValue}
                </motion.div>
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: [0.5, 1.1, 1], opacity: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="text-5xl font-bold text-white tracking-wider"
                style={{ textShadow: '0 0 20px #2af, 0 0 40px #2af' }}
              >
                {data.bigText}
              </motion.div>
            )}

            <motion.div
              className="text-base text-cyan-glow tracking-[4px] mt-6 font-bold"
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === 'reveal' || phase === 'hold' ? 1 : 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              {isProgression ? data.bigText : data.subText}
            </motion.div>

            {data.questItalic && (
              <motion.div
                className="font-cormorant italic text-xl text-cyan-glow mt-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: phase === 'hold' ? 1 : 0 }}
                transition={{ duration: 0.5 }}
              >
                "{data.questItalic}"
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
