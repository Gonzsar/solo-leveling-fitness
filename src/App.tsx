import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { usePlayerStore } from './store/playerStore';
import { useSettingsStore } from './store/settingsStore';
import { NotificationProvider } from './components/system/NotificationProvider';
import { AnimatePresence, motion } from 'framer-motion';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { WorkoutScreen } from './screens/WorkoutScreen';
import { StatsScreen } from './screens/StatsScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { BossScreen } from './screens/BossScreen';
import { ChartsScreen } from './screens/ChartsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TabBar } from './components/ui/TabBar';
import { checkMonthlyReset } from './utils/monthlyReset';
import { applyPendingPenalties } from './game/penalties';
import { preloadSounds } from './utils/feedback';
import { pushBackup } from './sync/cloudSync';
import { updatePlayer } from './db/repository';
import { applyXP } from './game/xp';
import { rankFromLevel } from './game/rank';

export default function App() {
  const { player, loaded, load } = usePlayerStore();
  const loadSettings = useSettingsStore((s) => s.load);
  useEffect(() => {
    preloadSounds();
    load();
    loadSettings().then(() => checkMonthlyReset());
  }, [load, loadSettings]);
  // Apply pending penalties once player is loaded
  useEffect(() => {
    if (!player) return;
    (async () => {
      const { totalPenalty } = await applyPendingPenalties();
      if (totalPenalty < 0) {
        const result = applyXP(player.totalXP, totalPenalty, player.level);
        await updatePlayer({
          totalXP: result.totalXP,
          currentXP: result.currentXP,
          level: result.level,
          rank: rankFromLevel(result.level),
        });
        await load();
      }
    })();
  }, [player?.id, load]); // eslint-disable-line react-hooks/exhaustive-deps
  // Modo Monarca theme switch
  useEffect(() => {
    if (player?.monarchUnlocked) {
      document.documentElement.classList.add('monarca-mode');
    } else {
      document.documentElement.classList.remove('monarca-mode');
    }
  }, [player?.monarchUnlocked]);
  // Cloud auto-backup: push when the app goes to background + every 3 minutes.
  // pushBackup() is a no-op until the user configures sync in Settings.
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') void pushBackup(); };
    document.addEventListener('visibilitychange', onHide);
    const iv = setInterval(() => { void pushBackup(); }, 3 * 60 * 1000);
    return () => { document.removeEventListener('visibilitychange', onHide); clearInterval(iv); };
  }, []);
  if (!loaded) return <div className="p-8 text-cyan-glow">Cargando…</div>;
  if (!player) return <NotificationProvider><OnboardingScreen /></NotificationProvider>;
  return (
    <NotificationProvider>
      <AnimatedRoutes />
      {/* TabBar lives OUTSIDE the page-transition wrapper. The transition uses
          transform/filter, which creates a containing block and breaks
          `position: fixed` for any descendant. Rendered here, TabBar is fixed
          to the actual viewport. */}
      <TabBar />
    </NotificationProvider>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 1.02, filter: 'blur(4px)' }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/workout" element={<WorkoutScreen />} />
          <Route path="/stats" element={<StatsScreen />} />
          <Route path="/achievements" element={<AchievementsScreen />} />
          <Route path="/calendar" element={<CalendarScreen />} />
          <Route path="/boss" element={<BossScreen />} />
          <Route path="/charts" element={<ChartsScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}
