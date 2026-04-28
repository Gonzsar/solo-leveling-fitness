import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { usePlayerStore } from './store/playerStore';
import { useSettingsStore } from './store/settingsStore';
import { NotificationProvider } from './components/system/NotificationProvider';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { HomeScreen } from './screens/HomeScreen';
import { WorkoutScreen } from './screens/WorkoutScreen';
import { StatsScreen } from './screens/StatsScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { BossScreen } from './screens/BossScreen';
import { ChartsScreen } from './screens/ChartsScreen';
import { SettingsScreen } from './screens/SettingsScreen';

const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8"><h1 className="text-2xl text-white">[{name}]</h1></div>
);

export default function App() {
  const { player, loaded, load } = usePlayerStore();
  const loadSettings = useSettingsStore((s) => s.load);
  useEffect(() => { load(); loadSettings(); }, [load, loadSettings]);
  if (!loaded) return <div className="p-8 text-cyan-glow">Cargando…</div>;
  if (!player) return <NotificationProvider><OnboardingScreen /></NotificationProvider>;
  return (
    <NotificationProvider>
      <Routes>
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
    </NotificationProvider>
  );
}
