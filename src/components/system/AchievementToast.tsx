import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { AchievementTier } from '../../types';

export type AchievementToastData = {
  id: string;
  name: string;
  tier: AchievementTier;
  xp: number;
};

const TIER_EMOJI: Record<AchievementTier, string> = {
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  platinum: '🏆',
  monarch: '👑',
};

export function AchievementToast({ data, onDone }: { data: AchievementToastData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 3500);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 w-80 border-2 border-cyan-glow bg-gradient-to-b from-[rgba(0,80,140,0.95)] to-[rgba(0,40,80,0.95)] shadow-glow-cyan p-4 font-rajdhani flex items-center gap-3"
        >
          <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l border-t border-cyan-glow" />
          <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r border-b border-cyan-glow" />
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0"
            style={{
              background: 'radial-gradient(circle, #ffeb70, #d4a020)',
              boxShadow: '0 0 18px #ffd060',
            }}
          >
            {TIER_EMOJI[data.tier]}
          </div>
          <div>
            <div className="text-[10px] tracking-widest text-cyan-glow">LOGRO DESBLOQUEADO</div>
            <div className="text-base font-bold text-white">{data.name}</div>
            <div className="text-xs text-cyan-glow">+{data.xp} XP · {data.tier}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
