import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { FloatingXP } from './FloatingXP';
import { Toast, ToastData } from './Toast';
import { AchievementToast, AchievementToastData } from './AchievementToast';
import { CinematicAlert, CinematicData } from './CinematicAlert';

type Queue<T> = T[];

type NotificationCtx = {
  showXP: (amount: number) => void;
  showToast: (t: Omit<ToastData, 'id'>) => void;
  showAchievement: (a: Omit<AchievementToastData, 'id'>) => void;
  showCinematic: (c: Omit<CinematicData, 'id'>) => void;
};

const Ctx = createContext<NotificationCtx | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [xp, setXP] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Queue<ToastData>>([]);
  const [achievements, setAchievements] = useState<Queue<AchievementToastData>>([]);
  const [cinematics, setCinematics] = useState<Queue<CinematicData>>([]);

  const showXP = useCallback((amount: number) => setXP(amount), []);
  const showToast = useCallback((t: Omit<ToastData, 'id'>) => {
    setToasts((q) => [...q, { ...t, id: crypto.randomUUID() }]);
  }, []);
  const showAchievement = useCallback((a: Omit<AchievementToastData, 'id'>) => {
    setAchievements((q) => [...q, { ...a, id: crypto.randomUUID() }]);
  }, []);
  const showCinematic = useCallback((c: Omit<CinematicData, 'id'>) => {
    setCinematics((q) => [...q, { ...c, id: crypto.randomUUID() }]);
  }, []);

  return (
    <Ctx.Provider value={{ showXP, showToast, showAchievement, showCinematic }}>
      {children}
      <FloatingXP amount={xp ?? 0} visible={xp !== null} onDone={() => setXP(null)} />
      {toasts[0] && <Toast key={toasts[0].id} data={toasts[0]} onDone={() => setToasts((q) => q.slice(1))} />}
      {achievements[0] && <AchievementToast key={achievements[0].id} data={achievements[0]} onDone={() => setAchievements((q) => q.slice(1))} />}
      {cinematics[0] && <CinematicAlert key={cinematics[0].id} data={cinematics[0]} onDone={() => setCinematics((q) => q.slice(1))} />}
    </Ctx.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('NotificationProvider missing');
  return ctx;
}
