import type { Variants } from 'framer-motion';

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

export const slideInRight: Variants = {
  hidden: { x: 80, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.3 } },
  exit: { x: 120, opacity: 0, transition: { duration: 0.3 } },
};

export const cinematic: Variants = {
  hidden: { scale: 0.5, opacity: 0 },
  visible: {
    scale: [0.5, 1.1, 1, 1, 1.4],
    opacity: [0, 1, 1, 1, 0],
    transition: { duration: 2.5, times: [0, 0.2, 0.3, 0.85, 1] },
  },
};

export const xpFloat: Variants = {
  hidden: { y: 0, opacity: 0 },
  visible: {
    y: -60,
    opacity: [0, 1, 1, 0],
    transition: { duration: 1.6, times: [0, 0.15, 0.7, 1] },
  },
};
