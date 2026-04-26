import { ReactNode } from 'react';
import clsx from 'clsx';

type Props = {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'alert' | 'epic';
};

// The signature "System notification" panel: dark bg, cyan border with corner decorations + glow.
// Used everywhere the System speaks (notifications, headers, mission lists, stat boxes).
export function SystemPanel({ children, className, variant = 'default' }: Props) {
  const borderColor =
    variant === 'alert' ? 'border-red-500' : variant === 'epic' ? 'border-purple-500' : 'border-cyan-mid';

  return (
    <div
      className={clsx(
        'relative border bg-cyan-deep/30 p-3',
        borderColor,
        variant === 'default' && 'shadow-glow-cyan',
        variant === 'epic' && 'shadow-glow-violet',
        className
      )}
    >
      {/* Top-left corner */}
      <span className="absolute -top-px -left-px h-2 w-2 border-l border-t border-cyan-glow" />
      {/* Bottom-right corner */}
      <span className="absolute -bottom-px -right-px h-2 w-2 border-r border-b border-cyan-glow" />
      {children}
    </div>
  );
}
