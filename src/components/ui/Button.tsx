import { ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger';
};

export function Button({ variant = 'primary', className, ...rest }: Props) {
  return (
    <button
      className={clsx(
        'font-rajdhani font-semibold tracking-wider uppercase px-4 py-2 transition-all',
        variant === 'primary' && 'bg-cyan-deep text-white border border-cyan-mid hover:bg-cyan-mid',
        variant === 'secondary' && 'bg-transparent border border-cyan-mid text-cyan-glow hover:bg-cyan-deep/30',
        variant === 'danger' && 'bg-red-600 text-white border border-red-400 hover:bg-red-500',
        className
      )}
      {...rest}
    />
  );
}
