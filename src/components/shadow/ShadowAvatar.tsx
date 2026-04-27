import { motion } from 'framer-motion';
import type { Rank } from '../../types';

type Props = { rank: Rank };

export function ShadowAvatar({ rank }: Props) {
  return (
    <div className="relative w-40 h-56 mx-auto">
      {rank === 'E' && <ShadowE />}
      {rank === 'D' && <ShadowD />}
      {rank === 'C' && <ShadowC />}
      {rank === 'B' && <ShadowB />}
      {rank === 'A' && <ShadowA />}
      {rank === 'S' && <ShadowS />}
      {rank === 'MONARCA' && <ShadowMonarca />}
    </div>
  );
}

// E: silueta encorvada gris pulsante
function ShadowE() {
  return (
    <motion.svg viewBox="0 0 100 140" className="w-full h-full"
      animate={{ filter: ['drop-shadow(0 0 4px #888)', 'drop-shadow(0 0 8px #aaa)', 'drop-shadow(0 0 4px #888)'] }}
      transition={{ duration: 2.5, repeat: Infinity }}>
      <path fill="#666" d="M50 25 a8 8 0 1 1 0 0.1z M40 35 q10 5 20 0 q5 30 -5 50 q-5 5 -10 0 q-10 -20 -5 -50z M40 75 q5 25 -5 50 M60 75 q-5 25 5 50"/>
    </motion.svg>
  );
}
function ShadowD() {
  return (
    <motion.svg viewBox="0 0 100 140" className="w-full h-full"
      animate={{ filter: ['drop-shadow(0 0 4px #3c8)', 'drop-shadow(0 0 12px #6f9)', 'drop-shadow(0 0 4px #3c8)'] }}
      transition={{ duration: 2, repeat: Infinity }}>
      <path fill="#3c8" d="M50 22 a8 8 0 1 1 0 0.1z M38 34 q12 5 24 0 q5 30 -8 55 q-3 4 -8 0 q-12 -25 -8 -55z M38 80 q4 25 -4 50 M62 80 q-4 25 4 50"/>
    </motion.svg>
  );
}
function ShadowC() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: ['drop-shadow(0 0 6px #39f)', 'drop-shadow(0 0 16px #6df)', 'drop-shadow(0 0 6px #39f)'] }}
        transition={{ duration: 1.8, repeat: Infinity }}>
        <path fill="#39f" d="M50 20 a8 8 0 1 1 0 0.1z M37 33 q13 5 26 0 q5 32 -10 58 q-3 4 -8 0 q-13 -28 -8 -58z M37 82 q3 25 -3 48 M63 82 q-3 25 3 48"/>
      </motion.svg>
      {[...Array(6)].map((_, i) => (
        <motion.div key={i}
          className="absolute w-1 h-1 bg-cyan-glow rounded-full"
          initial={{ x: 50 + Math.random() * 60 - 30, y: 130, opacity: 0 }}
          animate={{ y: -20, opacity: [0, 1, 0] }}
          transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
    </div>
  );
}
function ShadowB() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: 'drop-shadow(0 0 14px #a3f)' }}>
        <path fill="#a3f" d="M50 18 a9 9 0 1 1 0 0.1z M35 32 q15 5 30 0 q5 33 -10 60 q-3 4 -10 0 q-15 -30 -10 -60z M35 84 q3 28 -2 46 M65 84 q-3 28 2 46"/>
      </motion.svg>
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 2.5 }}
      >
        <svg viewBox="0 0 100 140" className="w-full h-full">
          <path stroke="#a3f" strokeWidth="0.5" fill="none" d="M30 50 L40 60 L35 70 L45 80"/>
        </svg>
      </motion.div>
    </div>
  );
}
function ShadowA() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: 'drop-shadow(0 0 18px #f93)' }}>
        <path fill="#f93" d="M50 16 a10 10 0 1 1 0 0.1z M33 30 q17 5 34 0 q5 35 -12 64 q-3 4 -10 0 q-17 -32 -12 -64z M33 86 q2 28 -3 44 M67 86 q-2 28 3 44"/>
      </motion.svg>
      {[...Array(8)].map((_, i) => (
        <motion.div key={i} className="absolute w-1.5 h-1.5 bg-orange-400 rounded-full"
          initial={{ x: 50 + Math.random() * 80 - 40, y: 100, opacity: 0 }}
          animate={{ y: -10, opacity: [0, 1, 0], scale: [1, 1.3, 0.8] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
    </div>
  );
}
function ShadowS() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: ['drop-shadow(0 0 18px #f43)', 'drop-shadow(0 0 28px #f43)', 'drop-shadow(0 0 18px #f43)'] }}
        transition={{ duration: 1.5, repeat: Infinity }}>
        <path fill="#f43" d="M50 14 a11 11 0 1 1 0 0.1z M30 30 q20 6 40 0 q6 38 -14 68 q-3 4 -12 0 q-20 -34 -14 -68z M30 88 q1 28 -3 42 M70 88 q-1 28 3 42"/>
        <path stroke="#f43" strokeWidth="2" d="M75 50 L95 100" />
      </motion.svg>
    </div>
  );
}
function ShadowMonarca() {
  return (
    <div className="relative w-full h-full">
      {/* Crown */}
      <motion.div className="absolute top-0 left-1/2 -translate-x-1/2 text-3xl"
        animate={{ y: [-2, 2, -2] }} transition={{ duration: 2, repeat: Infinity }}>👑</motion.div>
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: 'drop-shadow(0 0 24px #a0f)' }}>
        <path fill="#a0f" d="M50 28 a11 11 0 1 1 0 0.1z M28 42 q22 6 44 0 q6 38 -14 68 q-3 4 -12 0 q-22 -34 -14 -68z M28 100 q1 22 -3 32 M72 100 q-1 22 3 32"/>
        {/* Cape */}
        <motion.path fill="#a0f" opacity="0.3"
          d="M28 42 L10 130 L40 110 L50 130 L60 110 L90 130 L72 42 Z"
          animate={{ d: ['M28 42 L10 130 L40 110 L50 130 L60 110 L90 130 L72 42 Z', 'M28 42 L8 132 L42 108 L50 130 L58 108 L92 132 L72 42 Z'] }}
          transition={{ duration: 3, repeat: Infinity, repeatType: 'mirror' }}
        />
      </motion.svg>
      {/* Spectral shadows */}
      {[...Array(4)].map((_, i) => (
        <motion.div key={i}
          className="absolute w-2 h-2 bg-purple-500 rounded-full opacity-50"
          animate={{
            x: [50, 100 + i * 10, 50, 0 - i * 10, 50],
            y: [70, 50, 30, 50, 70],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ duration: 5 + i, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}
    </div>
  );
}
