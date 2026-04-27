import { motion } from 'framer-motion';
import type { DailyMission } from '../../types/dailyMission';

type Props = {
  mission: DailyMission;
  done: boolean;
  onComplete: () => void;
};

export function MissionItem({ mission, done, onComplete }: Props) {
  return (
    <motion.button
      onClick={done ? undefined : onComplete}
      disabled={done}
      whileTap={{ scale: 0.97 }}
      className={`w-full text-left flex justify-between items-center px-3 py-2 border-l-2 border-cyan-mid bg-cyan-deep/40 mb-1.5 transition-opacity ${done ? 'opacity-40 line-through' : 'hover:bg-cyan-deep/60'}`}
    >
      <span className="text-sm text-white font-rajdhani">
        <span className="mr-2">{mission.emoji}</span>{mission.name}
      </span>
      <span className="text-xs text-cyan-glow">+{mission.xp}</span>
    </motion.button>
  );
}
