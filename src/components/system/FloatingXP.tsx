import { motion, AnimatePresence } from 'framer-motion';

type Props = { amount: number; visible: boolean; onDone: () => void };

export function FloatingXP({ amount, visible, onDone }: Props) {
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -60, opacity: [0, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, times: [0, 0.15, 0.7, 1] }}
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 font-rajdhani font-bold text-2xl text-cyan-glow"
          style={{ textShadow: '0 0 10px #2af' }}
        >
          +{amount} XP
        </motion.div>
      )}
    </AnimatePresence>
  );
}
