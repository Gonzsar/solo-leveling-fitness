import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';

type Props = {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger' | 'critical';
  /** Single-button mode — for info/success/error dialogs that don't need a choice. */
  infoOnly?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const VARIANT_STYLES = {
  default: {
    border: 'border-cyan-mid',
    glow: '#2af',
    accent: '#6df',
    confirmBg: 'bg-cyan-deep',
    confirmBorder: 'border-cyan-mid',
    label: '⚠ SYSTEM · CONFIRMACIÓN',
  },
  danger: {
    border: 'border-yellow-500',
    glow: '#fc4',
    accent: '#fc4',
    confirmBg: 'bg-yellow-700',
    confirmBorder: 'border-yellow-400',
    label: '⚠ ACCIÓN IRREVERSIBLE',
  },
  critical: {
    border: 'border-red-500',
    glow: '#f43',
    accent: '#f43',
    confirmBg: 'bg-red-700',
    confirmBorder: 'border-red-400',
    label: '☠ PELIGRO CRÍTICO',
  },
};

// In-app modal — replaces window.confirm() with a Solo Leveling-styled dialog.
// Use variant 'critical' for the second-stage reset confirmation (blinking red).
export function ConfirmModal({
  open, title, message, confirmLabel = 'CONFIRMAR', cancelLabel = 'CANCELAR',
  variant = 'default', infoOnly = false, onConfirm, onCancel,
}: Props) {
  const v = VARIANT_STYLES[variant];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onCancel}
        >
          <motion.div
            initial={{ scale: 0.85, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm border-2 ${v.border} bg-cyan-deep/40 backdrop-blur-md p-5 font-rajdhani`}
            style={{ boxShadow: `0 0 32px ${v.glow}99, inset 0 0 14px ${v.glow}22` }}
          >
            <span className="absolute -top-px -left-px h-3 w-3 border-l-2 border-t-2" style={{ borderColor: v.glow }} />
            <span className="absolute -bottom-px -right-px h-3 w-3 border-r-2 border-b-2" style={{ borderColor: v.glow }} />

            <motion.div
              className="text-[10px] tracking-[4px] font-bold mb-3 text-center"
              style={{ color: v.accent }}
              animate={variant === 'critical' ? { opacity: [1, 0.4, 1] } : {}}
              transition={variant === 'critical' ? { duration: 0.8, repeat: Infinity } : {}}
            >
              {v.label}
            </motion.div>

            <div className="text-xl font-bold text-white text-center tracking-wider mb-2"
              style={{ textShadow: `0 0 10px ${v.glow}` }}>
              {title}
            </div>

            <div className="text-sm text-cyan-glow text-center mb-5 leading-relaxed font-medium">
              {message}
            </div>

            <div className="flex gap-2">
              {!infoOnly && (
                <button
                  onClick={onCancel}
                  className="flex-1 py-2.5 border border-white/30 text-white/70 font-bold tracking-widest uppercase text-sm hover:bg-white/5 transition-colors"
                >
                  {cancelLabel}
                </button>
              )}
              <button
                onClick={onConfirm}
                className={`flex-1 py-2.5 ${v.confirmBg} border ${v.confirmBorder} text-white font-bold tracking-widest uppercase text-sm hover:brightness-125 transition-all`}
                style={{ boxShadow: `0 0 12px ${v.glow}77` }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
