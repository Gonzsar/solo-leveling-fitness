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

const TIER_COLOR: Record<AchievementTier, { from: string; to: string; glow: string }> = {
  bronze: { from: '#c80', to: '#763', glow: '#c80' },
  silver: { from: '#bbb', to: '#777', glow: '#bbb' },
  gold: { from: '#fc6', to: '#c80', glow: '#fc6' },
  platinum: { from: '#6df', to: '#26f', glow: '#6df' },
  monarch: { from: '#a0f', to: '#50a', glow: '#a0f' },
};

// Tier 3 — appears at bottom-center as a large dramatic card.
// Positioned away from Toast (top-right) and the level/rank header (top) so they
// never overlap.
export function AchievementToast({ data, onDone }: { data: AchievementToastData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 3800);
    return () => clearTimeout(t);
  }, []);
  const c = TIER_COLOR[data.tier];
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed bottom-24 inset-x-3 mx-auto z-50 max-w-sm border-2 p-4 font-rajdhani flex items-center gap-3 pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(0,80,140,0.97), rgba(0,30,60,0.97))',
            borderColor: c.glow,
            boxShadow: `0 0 32px ${c.glow}99, inset 0 0 24px ${c.glow}33`,
          }}
        >
          <span className="absolute -top-px -left-px h-3 w-3 border-l-2 border-t-2" style={{ borderColor: c.glow }} />
          <span className="absolute -bottom-px -right-px h-3 w-3 border-r-2 border-b-2" style={{ borderColor: c.glow }} />
          <motion.div
            initial={{ rotate: -180, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ duration: 0.6, type: 'spring' }}
            className="w-14 h-14 rounded-full flex items-center justify-center text-2xl shrink-0"
            style={{
              background: `radial-gradient(circle, ${c.from}, ${c.to})`,
              boxShadow: `0 0 24px ${c.glow}`,
            }}
          >
            {TIER_EMOJI[data.tier]}
          </motion.div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] tracking-[3px] font-bold" style={{ color: c.glow }}>
              ⚠ LOGRO DESBLOQUEADO
            </div>
            <div className="text-base font-bold text-white tracking-wide mt-0.5 truncate" style={{ textShadow: `0 0 10px ${c.glow}` }}>
              {data.name}
            </div>
            <div className="text-xs font-semibold tracking-wider mt-0.5" style={{ color: c.glow }}>
              +{data.xp} XP · {data.tier.toUpperCase()}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
