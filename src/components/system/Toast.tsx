import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export type ToastData = { id: string; label: string; title: string; xp?: number };

export function Toast({ data, onDone }: { data: ToastData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 2400);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed top-4 right-4 w-64 border border-cyan-mid bg-gradient-to-b from-cyan-deep/90 to-cyan-deep/70 shadow-glow-cyan p-3 font-rajdhani"
        >
          <span className="absolute -top-px -left-px h-2 w-2 border-l border-t border-cyan-glow" />
          <span className="absolute -bottom-px -right-px h-2 w-2 border-r border-b border-cyan-glow" />
          <div className="text-[10px] tracking-widest text-cyan-glow">{data.label}</div>
          <div className="text-base font-semibold text-white mt-0.5">{data.title}</div>
          {data.xp !== undefined && (
            <div className="text-xs text-cyan-glow mt-0.5">+{data.xp} XP</div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
