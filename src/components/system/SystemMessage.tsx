import { useEffect, useState } from 'react';

type Props = { text: string; speedMs?: number; className?: string };

// Typewriter effect — chars appear one by one. Used for "the System speaks" moments.
export function SystemMessage({ text, speedMs = 30, className }: Props) {
  const [shown, setShown] = useState('');
  useEffect(() => {
    setShown('');
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, speedMs);
    return () => clearInterval(interval);
  }, [text, speedMs]);
  return (
    <span className={`font-cormorant italic text-cyan-glow ${className ?? ''}`}>
      [{shown}<span className="animate-pulse">_</span>]
    </span>
  );
}
