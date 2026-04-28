import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

const TABS = [
  { to: '/', icon: '⌂', label: 'HOME' },
  { to: '/workout', icon: '⚔', label: 'GYM' },
  { to: '/stats', icon: '📊', label: 'STATS' },
  { to: '/achievements', icon: '🏆', label: 'LOGROS' },
];

const MORE_LINKS = [
  { to: '/calendar', label: 'CALENDARIO' },
  { to: '/boss', label: 'BOSS' },
  { to: '/charts', label: 'CHARTS' },
  { to: '/settings', label: 'CONFIGURACIÓN' },
];

export function TabBar() {
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-30 bg-black/80 backdrop-blur-sm" onClick={() => setMoreOpen(false)}>
          <div className="absolute bottom-20 right-4 bg-cyan-deep/95 border-2 border-cyan-mid shadow-glow-cyan p-2 min-w-[180px]">
            <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l border-t border-cyan-glow" />
            <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r border-b border-cyan-glow" />
            {MORE_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMoreOpen(false)}
                className="block px-4 py-3 text-base font-bold tracking-wider text-cyan-glow hover:bg-cyan-mid/30 transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
      <nav className="fixed bottom-0 left-0 right-0 z-20 bg-[rgba(0,30,60,0.96)] border-t-2 border-cyan-mid flex justify-around items-end py-2.5 pb-3 backdrop-blur-sm">
        {TABS.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className={`flex flex-col items-center text-xs tracking-[2px] font-bold transition-colors ${pathname === t.to ? 'text-cyan-glow' : 'text-[#5b8aa8] hover:text-cyan-glow'}`}
          >
            <span className="text-xl mb-0.5">{t.icon}</span>{t.label}
          </Link>
        ))}
        <button
          onClick={() => setMoreOpen((o) => !o)}
          className={`flex flex-col items-center text-xs tracking-[2px] font-bold transition-colors ${moreOpen ? 'text-cyan-glow' : 'text-[#5b8aa8] hover:text-cyan-glow'}`}
        >
          <span className="text-xl mb-0.5">⚙</span>MÁS
        </button>
      </nav>
    </>
  );
}
