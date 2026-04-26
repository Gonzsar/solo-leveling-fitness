import { Routes, Route, Navigate } from 'react-router-dom';

// Placeholder screens — implemented in later phases
const Placeholder = ({ name }: { name: string }) => (
  <div className="p-8">
    <h1 className="text-2xl text-white">[{name}] · próximamente</h1>
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Placeholder name="HOME" />} />
      <Route path="/workout" element={<Placeholder name="WORKOUT" />} />
      <Route path="/stats" element={<Placeholder name="STATS" />} />
      <Route path="/achievements" element={<Placeholder name="ACHIEVEMENTS" />} />
      <Route path="/calendar" element={<Placeholder name="CALENDAR" />} />
      <Route path="/boss" element={<Placeholder name="BOSS" />} />
      <Route path="/charts" element={<Placeholder name="CHARTS" />} />
      <Route path="/settings" element={<Placeholder name="SETTINGS" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
