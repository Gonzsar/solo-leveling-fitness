import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

const TABS = [
  { to: '/', icon: '⌂', label: 'HOME' },
  { to: '/workout', icon: '⚔', label: 'GYM' },
  { to: '/stats', icon: '📊', label: 'STATS' },
  { to: '/achievements', icon: '🏆', label: 'LOGROS' },
];

const MORE_LINKS = [
  { to: '/calendar', label: 'Calendario' },
  { to: '/boss', label: 'Boss' },
  { to: '/charts', label: 'Charts' },
  { to: '/settings', label: 'Configuración' },
];

export function TabBar() {
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-30 bg-black/80" onClick={() => setMoreOpen(false)}>
          <div className="absolute bottom-16 right-4 bg-cyan-deep/90 border border-cyan-mid p-2 shadow-glow-cyan">
            {MORE_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMoreOpen(false)}
                className="block px-3 py-2 text-cyan-glow hover:bg-cyan-mid/30"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
      <nav className="fixed bottom-0 left-0 right-0 z-20 bg-[rgba(0,30,60,0.95)] border-t border-cyan-mid flex justify-around items-end py-2">
        {TABS.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className={`flex flex-col items-center text-[10px] tracking-widest ${pathname === t.to ? 'text-cyan-glow' : 'text-[#5b8aa8]'}`}
          >
            <span className="text-base">{t.icon}</span>{t.label}
          </Link>
        ))}
        <button
          onClick={() => setMoreOpen((o) => !o)}
          className="flex flex-col items-center text-[10px] tracking-widest text-[#5b8aa8]"
        >
          <span className="text-base">⚙</span>MÁS
        </button>
      </nav>
    </>
  );
}
