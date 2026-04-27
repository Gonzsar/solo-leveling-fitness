import { motion } from 'framer-motion';

type Props = {
  current: number;
  max: number;
  className?: string;
};

export function XPBar({ current, max, className }: Props) {
  const percent = Math.min(100, (current / max) * 100);
  return (
    <div className={`relative h-3 border border-cyan-mid bg-cyan-deep/40 overflow-hidden ${className ?? ''}`}>
      <motion.div
        className="h-full bg-gradient-to-r from-cyan-deep to-cyan-glow shadow-glow-cyan"
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}
