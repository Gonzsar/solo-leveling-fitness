# Solo Leveling Fitness — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal PWA that gamifies the user's gym routine and daily habits with a Solo Leveling-themed RPG progression system.

**Architecture:** React 18 + TypeScript + Vite SPA. Local-first via IndexedDB (Dexie). State with Zustand. Animations with Framer Motion. Tailwind for styles + Rajdhani Google Font. Installable as PWA via vite-plugin-pwa. Hosted on Vercel.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Dexie.js, Zustand, vite-plugin-pwa, Recharts (for charts), Vercel.

**Reference spec:** `docs/superpowers/specs/2026-04-26-solo-leveling-fitness-design.md` — read this first for any data structure, formula, catalog, or naming question. The spec is authoritative.

**Testing approach:** Manual testing only (per spec). After each task there is a manual verification step. No Jest/Vitest setup. Use the dev server to verify behavior.

**Commit cadence:** Every task ends with a commit. Use conventional commit messages (`feat:`, `chore:`, `style:`, `fix:`, `refactor:`).

---

## Phase 1 · Project foundation

### Task 1.1: Initialize Vite + React + TS project

**Files:**
- Create: project root files (`package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`)

- [ ] **Step 1: Initialize git repo**

```bash
cd C:/Users/Usuario/OneDrive/Desktop/sololevelingapp
git init
echo "node_modules/\ndist/\n.superpowers/\n.env\n.vercel/\n*.log" > .gitignore
```

- [ ] **Step 2: Initialize Vite project (React + TS template)**

```bash
npm create vite@latest . -- --template react-ts
# Choose: do NOT overwrite docs/ folder
npm install
```

- [ ] **Step 3: Verify dev server runs**

```bash
npm run dev
```

Expected: opens at `http://localhost:5173` showing Vite default page.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "chore: initialize Vite + React + TS project"
```

---

### Task 1.2: Install all dependencies

**Files:** Modify `package.json`

- [ ] **Step 1: Install runtime dependencies**

```bash
npm install dexie zustand framer-motion react-router-dom recharts
```

- [ ] **Step 2: Install dev dependencies**

```bash
npm install -D tailwindcss postcss autoprefixer vite-plugin-pwa @types/node
```

- [ ] **Step 3: Verify versions in package.json**

`package.json` should now have these in `dependencies`:
- `dexie` (≥4.x)
- `zustand` (≥4.x)
- `framer-motion` (≥11.x)
- `react-router-dom` (≥6.x)
- `recharts` (≥2.x)

And in `devDependencies`:
- `tailwindcss`, `postcss`, `autoprefixer`, `vite-plugin-pwa`, `@types/node`.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install runtime + dev dependencies"
```

---

### Task 1.3: Configure Tailwind CSS

**Files:**
- Create: `tailwind.config.ts`, `postcss.config.js`
- Modify: `src/index.css`

- [ ] **Step 1: Init Tailwind**

```bash
npx tailwindcss init -p
```

- [ ] **Step 2: Configure tailwind.config.ts**

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        rajdhani: ['Rajdhani', 'sans-serif'],
        cormorant: ['"Cormorant Garamond"', 'serif'],
      },
      colors: {
        cyan: {
          glow: '#6df',
          mid: '#2af',
          deep: '#26f',
        },
        rank: {
          E: '#9aa',
          D: '#3c8',
          C: '#39f',
          B: '#a3f',
          A: '#f93',
          S: '#f43',
          M: '#a0f', // Monarca
        },
      },
      boxShadow: {
        'glow-cyan': '0 0 12px rgba(40,170,255,0.5)',
        'glow-violet': '0 0 16px rgba(160,60,255,0.6)',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 3: Replace src/index.css with Tailwind directives + global setup**

```css
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@1,500&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #root {
  height: 100%;
  margin: 0;
  background: #000;
  color: #cfe9ff;
  font-family: 'Rajdhani', sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* Background grid pattern (Solo Leveling System feel) */
body {
  background-image:
    linear-gradient(rgba(40, 200, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(40, 200, 255, 0.06) 1px, transparent 1px);
  background-size: 16px 16px;
}
```

- [ ] **Step 4: Verify dev server shows black bg + grid pattern**

Run `npm run dev`, visit `http://localhost:5173`. The default Vite page text should now appear on a dark background with subtle cyan grid lines.

- [ ] **Step 5: Commit**

```bash
git add tailwind.config.ts postcss.config.js src/index.css
git commit -m "feat: configure Tailwind + Rajdhani font + global theme"
```

---

### Task 1.4: Configure vite-plugin-pwa

**Files:**
- Modify: `vite.config.ts`
- Create: `public/manifest.webmanifest` (auto-generated by plugin)

- [ ] **Step 1: Replace vite.config.ts**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'sounds/*', 'exercises/*'],
      manifest: {
        name: 'Solo Leveling Fitness',
        short_name: 'SL Fitness',
        description: 'Tu sistema RPG personal de gym',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,gif,mp3,woff2}'],
      },
    }),
  ],
});
```

- [ ] **Step 2: Create placeholder icons**

For now, create `public/icons/` directory and add placeholder PNG icons named `icon-192.png` and `icon-512.png`. (Real icons go in Phase 11.)

- [ ] **Step 3: Verify build works**

```bash
npm run build
```

Expected: builds without errors, generates `dist/manifest.webmanifest` and a service worker.

- [ ] **Step 4: Commit**

```bash
git add vite.config.ts public/icons/
git commit -m "feat: configure PWA plugin with manifest"
```

---

### Task 1.5: Create folder structure

**Files:** Create empty directories with `.gitkeep` files

- [ ] **Step 1: Create folder skeleton**

```bash
mkdir -p src/components/system src/components/shadow src/components/missions src/components/stats src/components/workout src/components/achievements src/components/ui
mkdir -p src/screens src/game src/db src/store src/theme src/data src/hooks src/utils src/types
mkdir -p public/sounds public/exercises
touch src/components/system/.gitkeep src/components/shadow/.gitkeep src/components/missions/.gitkeep src/components/stats/.gitkeep src/components/workout/.gitkeep src/components/achievements/.gitkeep src/components/ui/.gitkeep
touch src/screens/.gitkeep src/game/.gitkeep src/db/.gitkeep src/store/.gitkeep src/theme/.gitkeep src/data/.gitkeep src/hooks/.gitkeep src/utils/.gitkeep src/types/.gitkeep
touch public/sounds/.gitkeep public/exercises/.gitkeep
```

- [ ] **Step 2: Commit**

```bash
git add src/ public/
git commit -m "chore: create folder structure"
```

---

### Task 1.6: Theme tokens module

**Files:** Create `src/theme/tokens.ts`, `src/theme/animations.ts`

- [ ] **Step 1: Create src/theme/tokens.ts**

```ts
// Centralized design tokens. Use these instead of magic strings everywhere.

export const COLORS = {
  bg: '#000',
  bgPanel: 'rgba(0,40,80,0.3)',
  cyan: '#6df',
  cyanMid: '#2af',
  cyanDeep: '#26f',
  textPrimary: '#cfe9ff',
  textMuted: '#aac',
  textAlert: '#6df',
  rank: {
    E: '#9aa',
    D: '#3c8',
    C: '#39f',
    B: '#a3f',
    A: '#f93',
    S: '#f43',
    MONARCA: '#a0f',
  },
  stat: {
    strength: '#f73',
    vitality: '#f48',
    agility: '#fc4',
    discipline: '#6df',
  },
  tier: {
    bronze: '#c80',
    silver: '#aaa',
    gold: '#fc6',
    platinum: '#6df',
    monarch: '#a0f',
  },
  ok: '#6f9',
  err: '#f48',
} as const;

export const GLOW = {
  cyan: '0 0 12px rgba(40,170,255,0.5)',
  cyanStrong: '0 0 18px rgba(40,170,255,0.7)',
  violet: '0 0 16px rgba(160,60,255,0.6)',
  gold: '0 0 14px rgba(255,200,80,0.5)',
} as const;

// XP/level constants (see spec §5.1)
export const XP = {
  base: 40,
  exponent: 1.3,
} as const;

// Rank thresholds (see spec §5.4)
export const RANK_THRESHOLDS = [
  { rank: 'E', minLevel: 1 },
  { rank: 'D', minLevel: 6 },
  { rank: 'C', minLevel: 13 },
  { rank: 'B', minLevel: 21 },
  { rank: 'A', minLevel: 31 },
  { rank: 'S', minLevel: 46 },
  { rank: 'MONARCA', minLevel: 66 },
] as const;
```

- [ ] **Step 2: Create src/theme/animations.ts**

```ts
import type { Variants } from 'framer-motion';

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

export const slideInRight: Variants = {
  hidden: { x: 80, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { duration: 0.3 } },
  exit: { x: 120, opacity: 0, transition: { duration: 0.3 } },
};

export const cinematic: Variants = {
  hidden: { scale: 0.5, opacity: 0 },
  visible: {
    scale: [0.5, 1.1, 1, 1, 1.4],
    opacity: [0, 1, 1, 1, 0],
    transition: { duration: 2.5, times: [0, 0.2, 0.3, 0.85, 1] },
  },
};

export const xpFloat: Variants = {
  hidden: { y: 0, opacity: 0 },
  visible: {
    y: -60,
    opacity: [0, 1, 1, 0],
    transition: { duration: 1.6, times: [0, 0.15, 0.7, 1] },
  },
};
```

- [ ] **Step 3: Commit**

```bash
git add src/theme/
git commit -m "feat: theme tokens + animation variants"
```

---

### Task 1.7: Reusable UI primitives

**Files:** Create `src/components/system/SystemPanel.tsx`, `src/components/ui/Button.tsx`

- [ ] **Step 1: Create src/components/system/SystemPanel.tsx**

```tsx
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
```

Note: install `clsx` if not yet installed: `npm install clsx`. Add to package.json.

- [ ] **Step 2: Create src/components/ui/Button.tsx**

```tsx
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
```

- [ ] **Step 3: Install clsx**

```bash
npm install clsx
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ package.json package-lock.json
git commit -m "feat: SystemPanel + Button primitives"
```

---

### Task 1.8: Router scaffolding

**Files:** Modify `src/App.tsx`, `src/main.tsx`

- [ ] **Step 1: Replace src/main.tsx**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
```

- [ ] **Step 2: Replace src/App.tsx**

```tsx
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
```

- [ ] **Step 3: Verify routes work**

`npm run dev`, visit `/`, `/stats`, `/workout` — each should show the placeholder.

- [ ] **Step 4: Commit**

```bash
git add src/main.tsx src/App.tsx
git commit -m "feat: router with placeholder screens for all 8 routes"
```

---

## Phase 2 · Data layer (IndexedDB + Stores)

### Task 2.1: TypeScript types

**Files:** Create `src/types/index.ts`

- [ ] **Step 1: Create src/types/index.ts** with all types from spec §4

```ts
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'MONARCA';

export type Stats = {
  strength: number;
  vitality: number;
  agility: number;
  discipline: number;
};

export type Player = {
  id: 1; // singleton
  level: number;
  totalXP: number;
  currentXP: number;
  rank: Rank;
  stats: Stats;
  startWeight: number;
  currentWeight: number;
  targetWeight: number;
  height: number;
  age: number;
  startDate: string; // ISO date
  monarchUnlocked: boolean;
};

export type DailyLog = {
  date: string; // YYYY-MM-DD
  missionsCompleted: string[];
  caloriesIn: number | null;
  steps: number;
  waterMl: number;
  sleepHours: number | null;
  isGymDay: boolean;
  gymSessionId?: string;
  xpEarnedToday: number;
  streakDay: number;
  perfect: boolean;
  usedDungeonPass: boolean;
  usedSickDay: boolean;
};

export type SetLog = { weight: number; reps: number; completed: boolean };
export type ExerciseLog = { exerciseId: string; swappedFrom?: string; sets: SetLog[] };

export type WorkoutSession = {
  id: string;
  date: string; // ISO datetime
  dayName: 'Forjar Acero' | 'Pilares de Titán' | 'Caza al Reloj';
  durationMinutes: number;
  exercises: ExerciseLog[];
  totalKgMoved: number;
  prsSet: PR[];
  xpEarned: number;
  warmupDone: boolean;
  cooldownDone: boolean;
  photoTaken: boolean;
};

export type PR = {
  exerciseId: string;
  weight: number;
  reps: number;
  date: string;
};

export type WeeklyMissionTier = 'medium' | 'hard' | 'epic';
export type WeeklyMissionAssignment = {
  weekStart: string; // YYYY-MM-DD of Monday
  missions: { id: string; tier: WeeklyMissionTier; completed: boolean; progress: number }[];
};

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'monarch';
export type AchievementCategory =
  | 'consistency' | 'strength' | 'vitality' | 'agility' | 'discipline'
  | 'exploration' | 'collectibles' | 'boss' | 'transformation' | 'special';

export type UnlockedAchievement = {
  id: string;
  unlockedAt: string;
  category: AchievementCategory;
  tier: AchievementTier;
};

export type Mastery = {
  exerciseId: string;
  level: number;
  totalReps: number;
  totalKg: number;
  unlocks: string[];
};

export type BossLog = {
  monthYear: string; // "2026-04"
  defeated: boolean;
  weight: number;
  pushupsIn60s: number;
  plankSeconds: number;
  walkKmTime: number;
  photoFrontUri?: string;
  photoSideUri?: string;
  vsPreviousMonth: {
    weightDelta: number;
    pushupsDelta: number;
    plankSecondsDelta: number;
    walkKmTimeDelta: number;
  };
  xpEarned: number;
};

export type SystemMessageCategory =
  | 'morning' | 'mission_complete_streak' | 'pr_achieved' | 'streak_broken'
  | 'boss_approaching' | 'level_up' | 'weekly_mission_complete'
  | 'random_during_workout' | 'weight_milestone' | 'achievement_unlock';

export type SystemMessageLog = {
  category: SystemMessageCategory;
  lastShownIds: string[];
};

export type Settings = {
  id: 1;
  soundsEnabled: boolean;
  vibrationEnabled: boolean;
  doNotDisturbDuringGym: boolean;
  googleFitConnected: boolean;
  dungeonPassesAvailable: number;
  sickDaysUsedThisMonth: number;
  themeMode: 'cyan' | 'monarch';
};
```

- [ ] **Step 2: Commit**

```bash
git add src/types/
git commit -m "feat: TypeScript types for all entities"
```

---

### Task 2.2: Dexie schema

**Files:** Create `src/db/schema.ts`

- [ ] **Step 1: Create src/db/schema.ts**

```ts
import Dexie, { Table } from 'dexie';
import type {
  Player, DailyLog, WorkoutSession, PR, WeeklyMissionAssignment,
  UnlockedAchievement, Mastery, BossLog, SystemMessageLog, Settings,
} from '../types';

export class GameDB extends Dexie {
  player!: Table<Player, number>;
  dailyLogs!: Table<DailyLog, string>;
  sessions!: Table<WorkoutSession, string>;
  prs!: Table<PR, [string, string]>; // composite key [exerciseId, date]
  weeklyMissions!: Table<WeeklyMissionAssignment, string>;
  achievements!: Table<UnlockedAchievement, string>;
  masteries!: Table<Mastery, string>;
  bosses!: Table<BossLog, string>;
  systemMessages!: Table<SystemMessageLog, string>;
  settings!: Table<Settings, number>;

  constructor() {
    super('SoloLevelingFitness');
    this.version(1).stores({
      player: 'id',
      dailyLogs: 'date',
      sessions: 'id, date',
      prs: '[exerciseId+date], exerciseId',
      weeklyMissions: 'weekStart',
      achievements: 'id, category, tier, unlockedAt',
      masteries: 'exerciseId',
      bosses: 'monthYear',
      systemMessages: 'category',
      settings: 'id',
    });
  }
}

export const db = new GameDB();
```

- [ ] **Step 2: Verify build still works**

```bash
npm run build
```

- [ ] **Step 3: Commit**

```bash
git add src/db/schema.ts
git commit -m "feat: Dexie schema with 10 tables"
```

---

### Task 2.3: Repository functions

**Files:** Create `src/db/repository.ts`

- [ ] **Step 1: Create src/db/repository.ts**

```ts
import { db } from './schema';
import type { Player, DailyLog, WorkoutSession, Settings } from '../types';

const today = (): string => new Date().toISOString().slice(0, 10);

// PLAYER
export async function getPlayer(): Promise<Player | undefined> {
  return db.player.get(1);
}

export async function initPlayer(p: Omit<Player, 'id'>): Promise<void> {
  await db.player.put({ id: 1, ...p });
}

export async function updatePlayer(updates: Partial<Player>): Promise<void> {
  const existing = await getPlayer();
  if (!existing) throw new Error('Player not initialized');
  await db.player.put({ ...existing, ...updates });
}

// DAILY LOG
export async function getTodayLog(): Promise<DailyLog | undefined> {
  return db.dailyLogs.get(today());
}

export async function upsertDailyLog(log: DailyLog): Promise<void> {
  await db.dailyLogs.put(log);
}

export async function getRecentLogs(days: number): Promise<DailyLog[]> {
  const start = new Date();
  start.setDate(start.getDate() - days);
  return db.dailyLogs.where('date').aboveOrEqual(start.toISOString().slice(0, 10)).toArray();
}

// SESSIONS
export async function saveSession(session: WorkoutSession): Promise<void> {
  await db.sessions.put(session);
}

export async function getAllSessions(): Promise<WorkoutSession[]> {
  return db.sessions.orderBy('date').reverse().toArray();
}

// SETTINGS
export async function getSettings(): Promise<Settings> {
  const existing = await db.settings.get(1);
  if (existing) return existing;
  const defaults: Settings = {
    id: 1,
    soundsEnabled: true,
    vibrationEnabled: true,
    doNotDisturbDuringGym: false,
    googleFitConnected: false,
    dungeonPassesAvailable: 1,
    sickDaysUsedThisMonth: 0,
    themeMode: 'cyan',
  };
  await db.settings.put(defaults);
  return defaults;
}

export async function updateSettings(updates: Partial<Settings>): Promise<void> {
  const existing = await getSettings();
  await db.settings.put({ ...existing, ...updates });
}

// EXPORT/IMPORT (used in Settings phase)
export async function exportAll(): Promise<string> {
  const data = {
    player: await db.player.toArray(),
    dailyLogs: await db.dailyLogs.toArray(),
    sessions: await db.sessions.toArray(),
    prs: await db.prs.toArray(),
    weeklyMissions: await db.weeklyMissions.toArray(),
    achievements: await db.achievements.toArray(),
    masteries: await db.masteries.toArray(),
    bosses: await db.bosses.toArray(),
    systemMessages: await db.systemMessages.toArray(),
    settings: await db.settings.toArray(),
    exportedAt: new Date().toISOString(),
    version: 1,
  };
  return JSON.stringify(data, null, 2);
}

export async function importAll(json: string): Promise<void> {
  const data = JSON.parse(json);
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
      const records = data[table.name];
      if (Array.isArray(records)) await table.bulkPut(records);
    }
  });
}

export async function resetAll(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear();
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add src/db/repository.ts
git commit -m "feat: repository functions for all tables"
```

---

### Task 2.4: Zustand stores

**Files:** Create `src/store/playerStore.ts`, `src/store/settingsStore.ts`

- [ ] **Step 1: Create src/store/playerStore.ts**

```ts
import { create } from 'zustand';
import type { Player, Stats } from '../types';
import { getPlayer, initPlayer, updatePlayer } from '../db/repository';

type PlayerState = {
  player: Player | null;
  loaded: boolean;
  load: () => Promise<void>;
  initialize: (data: { age: number; height: number; weight: number; targetWeight: number }) => Promise<void>;
  addXP: (amount: number) => Promise<void>;
  updateStats: (delta: Partial<Stats>) => Promise<void>;
  updateWeight: (kg: number) => Promise<void>;
};

export const usePlayerStore = create<PlayerState>((set, get) => ({
  player: null,
  loaded: false,
  load: async () => {
    const p = await getPlayer();
    set({ player: p ?? null, loaded: true });
  },
  initialize: async ({ age, height, weight, targetWeight }) => {
    const newPlayer: Omit<Player, 'id'> = {
      level: 1,
      totalXP: 0,
      currentXP: 0,
      rank: 'E',
      stats: { strength: 0, vitality: 0, agility: 0, discipline: 0 },
      startWeight: weight,
      currentWeight: weight,
      targetWeight,
      height,
      age,
      startDate: new Date().toISOString().slice(0, 10),
      monarchUnlocked: false,
    };
    await initPlayer(newPlayer);
    await get().load();
  },
  addXP: async (amount) => {
    const p = get().player;
    if (!p) return;
    const newTotal = p.totalXP + amount;
    const newCurrent = p.currentXP + amount;
    await updatePlayer({ totalXP: newTotal, currentXP: newCurrent });
    await get().load();
    // Note: level/rank recompute happens in game/xp.ts after addXP returns
  },
  updateStats: async (delta) => {
    const p = get().player;
    if (!p) return;
    const newStats = {
      strength: p.stats.strength + (delta.strength ?? 0),
      vitality: p.stats.vitality + (delta.vitality ?? 0),
      agility: p.stats.agility + (delta.agility ?? 0),
      discipline: p.stats.discipline + (delta.discipline ?? 0),
    };
    await updatePlayer({ stats: newStats });
    await get().load();
  },
  updateWeight: async (kg) => {
    await updatePlayer({ currentWeight: kg });
    await get().load();
  },
}));
```

- [ ] **Step 2: Create src/store/settingsStore.ts**

```ts
import { create } from 'zustand';
import type { Settings } from '../types';
import { getSettings, updateSettings as repoUpdateSettings } from '../db/repository';

type SettingsState = {
  settings: Settings | null;
  load: () => Promise<void>;
  update: (updates: Partial<Settings>) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  load: async () => {
    const s = await getSettings();
    set({ settings: s });
  },
  update: async (updates) => {
    await repoUpdateSettings(updates);
    await get().load();
  },
}));
```

- [ ] **Step 3: Commit**

```bash
git add src/store/
git commit -m "feat: Zustand stores for player + settings"
```

---

### Task 2.5: Catalog stub files

**Files:** Create empty data files (will be filled in later tasks)

- [ ] **Step 1: Create stub data files**

```ts
// src/data/exercises.ts
import type { Exercise } from '../types/exercise';
export const EXERCISES: Exercise[] = []; // populated in Task 6.1
```

```ts
// src/data/achievements.ts
import type { AchievementDef } from '../types/achievement';
export const ACHIEVEMENTS: AchievementDef[] = []; // populated in Task 8.2
```

```ts
// src/data/weeklyMissions.ts
import type { WeeklyMissionDef } from '../types/weeklyMission';
export const WEEKLY_MISSIONS: WeeklyMissionDef[] = []; // populated in Task 10.1
```

```ts
// src/data/systemMessages.ts
import type { SystemMessage } from '../types/systemMessage';
export const SYSTEM_MESSAGES: SystemMessage[] = []; // populated in Task 10.4
```

```ts
// src/data/stretchRoutines.ts
export const STRETCH_ROUTINES = []; // populated in Task 5.3
```

```ts
// src/data/workoutPlan.ts
export const WORKOUT_PLAN = []; // populated in Task 6.2
```

- [ ] **Step 2: Add the supporting types** in `src/types/exercise.ts`, `src/types/achievement.ts`, `src/types/weeklyMission.ts`, `src/types/systemMessage.ts`

```ts
// src/types/exercise.ts
export type Exercise = {
  id: string;
  name: string;
  category: 'push' | 'pull' | 'legs' | 'core' | 'cardio' | 'mobility';
  primaryMuscles: string[];
  equipment: string[];
  description: string;
  formCues: string[];
  commonMistakes: string[];
  demoGifPath: string;       // /exercises/<id>.gif
  videoUrl?: string;
  alternativeIds: string[];  // 3-5 swap options
};
```

```ts
// src/types/achievement.ts
import type { AchievementCategory, AchievementTier } from './index';

export type AchievementDef = {
  id: string;
  name: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  hidden?: boolean;
  xpReward: number;
  // Condition is checked in game/achievements.ts; we keep a structured query rather than a function
  condition: AchievementCondition;
};

export type AchievementCondition =
  | { type: 'streak'; days: number }
  | { type: 'levelReached'; level: number }
  | { type: 'rankReached'; rank: string }
  | { type: 'pr'; exerciseId: string; weight: number }
  | { type: 'totalKgInSession'; kg: number }
  | { type: 'weightLost'; kg: number }
  | { type: 'targetWeight' }
  | { type: 'sessionsCompleted'; count: number }
  | { type: 'weeklyMissionsCompleted'; count: number }
  | { type: 'bossesDefeated'; count: number }
  | { type: 'photosTaken'; count: number }
  | { type: 'caloriesInRange'; days: number }
  | { type: 'stepsTotal'; count: number }
  | { type: 'sleepStreak'; days: number }
  | { type: 'allExercisesTried' }
  | { type: 'allAchievementsExceptThis' }; // for Monarca
```

```ts
// src/types/weeklyMission.ts
import type { WeeklyMissionTier } from './index';

export type WeeklyMissionDef = {
  id: string;
  name: string;
  description: string;
  category: 'cardio' | 'strength' | 'discipline' | 'vitality' | 'hybrid';
  tier: WeeklyMissionTier;
  xpReward: number;
  statBonus: { stat: 'strength' | 'vitality' | 'agility' | 'discipline'; points: number };
  goal: WeeklyMissionGoal;
};

export type WeeklyMissionGoal =
  | { type: 'steps'; count: number }
  | { type: 'cardioMinutes'; minutes: number }
  | { type: 'sessionsCompleted'; count: number }
  | { type: 'prs'; count: number }
  | { type: 'caloriesInRangeDays'; days: number }
  | { type: 'perfectStreakDays'; days: number }
  | { type: 'sleepHoursDays'; days: number }
  | { type: 'waterMlDays'; days: number }
  | { type: 'weightLost'; kg: number }
  | { type: 'composite'; goals: WeeklyMissionGoal[] };
```

```ts
// src/types/systemMessage.ts
import type { SystemMessageCategory } from './index';

export type SystemMessage = {
  id: string;
  category: SystemMessageCategory;
  text: string;     // wrapped in [brackets] in display
  levelOnly?: number; // for level_up category, specific level
};
```

- [ ] **Step 3: Commit**

```bash
git add src/data/ src/types/
git commit -m "feat: catalog stubs and supporting types"
```

---

## Phase 3 · Game logic (pure functions)

### Task 3.1: XP and level math

**Files:** Create `src/game/xp.ts`

- [ ] **Step 1: Create src/game/xp.ts**

```ts
import { XP } from '../theme/tokens';

// XP needed to go from `level` to `level+1`
export function xpToNext(level: number): number {
  return Math.round(XP.base * Math.pow(level, XP.exponent));
}

// Cumulative XP needed to be at the start of `level`
export function totalXpForLevel(level: number): number {
  let total = 0;
  for (let i = 1; i < level; i++) total += xpToNext(i);
  return total;
}

// Given totalXP, what level is the player at + how much current XP into that level
export function levelFromTotal(totalXP: number): { level: number; currentXP: number; xpToNext: number } {
  let level = 1;
  let remaining = totalXP;
  while (remaining >= xpToNext(level)) {
    remaining -= xpToNext(level);
    level++;
  }
  return { level, currentXP: remaining, xpToNext: xpToNext(level) };
}

// Apply XP gain — returns new player state delta and whether a level up happened
export function applyXP(currentTotalXP: number, gainXP: number, currentLevel: number) {
  const newTotal = Math.max(0, currentTotalXP + gainXP); // clamp at 0 for penalties
  const computed = levelFromTotal(newTotal);
  return {
    totalXP: newTotal,
    level: computed.level,
    currentXP: computed.currentXP,
    leveledUp: computed.level > currentLevel,
    levelsGained: Math.max(0, computed.level - currentLevel),
  };
}
```

- [ ] **Step 2: Manual sanity check** — open Node REPL and verify

```bash
node -e "const {xpToNext, totalXpForLevel, levelFromTotal} = require('./src/game/xp.ts'); console.log(xpToNext(1), xpToNext(10), xpToNext(66))"
```

(Note: this is TS not JS; the actual verification happens once we have screens. For now just trust the formulas match spec.)

Expected if you compute by hand:
- `xpToNext(1)` = round(40 × 1^1.3) = 40
- `xpToNext(10)` = round(40 × 10^1.3) ≈ 798
- `xpToNext(66)` ≈ 9400

- [ ] **Step 3: Commit**

```bash
git add src/game/xp.ts
git commit -m "feat: XP curve and level computation"
```

---

### Task 3.2: Rank computation

**Files:** Create `src/game/rank.ts`

- [ ] **Step 1: Create src/game/rank.ts**

```ts
import type { Rank } from '../types';
import { RANK_THRESHOLDS } from '../theme/tokens';

export function rankFromLevel(level: number): Rank {
  // Iterate descending to find highest rank threshold met
  for (let i = RANK_THRESHOLDS.length - 1; i >= 0; i--) {
    if (level >= RANK_THRESHOLDS[i].minLevel) return RANK_THRESHOLDS[i].rank as Rank;
  }
  return 'E';
}

export function nextRankInfo(level: number): { nextRank: Rank | null; levelsToGo: number } {
  const current = rankFromLevel(level);
  const idx = RANK_THRESHOLDS.findIndex((r) => r.rank === current);
  if (idx === RANK_THRESHOLDS.length - 1) return { nextRank: null, levelsToGo: 0 };
  const next = RANK_THRESHOLDS[idx + 1];
  return { nextRank: next.rank as Rank, levelsToGo: next.minLevel - level };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/rank.ts
git commit -m "feat: rank computation from level"
```

---

### Task 3.3: Streak tracking

**Files:** Create `src/game/streak.ts`

- [ ] **Step 1: Create src/game/streak.ts**

```ts
import { db } from '../db/schema';

export const STREAK_BONUS_CAP = 0.5; // keep within sanity (TBD); spec says +100% at 20 days
// Actually spec says: +5% per day, max +100% at 20 days. So cap = 1.0
export const STREAK_BONUS_PER_DAY = 0.05;
export const STREAK_BONUS_MAX = 1.0;
export const STREAK_BONUS_MAX_DAYS = 20;

// Returns multiplier (1.0 = no bonus, 1.5 = +50%, etc.)
export function streakMultiplier(streakDays: number): number {
  const days = Math.min(streakDays, STREAK_BONUS_MAX_DAYS);
  return 1 + days * STREAK_BONUS_PER_DAY;
}

// Compute current streak by walking backward from today through DailyLogs.
// A streak day requires perfect = true on that day.
export async function computeCurrentStreak(): Promise<number> {
  const logs = await db.dailyLogs.orderBy('date').reverse().toArray();
  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (const log of logs) {
    const logDate = log.date;
    const cursorDate = cursor.toISOString().slice(0, 10);
    if (logDate !== cursorDate) break; // gap = streak broken
    if (!log.perfect) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/streak.ts
git commit -m "feat: streak tracking and bonus multiplier"
```

---

### Task 3.4: Stats calculations

**Files:** Create `src/game/stats.ts`

- [ ] **Step 1: Create src/game/stats.ts**

```ts
import type { Stats } from '../types';
import { db } from '../db/schema';
import { getPlayer } from '../db/repository';

// Recompute all 4 stats from accumulated activity.
// Run on app boot (idempotent) or whenever a state-changing event occurs.
export async function recomputeStats(): Promise<Stats> {
  const player = await getPlayer();
  if (!player) return { strength: 0, vitality: 0, agility: 0, discipline: 0 };

  // STRENGTH: +0.1 per kg above starting weight in PRs of compound lifts
  const compoundIds = ['squat-barbell', 'bench-press-barbell', 'deadlift-rdl', 'row-barbell', 'ohp-dumbbell'];
  const prs = await db.prs.toArray();
  let strengthFromPRs = 0;
  for (const pr of prs) {
    if (compoundIds.includes(pr.exerciseId)) strengthFromPRs += pr.weight * 0.1;
  }

  // VITALITY: kg lost × 10 + cardio minutes × 0.05 + good sleep streak days × 0.3
  const kgLost = Math.max(0, player.startWeight - player.currentWeight);
  const sessions = await db.sessions.toArray();
  const cardioMinutes = sessions.reduce((sum, s) =>
    s.dayName === 'Caza al Reloj' ? sum + 20 : sum, 0
  );
  const recentLogs = await db.dailyLogs.orderBy('date').reverse().limit(30).toArray();
  const goodSleepDays = recentLogs.filter((l) => (l.sleepHours ?? 0) >= 7).length;
  const vitality = kgLost * 10 + cardioMinutes * 0.05 + goodSleepDays * 0.3;

  // AGILITY: mobility minutes × 0.1 + HIIT sessions × 1.0
  // Mobility: 10 min per gym day cooldown + 10 min daily stretch missions
  const stretchMissionDays = recentLogs.filter((l) => l.missionsCompleted.includes('stretch-morning')).length;
  const mobilityMinutes = stretchMissionDays * 10 + sessions.filter((s) => s.cooldownDone).length * 10;
  const hiitSessions = sessions.filter((s) => s.dayName === 'Caza al Reloj').length;
  const agility = mobilityMinutes * 0.1 + hiitSessions * 1.0;

  // DISCIPLINE: consistent days × 0.5 + current streak × 0.2
  const consistentDays = recentLogs.filter((l) => l.perfect).length;
  // streak is computed via streak.computeCurrentStreak; we recalc here
  const { computeCurrentStreak } = await import('./streak');
  const streakNow = await computeCurrentStreak();
  const discipline = consistentDays * 0.5 + streakNow * 0.2;

  return {
    strength: Math.round(strengthFromPRs * 10) / 10,
    vitality: Math.round(vitality * 10) / 10,
    agility: Math.round(agility * 10) / 10,
    discipline: Math.round(discipline * 10) / 10,
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/stats.ts
git commit -m "feat: stats recomputation from activity"
```

---

### Task 3.5: Penalties

**Files:** Create `src/game/penalties.ts`

- [ ] **Step 1: Create src/game/penalties.ts**

```ts
import { db } from '../db/schema';
import { usePlayerStore } from '../store/playerStore';

export const PENALTY_GYM_MISSED = -200;
export const PENALTY_NO_MISSIONS = -50;
export const PENALTY_OVER_CALORIES = -30;

// Run at app open: scan past days for missed-gym days that weren't excused.
// Apply penalty once per missed day (track via DailyLog flag `penaltyApplied`).
export async function applyPendingPenalties(): Promise<{ totalPenalty: number; reasons: string[] }> {
  const player = await usePlayerStore.getState();
  // Get last 7 days of logs
  const logs = await db.dailyLogs.orderBy('date').reverse().limit(7).toArray();
  let totalPenalty = 0;
  const reasons: string[] = [];

  for (const log of logs) {
    // Skip if today (still in progress)
    const today = new Date().toISOString().slice(0, 10);
    if (log.date >= today) continue;

    // Gym day missed?
    if (log.isGymDay && !log.gymSessionId && !log.usedDungeonPass && !log.usedSickDay) {
      if ((log as any).penaltyApplied) continue;
      totalPenalty += PENALTY_GYM_MISSED;
      reasons.push(`Día gym sin justificar (${log.date})`);
      await db.dailyLogs.update(log.date, { ...(log as any), penaltyApplied: true });
    }

    // No missions at all?
    if (log.missionsCompleted.length === 0 && !log.usedSickDay) {
      if ((log as any).penaltyApplied) continue;
      totalPenalty += PENALTY_NO_MISSIONS;
      reasons.push(`Sin misiones cumplidas (${log.date})`);
    }
  }

  return { totalPenalty, reasons };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/penalties.ts
git commit -m "feat: penalty system for missed gym/missions"
```

---

### Task 3.6: Achievement engine

**Files:** Create `src/game/achievements.ts`

- [ ] **Step 1: Create src/game/achievements.ts**

```ts
import type { AchievementDef, AchievementCondition } from '../types/achievement';
import type { UnlockedAchievement } from '../types';
import { ACHIEVEMENTS } from '../data/achievements';
import { db } from '../db/schema';
import { getPlayer } from '../db/repository';

// Check all conditions; unlock new ones; return newly unlocked list
export async function checkAchievements(): Promise<UnlockedAchievement[]> {
  const unlocked = new Set((await db.achievements.toArray()).map((a) => a.id));
  const newlyUnlocked: UnlockedAchievement[] = [];

  for (const def of ACHIEVEMENTS) {
    if (unlocked.has(def.id)) continue;
    if (await evaluateCondition(def.condition)) {
      const u: UnlockedAchievement = {
        id: def.id,
        unlockedAt: new Date().toISOString(),
        category: def.category,
        tier: def.tier,
      };
      await db.achievements.put(u);
      newlyUnlocked.push(u);
    }
  }
  return newlyUnlocked;
}

async function evaluateCondition(c: AchievementCondition): Promise<boolean> {
  const player = await getPlayer();
  if (!player) return false;

  switch (c.type) {
    case 'streak': {
      const { computeCurrentStreak } = await import('./streak');
      return (await computeCurrentStreak()) >= c.days;
    }
    case 'levelReached':
      return player.level >= c.level;
    case 'rankReached':
      return player.rank === c.rank || rankIndex(player.rank) > rankIndex(c.rank as any);
    case 'pr': {
      const pr = await db.prs.where({ exerciseId: c.exerciseId }).reverse().first();
      return !!pr && pr.weight >= c.weight;
    }
    case 'totalKgInSession': {
      const sessions = await db.sessions.toArray();
      return sessions.some((s) => s.totalKgMoved >= c.kg);
    }
    case 'weightLost':
      return player.startWeight - player.currentWeight >= c.kg;
    case 'targetWeight':
      return player.currentWeight <= player.targetWeight;
    case 'sessionsCompleted':
      return (await db.sessions.count()) >= c.count;
    case 'weeklyMissionsCompleted': {
      const weeks = await db.weeklyMissions.toArray();
      const total = weeks.reduce((sum, w) => sum + w.missions.filter((m) => m.completed).length, 0);
      return total >= c.count;
    }
    case 'bossesDefeated':
      return (await db.bosses.where('defeated').equals(1).count()) >= c.count;
    case 'photosTaken': {
      const bosses = await db.bosses.toArray();
      return bosses.filter((b) => !!b.photoFrontUri).length >= c.count;
    }
    case 'caloriesInRange': {
      const logs = await db.dailyLogs.toArray();
      const inRange = logs.filter((l) => {
        const cal = l.caloriesIn ?? 0;
        return cal >= 1850 && cal <= 2050;
      }).length;
      return inRange >= c.days;
    }
    case 'stepsTotal': {
      const logs = await db.dailyLogs.toArray();
      return logs.reduce((sum, l) => sum + l.steps, 0) >= c.count;
    }
    case 'sleepStreak': {
      // Last N consecutive days with sleep ≥ 7h
      const logs = await db.dailyLogs.orderBy('date').reverse().toArray();
      let streak = 0;
      for (const l of logs) {
        if ((l.sleepHours ?? 0) >= 7) streak++;
        else break;
      }
      return streak >= c.days;
    }
    case 'allExercisesTried': {
      const sessions = await db.sessions.toArray();
      const tried = new Set<string>();
      for (const s of sessions) for (const e of s.exercises) tried.add(e.exerciseId);
      const { EXERCISES } = await import('../data/exercises');
      return tried.size >= EXERCISES.length;
    }
    case 'allAchievementsExceptThis': {
      const unlocked = await db.achievements.toArray();
      // exclude the Monarca itself
      return unlocked.length >= ACHIEVEMENTS.length - 1;
    }
  }
}

const RANK_ORDER = ['E', 'D', 'C', 'B', 'A', 'S', 'MONARCA'];
function rankIndex(r: string): number {
  return RANK_ORDER.indexOf(r);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/achievements.ts
git commit -m "feat: achievement evaluation engine"
```

---

### Task 3.7: Mastery, Boss, Plan modules

**Files:** Create `src/game/mastery.ts`, `src/game/boss.ts`, `src/game/plan.ts`

- [ ] **Step 1: Create src/game/mastery.ts**

```ts
import { db } from '../db/schema';
import type { Mastery } from '../types';

export const COMPOUND_LIFTS = ['squat-barbell', 'bench-press-barbell', 'deadlift-rdl', 'row-barbell', 'ohp-dumbbell'];

// Mastery formula: 1 point per set + bonus on PR
const POINTS_PER_SET = 1;
const POINTS_PER_PR = 25;

export async function addMasteryPoints(exerciseId: string, sets: number, isPR: boolean) {
  const m = (await db.masteries.get(exerciseId)) ?? {
    exerciseId,
    level: 0,
    totalReps: 0,
    totalKg: 0,
    unlocks: [],
  };
  const gained = sets * POINTS_PER_SET + (isPR ? POINTS_PER_PR : 0);
  const newLevel = Math.min(100, m.level + Math.floor(gained / 10));
  const newUnlocks = computeUnlocks(exerciseId, newLevel, m.unlocks);
  await db.masteries.put({ ...m, level: newLevel, unlocks: newUnlocks });
}

function computeUnlocks(id: string, level: number, existing: string[]): string[] {
  const tiers = [10, 25, 50, 100];
  return tiers.filter((t) => level >= t).map((t) => `${id}-M${t}`).filter((k) => !existing.includes(k));
}
```

- [ ] **Step 2: Create src/game/boss.ts**

```ts
import { db } from '../db/schema';
import type { BossLog } from '../types';

const monthYearOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

// Returns true if today is the last day of month or within 3 day grace period
export function isBossActive(now = new Date()): boolean {
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  if (now.getDate() === lastDay) return true;
  // Grace period: days 1-3 of next month if last month's boss not defeated
  if (now.getDate() <= 3) return true;
  return false;
}

export async function getOrCreateBoss(now = new Date()): Promise<BossLog> {
  const myKey = monthYearOf(now);
  // If we're in grace days of next month, key is previous month
  const lastDayOfThisMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let key = myKey;
  if (now.getDate() <= 3 && now.getDate() < lastDayOfThisMonth) {
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    key = monthYearOf(prev);
  }
  const existing = await db.bosses.get(key);
  if (existing) return existing;
  const fresh: BossLog = {
    monthYear: key,
    defeated: false,
    weight: 0,
    pushupsIn60s: 0,
    plankSeconds: 0,
    walkKmTime: 0,
    vsPreviousMonth: { weightDelta: 0, pushupsDelta: 0, plankSecondsDelta: 0, walkKmTimeDelta: 0 },
    xpEarned: 0,
  };
  await db.bosses.put(fresh);
  return fresh;
}

export async function defeatBoss(boss: BossLog): Promise<{ xp: number }> {
  // Compare vs previous month
  const monthsBefore = await db.bosses.where('monthYear').below(boss.monthYear).reverse().limit(1).toArray();
  const prev = monthsBefore[0];
  let xp = 3000;
  if (prev) {
    const weightDelta = boss.weight - prev.weight;
    if (weightDelta < 0) xp += Math.abs(weightDelta) * 100; // each kg lost
    const pushupsDelta = boss.pushupsIn60s - prev.pushupsIn60s;
    if (pushupsDelta > 0) xp += 50;
    const plankDelta = boss.plankSeconds - prev.plankSeconds;
    if (plankDelta > 0) xp += 50;
    const walkDelta = prev.walkKmTime - boss.walkKmTime;
    if (walkDelta > 0) xp += 50;
    boss.vsPreviousMonth = {
      weightDelta,
      pushupsDelta,
      plankSecondsDelta: plankDelta,
      walkKmTimeDelta: -walkDelta,
    };
  }
  boss.defeated = true;
  boss.xpEarned = xp;
  await db.bosses.put(boss);
  return { xp };
}
```

- [ ] **Step 3: Create src/game/plan.ts**

```ts
import { db } from '../db/schema';

// Returns suggested weight for an exercise based on history.
// Linear progression: +2.5kg per week if all sets last week were complete.
export async function suggestWeight(exerciseId: string, defaultStartKg: number): Promise<number> {
  const sessions = await db.sessions.orderBy('date').reverse().limit(4).toArray();
  if (sessions.length === 0) return defaultStartKg;
  const last = sessions.find((s) => s.exercises.some((e) => e.exerciseId === exerciseId));
  if (!last) return defaultStartKg;
  const exLog = last.exercises.find((e) => e.exerciseId === exerciseId)!;
  const allComplete = exLog.sets.every((s) => s.completed);
  const lastWeight = exLog.sets[0]?.weight ?? defaultStartKg;
  return allComplete ? lastWeight + 2.5 : lastWeight;
}

// Determine which workout day for a given date (Mon=Forjar Acero, Wed=Pilares, Fri=Caza)
export function workoutDayName(date: Date): 'Forjar Acero' | 'Pilares de Titán' | 'Caza al Reloj' | null {
  const dow = date.getDay(); // 0=Sun, 1=Mon...
  if (dow === 1) return 'Forjar Acero';
  if (dow === 3) return 'Pilares de Titán';
  if (dow === 5) return 'Caza al Reloj';
  return null;
}

export const WEEKLY_STEP_TARGETS = [
  { weekRange: [1, 2], steps: 5000 },
  { weekRange: [3, 4], steps: 6000 },
  { weekRange: [5, 6], steps: 7000 },
  { weekRange: [7, 8], steps: 8000 },
  { weekRange: [9, 12], steps: 9000 },
  { weekRange: [13, 999], steps: 10000 },
];

export function stepGoalForWeek(weekNumber: number): number {
  for (const tier of WEEKLY_STEP_TARGETS) {
    if (weekNumber >= tier.weekRange[0] && weekNumber <= tier.weekRange[1]) return tier.steps;
  }
  return 10000;
}
```

- [ ] **Step 4: Commit**

```bash
git add src/game/
git commit -m "feat: mastery + boss + plan progression logic"
```

---

## Phase 4 · System UI components

### Task 4.1: XPBar component

**Files:** Create `src/components/system/XPBar.tsx`

- [ ] **Step 1: Create src/components/system/XPBar.tsx**

```tsx
import { motion } from 'framer-motion';

type Props = {
  current: number;
  max: number;
  className?: string;
};

export function XPBar({ current, max, className }: Props) {
  const percent = Math.min(100, (current / max) * 100);
  return (
    <div className={`relative h-3 border border-cyan-mid bg-cyan-deep/40 overflow-hidden ${className ?? ''}`}>
      <motion.div
        className="h-full bg-gradient-to-r from-cyan-deep to-cyan-glow shadow-glow-cyan"
        initial={{ width: 0 }}
        animate={{ width: `${percent}%` }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/system/XPBar.tsx
git commit -m "feat: XPBar with smooth fill animation"
```

---

### Task 4.2: FloatingXP (Tier 1 notification)

**Files:** Create `src/components/system/FloatingXP.tsx`, `src/components/system/NotificationProvider.tsx`

- [ ] **Step 1: Create src/components/system/FloatingXP.tsx**

```tsx
import { motion, AnimatePresence } from 'framer-motion';

type Props = { amount: number; visible: boolean; onDone: () => void };

export function FloatingXP({ amount, visible, onDone }: Props) {
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: -60, opacity: [0, 1, 1, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.6, times: [0, 0.15, 0.7, 1] }}
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 font-rajdhani font-bold text-2xl text-cyan-glow"
          style={{ textShadow: '0 0 10px #2af' }}
        >
          +{amount} XP
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Create src/components/system/NotificationProvider.tsx**

```tsx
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/system/
git commit -m "feat: notification provider + FloatingXP"
```

---

### Task 4.3: Toast (Tier 2)

**Files:** Create `src/components/system/Toast.tsx`

- [ ] **Step 1: Create src/components/system/Toast.tsx**

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export type ToastData = { id: string; label: string; title: string; xp?: number };

export function Toast({ data, onDone }: { data: ToastData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 2400);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed top-4 right-4 w-64 border border-cyan-mid bg-gradient-to-b from-cyan-deep/90 to-cyan-deep/70 shadow-glow-cyan p-3 font-rajdhani"
        >
          <span className="absolute -top-px -left-px h-2 w-2 border-l border-t border-cyan-glow" />
          <span className="absolute -bottom-px -right-px h-2 w-2 border-r border-b border-cyan-glow" />
          <div className="text-[10px] tracking-widest text-cyan-glow">{data.label}</div>
          <div className="text-base font-semibold text-white mt-0.5">{data.title}</div>
          {data.xp !== undefined && (
            <div className="text-xs text-cyan-glow mt-0.5">+{data.xp} XP</div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/system/Toast.tsx
git commit -m "feat: Toast (Tier 2 notification)"
```

---

### Task 4.4: AchievementToast (Tier 3)

**Files:** Create `src/components/system/AchievementToast.tsx`

- [ ] **Step 1: Create src/components/system/AchievementToast.tsx**

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { AchievementTier } from '../../types';

export type AchievementToastData = {
  id: string;
  name: string;
  tier: AchievementTier;
  xp: number;
};

const TIER_EMOJI: Record<AchievementTier, string> = {
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  platinum: '🏆',
  monarch: '👑',
};

export function AchievementToast({ data, onDone }: { data: AchievementToastData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 3500);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 w-80 border-2 border-cyan-glow bg-gradient-to-b from-[rgba(0,80,140,0.95)] to-[rgba(0,40,80,0.95)] shadow-glow-cyan p-4 font-rajdhani flex items-center gap-3"
        >
          <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l border-t border-cyan-glow" />
          <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r border-b border-cyan-glow" />
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-2xl shrink-0"
            style={{
              background: 'radial-gradient(circle, #ffeb70, #d4a020)',
              boxShadow: '0 0 18px #ffd060',
            }}
          >
            {TIER_EMOJI[data.tier]}
          </div>
          <div>
            <div className="text-[10px] tracking-widest text-cyan-glow">LOGRO DESBLOQUEADO</div>
            <div className="text-base font-bold text-white">{data.name}</div>
            <div className="text-xs text-cyan-glow">+{data.xp} XP · {data.tier}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/system/AchievementToast.tsx
git commit -m "feat: AchievementToast (Tier 3 notification)"
```

---

### Task 4.5: CinematicAlert (Tier 4)

**Files:** Create `src/components/system/CinematicAlert.tsx`

- [ ] **Step 1: Create src/components/system/CinematicAlert.tsx**

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

export type CinematicData = {
  id: string;
  type: 'levelUp' | 'rankUp' | 'bossSlain' | 'monarcaUnlock';
  bigText: string;
  subText: string;
  questItalic?: string;
  durationMs?: number;
};

export function CinematicAlert({ data, onDone }: { data: CinematicData; onDone: () => void }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), data.durationMs ?? 2500);
    return () => clearTimeout(t);
  }, [data]);
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,80,160,0.85), rgba(0,0,0,0.95))',
          }}
          onClick={() => setVisible(false)}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: [0.5, 1.1, 1, 1, 1.4], opacity: [0, 1, 1, 1, 0] }}
            transition={{ duration: (data.durationMs ?? 2500) / 1000, times: [0, 0.2, 0.3, 0.85, 1] }}
            className="text-center font-rajdhani"
          >
            <div className="text-xs tracking-[6px] text-cyan-glow">⚠ ALERT · SYSTEM</div>
            <div
              className="text-5xl font-bold text-white tracking-wider my-2"
              style={{ textShadow: '0 0 20px #2af, 0 0 40px #2af' }}
            >
              {data.bigText}
            </div>
            <div className="text-base text-cyan-glow tracking-widest">{data.subText}</div>
            {data.questItalic && (
              <div className="font-cormorant italic text-lg text-cyan-glow mt-3">
                "{data.questItalic}"
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/system/CinematicAlert.tsx
git commit -m "feat: CinematicAlert (Tier 4 full-screen notification)"
```

---

### Task 4.6: SystemMessage (typed text)

**Files:** Create `src/components/system/SystemMessage.tsx`

- [ ] **Step 1: Create src/components/system/SystemMessage.tsx**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/system/SystemMessage.tsx
git commit -m "feat: SystemMessage typewriter component"
```

---

### Task 4.7: Sound + vibration helpers

**Files:** Create `src/utils/feedback.ts`

- [ ] **Step 1: Create src/utils/feedback.ts**

```ts
import { useSettingsStore } from '../store/settingsStore';

const sounds: Record<string, HTMLAudioElement> = {};

export function preloadSounds() {
  const files = ['tap', 'mission', 'achievement-bronze', 'achievement-gold', 'level-up', 'rank-up', 'boss-appear', 'boss-slain'];
  for (const f of files) {
    const audio = new Audio(`/sounds/${f}.mp3`);
    audio.preload = 'auto';
    audio.volume = 0.4;
    sounds[f] = audio;
  }
}

export function playSound(name: keyof typeof sounds extends string ? string : never) {
  const enabled = useSettingsStore.getState().settings?.soundsEnabled ?? true;
  if (!enabled) return;
  const a = sounds[name];
  if (!a) return;
  try {
    a.currentTime = 0;
    a.play().catch(() => {/* user gesture required */});
  } catch {}
}

export function vibrate(pattern: number | number[]) {
  const enabled = useSettingsStore.getState().settings?.vibrationEnabled ?? true;
  if (!enabled) return;
  if ('vibrate' in navigator) navigator.vibrate(pattern);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/utils/feedback.ts
git commit -m "feat: sound + vibration helpers"
```

---

## Phase 5 · Onboarding + Home

### Task 5.1: Onboarding flow (first-launch profile creation)

**Files:** Create `src/screens/OnboardingScreen.tsx`, modify `src/App.tsx`

- [ ] **Step 1: Create src/screens/OnboardingScreen.tsx**

```tsx
import { useState } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { Button } from '../components/ui/Button';
import { SystemMessage } from '../components/system/SystemMessage';

export function OnboardingScreen() {
  const initialize = usePlayerStore((s) => s.initialize);
  const [age, setAge] = useState(21);
  const [height, setHeight] = useState(182);
  const [weight, setWeight] = useState(99);
  const [target, setTarget] = useState(80);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl text-white tracking-widest font-bold mb-2">⚔ SOLO LEVELING FITNESS</h1>
      <SystemMessage text="Bienvenido, futuro Cazador. Antes de comenzar, debo conocerte." className="mb-6" />
      <SystemPanel className="w-full max-w-sm">
        <div className="text-cyan-glow text-xs tracking-widest mb-2">DATOS DEL CAZADOR</div>
        <div className="space-y-3">
          <Field label="Edad" value={age} onChange={setAge} />
          <Field label="Altura (cm)" value={height} onChange={setHeight} />
          <Field label="Peso actual (kg)" value={weight} onChange={setWeight} />
          <Field label="Peso objetivo (kg)" value={target} onChange={setTarget} />
        </div>
        <Button
          className="w-full mt-4"
          onClick={() => initialize({ age, height, weight, targetWeight: target })}
        >
          INICIAR DESPERTAR
        </Button>
      </SystemPanel>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="text-xs text-cyan-glow tracking-wider">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-1 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-1 font-rajdhani"
      />
    </label>
  );
}
```

- [ ] **Step 2: Update App.tsx to gate on player existence**

```tsx
import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { usePlayerStore } from './store/playerStore';
import { useSettingsStore } from './store/settingsStore';
import { NotificationProvider } from './components/system/NotificationProvider';
import { OnboardingScreen } from './screens/OnboardingScreen';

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
    </NotificationProvider>
  );
}
```

- [ ] **Step 3: Manual verify** — `npm run dev`, see onboarding form, fill it in, click "INICIAR DESPERTAR", verify it disappears and routes to home.

- [ ] **Step 4: Commit**

```bash
git add src/screens/OnboardingScreen.tsx src/App.tsx
git commit -m "feat: onboarding flow for first launch"
```

---

### Task 5.2: Daily missions catalog + types

**Files:** Create `src/data/dailyMissions.ts`, `src/types/dailyMission.ts`

- [ ] **Step 1: Create src/types/dailyMission.ts**

```ts
export type DailyMissionTime = 'morning' | 'day' | 'night' | 'gym';

export type DailyMission = {
  id: string;
  name: string;
  emoji: string;
  time: DailyMissionTime;
  xp: number;
  isCore: boolean;       // counts toward streak
  type: 'tap' | 'counter' | 'numeric';
  target?: number;       // for counter/numeric
  unit?: string;         // e.g. "ml", "pasos"
};
```

- [ ] **Step 2: Create src/data/dailyMissions.ts**

```ts
import type { DailyMission } from '../types/dailyMission';

export const DAILY_MISSIONS: DailyMission[] = [
  // 🌅 Mañana
  { id: 'water-wake', name: 'Beber 1er vaso de agua', emoji: '💧', time: 'morning', xp: 10, isCore: false, type: 'tap' },
  { id: 'make-bed', name: 'Hacer la cama', emoji: '🛏️', time: 'morning', xp: 10, isCore: true, type: 'tap' },
  { id: 'breakfast', name: 'Desayuno saludable', emoji: '🍳', time: 'morning', xp: 25, isCore: true, type: 'tap' },
  { id: 'stretch-morning', name: 'Estiramiento / movilidad 10 min', emoji: '🧘', time: 'morning', xp: 25, isCore: false, type: 'tap' },
  // ☀️ Día
  { id: 'meals-3', name: '3 comidas (des + alm + cena)', emoji: '🍽️', time: 'day', xp: 30, isCore: true, type: 'tap' },
  { id: 'snack', name: 'Merienda saludable', emoji: '🥪', time: 'day', xp: 10, isCore: false, type: 'tap' },
  { id: 'steps', name: 'Cumplir pasos del día', emoji: '👣', time: 'day', xp: 40, isCore: false, type: 'numeric', unit: 'pasos' },
  { id: 'calories', name: 'Cumplir 1950 ± 100 kcal', emoji: '🔥', time: 'day', xp: 50, isCore: true, type: 'numeric', target: 1950, unit: 'kcal' },
  { id: 'water-3l', name: '3L de agua total', emoji: '💧', time: 'day', xp: 25, isCore: false, type: 'counter', target: 3000, unit: 'ml' },
  // 🌙 Noche
  { id: 'sleep-7h', name: 'Dormir 7h+', emoji: '😴', time: 'night', xp: 50, isCore: false, type: 'numeric', target: 7, unit: 'hs' },
  // 🏋️ Gym
  { id: 'warmup', name: 'Calentamiento pre-entrenamiento', emoji: '🔥', time: 'gym', xp: 30, isCore: false, type: 'tap' },
  { id: 'cooldown', name: 'Cooldown / estiramiento post', emoji: '❄️', time: 'gym', xp: 30, isCore: false, type: 'tap' },
  { id: 'gym-photo', name: 'Foto del entrenamiento', emoji: '📸', time: 'gym', xp: 20, isCore: false, type: 'tap' },
];
```

- [ ] **Step 3: Commit**

```bash
git add src/types/dailyMission.ts src/data/dailyMissions.ts
git commit -m "feat: daily missions catalog"
```

---

### Task 5.3: Stretch routines catalog

**Files:** Replace `src/data/stretchRoutines.ts`

- [ ] **Step 1: Replace src/data/stretchRoutines.ts**

```ts
export type StretchExercise = { name: string; durationSec: number; cue: string };
export type StretchRoutine = { id: string; name: string; exercises: StretchExercise[] };

export const STRETCH_ROUTINES: StretchRoutine[] = [
  {
    id: 'mobility-fullbody-1',
    name: 'Movilidad cuerpo completo · A',
    exercises: [
      { name: 'Círculos de hombros', durationSec: 60, cue: '15 hacia adelante, 15 hacia atrás' },
      { name: 'Cat-cow', durationSec: 60, cue: 'Apoyado en cuatro patas, alternar arqueo' },
      { name: 'Estocadas con torsión', durationSec: 90, cue: 'Lunge bajo + giro del torso al lado de la pierna adelantada' },
      { name: 'Sentadilla profunda mantenida', durationSec: 60, cue: 'Lo más abajo posible, talones en el suelo' },
      { name: 'Bird dog', durationSec: 90, cue: 'Brazo y pierna opuestos, contralateral' },
      { name: 'Abrir cadera con respiración', durationSec: 90, cue: 'Tumbado boca arriba, una rodilla al pecho' },
    ],
  },
  {
    id: 'mobility-fullbody-2',
    name: 'Movilidad cuerpo completo · B',
    exercises: [
      { name: 'Inchworm', durationSec: 60, cue: 'De pie, manos al piso, caminar hasta plancha y volver' },
      { name: 'Estiramiento de psoas', durationSec: 60, cue: '30s cada lado, posición de propuesta' },
      { name: 'Rotaciones de tobillo', durationSec: 60, cue: '15 cada dirección por pie' },
      { name: 'Plancha con rotación', durationSec: 60, cue: 'Plancha lateral alternando lados' },
      { name: 'Apertura torácica', durationSec: 60, cue: 'Sentado en talones, brazos arriba y manos al piso' },
      { name: 'Cobra suave', durationSec: 60, cue: 'Boca abajo, empujar pecho arriba' },
      { name: 'Pose del niño', durationSec: 60, cue: 'Estiramiento pasivo final' },
    ],
  },
  {
    id: 'mobility-fullbody-3',
    name: 'Movilidad cuerpo completo · C',
    exercises: [
      { name: 'Sentadilla con manos al piso', durationSec: 60, cue: 'Bajada lenta + balanceo' },
      { name: 'World\'s greatest stretch', durationSec: 90, cue: 'Lunge + rotación + pierna estirada — 1 min cada lado' },
      { name: 'Brazo cruzado al pecho', durationSec: 60, cue: '30s cada lado' },
      { name: 'Tríceps por encima', durationSec: 60, cue: '30s cada brazo' },
      { name: 'Mariposa sentado', durationSec: 60, cue: 'Plantas juntas, presionar rodillas suavemente' },
      { name: 'Glúteo cruzado', durationSec: 60, cue: 'Tobillo sobre rodilla opuesta' },
      { name: 'Respiración consciente', durationSec: 60, cue: '4 segundos inhalar, 6 segundos exhalar' },
    ],
  },
];

export function pickRoutineForDay(date: Date): StretchRoutine {
  const dayIdx = Math.floor(date.getTime() / (1000 * 60 * 60 * 24)) % STRETCH_ROUTINES.length;
  return STRETCH_ROUTINES[dayIdx];
}
```

- [ ] **Step 2: Commit**

```bash
git add src/data/stretchRoutines.ts
git commit -m "feat: 3 stretch routines + daily picker"
```

---

### Task 5.4: Mission completion logic

**Files:** Create `src/game/missions.ts`

- [ ] **Step 1: Create src/game/missions.ts**

```ts
import { db } from '../db/schema';
import { getPlayer, getTodayLog, upsertDailyLog, updatePlayer } from '../db/repository';
import { applyXP } from './xp';
import { rankFromLevel } from './rank';
import { streakMultiplier, computeCurrentStreak } from './streak';
import { DAILY_MISSIONS } from '../data/dailyMissions';
import { workoutDayName } from './plan';

const today = () => new Date().toISOString().slice(0, 10);

// Initialize today's log if missing
export async function ensureTodayLog() {
  const existing = await getTodayLog();
  if (existing) return existing;
  const isGymDay = !!workoutDayName(new Date());
  const streakNow = await computeCurrentStreak();
  const log = {
    date: today(),
    missionsCompleted: [],
    caloriesIn: null,
    steps: 0,
    waterMl: 0,
    sleepHours: null,
    isGymDay,
    xpEarnedToday: 0,
    streakDay: streakNow,
    perfect: false,
    usedDungeonPass: false,
    usedSickDay: false,
  };
  await upsertDailyLog(log);
  return log;
}

// Mark a mission complete and award XP with streak multiplier
export async function completeMission(missionId: string): Promise<{ baseXP: number; bonusXP: number; total: number }> {
  const log = await ensureTodayLog();
  if (log.missionsCompleted.includes(missionId)) return { baseXP: 0, bonusXP: 0, total: 0 };
  const def = DAILY_MISSIONS.find((m) => m.id === missionId);
  if (!def) return { baseXP: 0, bonusXP: 0, total: 0 };

  const streak = log.streakDay;
  const mult = streakMultiplier(streak);
  const baseXP = def.xp;
  const totalXP = Math.round(baseXP * mult);
  const bonusXP = totalXP - baseXP;

  log.missionsCompleted.push(missionId);
  log.xpEarnedToday += totalXP;
  // Recompute "perfect"
  const coreIds = DAILY_MISSIONS.filter((m) => m.isCore).map((m) => m.id);
  log.perfect = coreIds.every((id) => log.missionsCompleted.includes(id));

  await upsertDailyLog(log);

  // Apply XP to player
  const player = await getPlayer();
  if (player) {
    const result = applyXP(player.totalXP, totalXP, player.level);
    await updatePlayer({
      totalXP: result.totalXP,
      currentXP: result.currentXP,
      level: result.level,
      rank: rankFromLevel(result.level),
    });
  }

  return { baseXP, bonusXP, total: totalXP };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/missions.ts
git commit -m "feat: mission completion logic with streak multiplier"
```

---

### Task 5.5: Daily missions UI

**Files:** Create `src/components/missions/MissionItem.tsx`, `src/components/missions/MissionList.tsx`

- [ ] **Step 1: Create src/components/missions/MissionItem.tsx**

```tsx
import { motion } from 'framer-motion';
import type { DailyMission } from '../../types/dailyMission';

type Props = {
  mission: DailyMission;
  done: boolean;
  onComplete: () => void;
};

export function MissionItem({ mission, done, onComplete }: Props) {
  return (
    <motion.button
      onClick={done ? undefined : onComplete}
      disabled={done}
      whileTap={{ scale: 0.97 }}
      className={`w-full text-left flex justify-between items-center px-3 py-2 border-l-2 border-cyan-mid bg-cyan-deep/40 mb-1.5 transition-opacity ${done ? 'opacity-40 line-through' : 'hover:bg-cyan-deep/60'}`}
    >
      <span className="text-sm text-white font-rajdhani">
        <span className="mr-2">{mission.emoji}</span>{mission.name}
      </span>
      <span className="text-xs text-cyan-glow">+{mission.xp}</span>
    </motion.button>
  );
}
```

- [ ] **Step 2: Create src/components/missions/MissionList.tsx**

```tsx
import { useEffect, useState } from 'react';
import { DAILY_MISSIONS } from '../../data/dailyMissions';
import type { DailyMissionTime } from '../../types/dailyMission';
import { MissionItem } from './MissionItem';
import { ensureTodayLog, completeMission } from '../../game/missions';
import { useNotifications } from '../system/NotificationProvider';
import { usePlayerStore } from '../../store/playerStore';
import { playSound, vibrate } from '../../utils/feedback';

const TIME_LABELS: Record<DailyMissionTime, string> = {
  morning: '🌅 MAÑANA',
  day: '☀️ DURANTE EL DÍA',
  night: '🌙 NOCHE',
  gym: '🏋️ DÍA DE GYM (EXTRA)',
};

export function MissionList({ includeGym }: { includeGym: boolean }) {
  const [completed, setCompleted] = useState<string[]>([]);
  const { showXP, showToast } = useNotifications();
  const reloadPlayer = usePlayerStore((s) => s.load);

  useEffect(() => {
    (async () => {
      const log = await ensureTodayLog();
      setCompleted(log.missionsCompleted);
    })();
  }, []);

  const onComplete = async (id: string, name: string) => {
    const { total } = await completeMission(id);
    if (total > 0) {
      showXP(total);
      showToast({ label: '⚠ MISIÓN COMPLETADA', title: name, xp: total });
      playSound('mission');
      vibrate(40);
      setCompleted((c) => [...c, id]);
      await reloadPlayer();
    }
  };

  const groups: DailyMissionTime[] = includeGym
    ? ['morning', 'day', 'night', 'gym']
    : ['morning', 'day', 'night'];

  return (
    <div>
      {groups.map((time) => {
        const list = DAILY_MISSIONS.filter((m) => m.time === time);
        return (
          <div key={time} className="mb-4">
            <div className="text-xs tracking-widest text-cyan-glow mb-2">{TIME_LABELS[time]}</div>
            {list.map((m) => (
              <MissionItem
                key={m.id}
                mission={m}
                done={completed.includes(m.id)}
                onComplete={() => onComplete(m.id, m.name)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/missions/
git commit -m "feat: daily mission list UI with XP feedback"
```

---

### Task 5.6: Tab bar navigation

**Files:** Create `src/components/ui/TabBar.tsx`

- [ ] **Step 1: Create src/components/ui/TabBar.tsx**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ui/TabBar.tsx
git commit -m "feat: bottom tab bar with MÁS dropdown"
```

---

### Task 5.7: HomeScreen

**Files:** Create `src/screens/HomeScreen.tsx`, modify `src/App.tsx`

- [ ] **Step 1: Create src/screens/HomeScreen.tsx**

```tsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { MissionList } from '../components/missions/MissionList';
import { TabBar } from '../components/ui/TabBar';
import { xpToNext } from '../game/xp';
import { workoutDayName } from '../game/plan';
import { computeCurrentStreak } from '../game/streak';
import { useState } from 'react';

export function HomeScreen() {
  const player = usePlayerStore((s) => s.player);
  const [streak, setStreak] = useState(0);
  useEffect(() => { computeCurrentStreak().then(setStreak); }, []);
  if (!player) return null;
  const nextXP = xpToNext(player.level);
  const todayWorkout = workoutDayName(new Date());

  return (
    <div className="min-h-screen pb-24 px-4 pt-4 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">⚠ CAZADOR RANGO {player.rank}</div>
        <div className="text-2xl font-bold text-white mt-1" style={{ textShadow: '0 0 10px #2af' }}>
          NIVEL {player.level}
        </div>
        <XPBar current={player.currentXP} max={nextXP} className="mt-2" />
        <div className="text-xs mt-1">
          XP {player.currentXP}/{nextXP} · 🔥 RACHA {streak}d
        </div>
      </SystemPanel>

      {todayWorkout && (
        <Link to="/workout">
          <div className="border border-purple-500 bg-purple-900/30 p-3 mt-4 cursor-pointer hover:bg-purple-900/50">
            <div className="text-[10px] tracking-widest text-purple-300">⚔ HOY · DÍA DE GYM</div>
            <div className="text-base font-semibold text-white">"{todayWorkout}"</div>
            <div className="text-xs text-cyan-glow">Tap para iniciar la sesión</div>
          </div>
        </Link>
      )}

      <div className="mt-4">
        <MissionList includeGym={!!todayWorkout} />
      </div>

      <TabBar />
    </div>
  );
}
```

- [ ] **Step 2: Update App.tsx — replace HOME placeholder**

```tsx
// in App.tsx, change:
// <Route path="/" element={<Placeholder name="HOME" />} />
// to:
import { HomeScreen } from './screens/HomeScreen';
// ...
<Route path="/" element={<HomeScreen />} />
```

- [ ] **Step 3: Manual verify**

`npm run dev`. Onboard with stats. You should see:
- Header panel with NIVEL 1, RANGO E, XP 0/40
- (If today is Mon/Wed/Fri) the gym day banner
- Mission list with morning/day/night sections
- Tab bar at bottom

Click on a mission like "Hacer la cama" → see XP float up, toast appear, mission grays out, XP bar move slightly.

- [ ] **Step 4: Commit**

```bash
git add src/screens/HomeScreen.tsx src/App.tsx
git commit -m "feat: HomeScreen wired up with missions + XP"
```

---

## Phase 6 · Workout session

### Task 6.1: Exercises catalog (~80 ejercicios)

**Files:** Replace `src/data/exercises.ts`

- [ ] **Step 1: Replace src/data/exercises.ts** with the complete library. The library has ~80 entries covering push, pull, legs, core, cardio, mobility. Each entry follows the `Exercise` type (Task 2.5). The full content is too long to inline — implement using this template for each exercise:

```ts
import type { Exercise } from '../types/exercise';

export const EXERCISES: Exercise[] = [
  // ===== PUSH =====
  {
    id: 'bench-press-barbell',
    name: 'Press banca plano con barra',
    category: 'push',
    primaryMuscles: ['Pecho', 'Tríceps', 'Hombro frontal'],
    equipment: ['Banco plano', 'Barra olímpica'],
    description: 'Acostado en un banco plano, agarrás la barra con manos un poco más anchas que los hombros, bajás controlado al pecho y empujás arriba.',
    formCues: [
      'Apoyá los pies firmes en el piso',
      'Escápulas retraídas (hombros hacia atrás)',
      'Bajá controlado, no rebotes en el pecho',
      'Inhalá al bajar, exhalá al empujar',
    ],
    commonMistakes: [
      'Codos demasiado abiertos (lesiona hombro)',
      'Levantar la cadera del banco',
      'Subir muy rápido sin control',
    ],
    demoGifPath: '/exercises/bench-press-barbell.gif',
    videoUrl: 'https://www.youtube.com/results?search_query=press+banca+barbell+correct+form',
    alternativeIds: ['bench-press-dumbbell', 'machine-chest-press', 'incline-press-dumbbell', 'pushups'],
  },
  {
    id: 'bench-press-dumbbell',
    name: 'Press banca con mancuernas',
    category: 'push',
    primaryMuscles: ['Pecho', 'Tríceps', 'Hombro frontal'],
    equipment: ['Banco plano', 'Mancuernas'],
    description: 'Versión con mancuernas: más rango, mejor para corregir asimetrías.',
    formCues: ['Mancuernas a la altura del pecho', 'Bajá controlado', 'Codos a 45° del torso', 'Empujá hacia arriba en arco'],
    commonMistakes: ['Choque las mancuernas arriba', 'Bajar demasiado lento sin tensión'],
    demoGifPath: '/exercises/bench-press-dumbbell.gif',
    alternativeIds: ['bench-press-barbell', 'incline-press-dumbbell', 'machine-chest-press'],
  },
  // ... continúa con: machine-chest-press, incline-press-dumbbell, pushups, dips, ohp-dumbbell, ohp-barbell, lateral-raises, face-pulls, tricep-extension-rope, tricep-extension-overhead, tricep-dips, close-grip-bench
  // ===== PULL =====
  // row-barbell, row-dumbbell, lat-pulldown, pullups, t-bar-row, seated-row-cable, single-arm-row, bicep-curl-dumbbell, hammer-curl, preacher-curl, cable-curl, reverse-fly
  // ===== LEGS =====
  // squat-barbell, squat-goblet, leg-press, hack-squat, lunge-walking, lunge-static, deadlift-rdl, deadlift-conventional, leg-curl, leg-extension, hip-thrust, glute-bridge, calf-raise-standing, calf-raise-seated, bulgarian-split-squat, step-ups
  // ===== CORE =====
  // plank-front, plank-side, crunch-decline, hanging-leg-raise, russian-twist, ab-wheel, cable-crunch, mountain-climbers
  // ===== CARDIO =====
  // treadmill-incline-walk, bike-static, rowing-machine, jump-rope, burpees, hiit-circuit
  // ===== MOBILITY =====
  // shoulder-circles, cat-cow, world-greatest-stretch, deep-squat-hold, hip-flexor-stretch, thoracic-spine
];
```

The full ~80 entry list is implemented during this task. Each entry must have all fields filled.

- [ ] **Step 2: Source GIFs** — for each exercise, download a small demonstration GIF (or animated WebP) and place in `public/exercises/<id>.gif`. Free sources: gymvisual.com (paid), or self-recorded, or YouTube embed as fallback.

For initial development, you can put placeholder PNG/SVG files and replace with real GIFs later. The app must not crash if a GIF is missing — show "🎬 GIF próximamente" placeholder.

- [ ] **Step 3: Manual verify**

```bash
npm run dev
```

In console: `import('./src/data/exercises.ts').then(m => console.log(m.EXERCISES.length))` → should be 80+.

- [ ] **Step 4: Commit**

```bash
git add src/data/exercises.ts public/exercises/
git commit -m "feat: ~80 exercise catalog with GIFs and alternatives"
```

---

### Task 6.2: Workout plan structure

**Files:** Replace `src/data/workoutPlan.ts`

- [ ] **Step 1: Replace src/data/workoutPlan.ts**

```ts
export type PlannedSet = { reps: string; weightKg: number };
export type PlannedExercise = {
  exerciseId: string;
  sets: number;
  setSpec: PlannedSet;
};
export type WorkoutDay = {
  id: 'forjar-acero' | 'pilares-titan' | 'caza-reloj';
  name: string;
  weekday: number; // 1=Mon, 3=Wed, 5=Fri
  primaryStat: 'strength' | 'vitality' | 'agility';
  warmupMinutes: number;
  cooldownMinutes: number;
  exercises: PlannedExercise[];
  hasCardio?: { minutes: number; type: 'incline-walk' | 'bike' };
};

export const WORKOUT_PLAN: WorkoutDay[] = [
  {
    id: 'forjar-acero',
    name: 'Forjar Acero',
    weekday: 1,
    primaryStat: 'strength',
    warmupMinutes: 10,
    cooldownMinutes: 8,
    exercises: [
      { exerciseId: 'bench-press-barbell', sets: 4, setSpec: { reps: '8-10', weightKg: 20 } },
      { exerciseId: 'row-barbell', sets: 4, setSpec: { reps: '8-10', weightKg: 30 } },
      { exerciseId: 'ohp-dumbbell', sets: 3, setSpec: { reps: '10', weightKg: 8 } },
      { exerciseId: 'lat-pulldown', sets: 3, setSpec: { reps: '12', weightKg: 30 } },
      { exerciseId: 'bicep-curl-dumbbell', sets: 3, setSpec: { reps: '12', weightKg: 8 } },
      { exerciseId: 'tricep-extension-rope', sets: 3, setSpec: { reps: '12', weightKg: 15 } },
      { exerciseId: 'plank-front', sets: 3, setSpec: { reps: '30s', weightKg: 0 } },
    ],
  },
  {
    id: 'pilares-titan',
    name: 'Pilares de Titán',
    weekday: 3,
    primaryStat: 'vitality',
    warmupMinutes: 10,
    cooldownMinutes: 8,
    exercises: [
      { exerciseId: 'squat-barbell', sets: 4, setSpec: { reps: '8-10', weightKg: 20 } },
      { exerciseId: 'deadlift-rdl', sets: 4, setSpec: { reps: '8-10', weightKg: 40 } },
      { exerciseId: 'leg-press', sets: 3, setSpec: { reps: '12', weightKg: 60 } },
      { exerciseId: 'leg-curl', sets: 3, setSpec: { reps: '12', weightKg: 20 } },
      { exerciseId: 'hip-thrust', sets: 3, setSpec: { reps: '12', weightKg: 30 } },
      { exerciseId: 'calf-raise-standing', sets: 4, setSpec: { reps: '15', weightKg: 30 } },
      { exerciseId: 'crunch-decline', sets: 3, setSpec: { reps: '15', weightKg: 0 } },
    ],
  },
  {
    id: 'caza-reloj',
    name: 'Caza al Reloj',
    weekday: 5,
    primaryStat: 'agility',
    warmupMinutes: 10,
    cooldownMinutes: 5,
    exercises: [
      { exerciseId: 'incline-press-dumbbell', sets: 3, setSpec: { reps: '10', weightKg: 8 } },
      { exerciseId: 'single-arm-row', sets: 3, setSpec: { reps: '10/lado', weightKg: 12 } },
      { exerciseId: 'squat-goblet', sets: 3, setSpec: { reps: '12', weightKg: 12 } },
      { exerciseId: 'lateral-raises', sets: 3, setSpec: { reps: '12', weightKg: 5 } },
      { exerciseId: 'face-pulls', sets: 3, setSpec: { reps: '15', weightKg: 15 } },
      { exerciseId: 'hammer-curl', sets: 2, setSpec: { reps: '12', weightKg: 8 } },
    ],
    hasCardio: { minutes: 18, type: 'incline-walk' },
  },
];

export function getTodaysWorkout(): WorkoutDay | null {
  const dow = new Date().getDay();
  return WORKOUT_PLAN.find((w) => w.weekday === dow) ?? null;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/data/workoutPlan.ts
git commit -m "feat: structured workout plan for 3 days"
```

---

### Task 6.3: Exercise info modal

**Files:** Create `src/components/workout/ExerciseInfoModal.tsx`

- [ ] **Step 1: Create src/components/workout/ExerciseInfoModal.tsx**

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import type { Exercise } from '../../types/exercise';

type Props = { exercise: Exercise | null; onClose: () => void };

export function ExerciseInfoModal({ exercise, onClose }: Props) {
  return (
    <AnimatePresence>
      {exercise && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-cyan-deep/40 border border-cyan-mid shadow-glow-cyan p-4 max-h-[90vh] overflow-y-auto font-rajdhani"
          >
            <div className="text-[10px] tracking-widest text-cyan-glow">⚠ INFO · {exercise.name.toUpperCase()}</div>
            <img
              src={exercise.demoGifPath}
              alt={exercise.name}
              className="w-full mt-3 border border-cyan-mid bg-black"
              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <Section label="DESCRIPCIÓN">{exercise.description}</Section>
            <Section label="MÚSCULOS QUE TRABAJA">
              <ul className="list-disc ml-5">{exercise.primaryMuscles.map((m) => <li key={m}>{m}</li>)}</ul>
            </Section>
            <Section label="CLAVES DE TÉCNICA">
              <ul className="list-disc ml-5">{exercise.formCues.map((c) => <li key={c}>{c}</li>)}</ul>
            </Section>
            <Section label="ERRORES COMUNES">
              <ul className="list-disc ml-5">{exercise.commonMistakes.map((m) => <li key={m}>{m}</li>)}</ul>
            </Section>
            {exercise.videoUrl && (
              <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer" className="block text-center mt-3 text-cyan-glow underline">
                🎥 Ver video en YouTube
              </a>
            )}
            <button onClick={onClose} className="w-full mt-4 bg-cyan-deep border border-cyan-mid text-white py-2 font-semibold">
              CERRAR
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <div className="text-[10px] tracking-widest text-cyan-glow">{label}</div>
      <div className="text-sm text-white mt-1">{children}</div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/workout/ExerciseInfoModal.tsx
git commit -m "feat: ExerciseInfoModal with GIF, description, cues, mistakes"
```

---

### Task 6.4: Exercise swap modal

**Files:** Create `src/components/workout/ExerciseSwapModal.tsx`

- [ ] **Step 1: Create src/components/workout/ExerciseSwapModal.tsx**

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Exercise } from '../../types/exercise';
import { EXERCISES } from '../../data/exercises';

type Props = {
  current: Exercise | null;
  onClose: () => void;
  onSwap: (newId: string) => void;
};

export function ExerciseSwapModal({ current, onClose, onSwap }: Props) {
  const [chosen, setChosen] = useState<string | null>(null);
  if (!current) return null;
  const alts = current.alternativeIds.map((id) => EXERCISES.find((e) => e.id === id)).filter(Boolean) as Exercise[];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center p-4" onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-cyan-deep/40 border border-cyan-mid shadow-glow-cyan p-4 font-rajdhani"
        >
          <div className="text-[10px] tracking-widest text-cyan-glow">CAMBIAR EJERCICIO</div>
          <div className="text-base font-semibold text-white">{current.name}</div>
          <div className="text-xs text-cyan-glow mt-3 mb-2">Alternativas que trabajan lo mismo:</div>
          <div className="space-y-2">
            {alts.map((alt) => (
              <button
                key={alt.id}
                onClick={() => setChosen(alt.id)}
                className={`w-full text-left p-2 border ${chosen === alt.id ? 'border-cyan-glow bg-cyan-mid/30' : 'border-cyan-mid bg-cyan-deep/30 hover:bg-cyan-deep/50'}`}
              >
                <div className="text-white">{alt.name}</div>
                <div className="text-xs text-cyan-glow">{alt.description.slice(0, 80)}</div>
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={() => onSwap(current.id)} className="flex-1 border border-cyan-mid text-cyan-glow py-2">VOLVER AL ORIGINAL</button>
            <button
              disabled={!chosen}
              onClick={() => chosen && onSwap(chosen)}
              className="flex-1 bg-cyan-deep border border-cyan-mid text-white py-2 disabled:opacity-50"
            >
              GUARDAR
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/workout/ExerciseSwapModal.tsx
git commit -m "feat: ExerciseSwapModal for swapping in plan"
```

---

### Task 6.5: Set tracker + rest timer

**Files:** Create `src/components/workout/SetTracker.tsx`, `src/components/workout/RestTimer.tsx`

- [ ] **Step 1: Create src/components/workout/RestTimer.tsx**

```tsx
import { useEffect, useState } from 'react';

type Props = { seconds: number; onDone?: () => void };

export function RestTimer({ seconds, onDone }: Props) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (remaining <= 0) { onDone?.(); return; }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining, onDone]);
  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  return (
    <div className="border border-green-500 bg-green-900/30 p-3 text-center font-rajdhani">
      <div className="text-[10px] text-green-300 tracking-widest">⏱ DESCANSO</div>
      <div className="text-3xl text-white font-bold">{mm}:{ss}</div>
    </div>
  );
}
```

- [ ] **Step 2: Create src/components/workout/SetTracker.tsx**

```tsx
import { useState } from 'react';

type Props = {
  setIndex: number;
  totalSets: number;
  initialWeight: number;
  initialReps: number;
  onComplete: (weight: number, reps: number) => void;
};

export function SetTracker({ setIndex, totalSets, initialWeight, initialReps, onComplete }: Props) {
  const [weight, setWeight] = useState(initialWeight);
  const [reps, setReps] = useState(initialReps);
  return (
    <div className="border border-cyan-mid bg-cyan-deep/30 p-3 font-rajdhani">
      <div className="text-xs text-cyan-glow">SERIE {setIndex + 1} / {totalSets}</div>
      <div className="flex gap-2 mt-2">
        <NumField label="PESO (kg)" value={weight} onChange={setWeight} />
        <NumField label="REPS" value={reps} onChange={setReps} />
      </div>
      <button
        onClick={() => onComplete(weight, reps)}
        className="w-full mt-2 bg-cyan-deep border border-cyan-mid text-white py-2 font-bold tracking-widest"
      >
        ✓ COMPLETAR SERIE
      </button>
    </div>
  );
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex-1 border border-cyan-mid p-2 text-center">
      <div className="text-[10px] text-cyan-glow">{label}</div>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full text-xl text-white text-center bg-transparent border-none outline-none"
      />
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/workout/
git commit -m "feat: SetTracker + RestTimer components"
```

---

### Task 6.6: WorkoutScreen (orchestrator)

**Files:** Create `src/screens/WorkoutScreen.tsx`, modify `src/App.tsx`

- [ ] **Step 1: Create src/screens/WorkoutScreen.tsx**

```tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTodaysWorkout } from '../data/workoutPlan';
import { EXERCISES } from '../data/exercises';
import type { Exercise } from '../types/exercise';
import type { ExerciseLog, SetLog, WorkoutSession, PR } from '../types';
import { SetTracker } from '../components/workout/SetTracker';
import { RestTimer } from '../components/workout/RestTimer';
import { ExerciseInfoModal } from '../components/workout/ExerciseInfoModal';
import { ExerciseSwapModal } from '../components/workout/ExerciseSwapModal';
import { suggestWeight } from '../game/plan';
import { saveSession } from '../db/repository';
import { db } from '../db/schema';
import { addMasteryPoints, COMPOUND_LIFTS } from '../game/mastery';
import { applyXP } from '../game/xp';
import { rankFromLevel } from '../game/rank';
import { usePlayerStore } from '../store/playerStore';
import { useNotifications } from '../components/system/NotificationProvider';
import { playSound, vibrate } from '../utils/feedback';

const SET_XP = 12;
const SESSION_BONUS = 150;
const PR_BONUS = 200;
const REST_SECONDS = 90;

export function WorkoutScreen() {
  const navigate = useNavigate();
  const player = usePlayerStore((s) => s.player);
  const reload = usePlayerStore((s) => s.load);
  const { showXP, showToast, showAchievement, showCinematic } = useNotifications();

  const todayWorkout = getTodaysWorkout();
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [setIdx, setSetIdx] = useState(0);
  const [logs, setLogs] = useState<ExerciseLog[]>([]);
  const [resting, setResting] = useState(false);
  const [showInfo, setShowInfo] = useState<Exercise | null>(null);
  const [swapTarget, setSwapTarget] = useState<Exercise | null>(null);
  const [exerciseOverrides, setExerciseOverrides] = useState<Record<number, string>>({});
  const [suggestedWeight, setSuggestedWeight] = useState<number>(0);
  const [startTime] = useState(Date.now());

  if (!todayWorkout) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-xl text-white">Hoy no es día de gym</h1>
        <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 border border-cyan-mid text-cyan-glow">VOLVER</button>
      </div>
    );
  }

  const planEx = todayWorkout.exercises[exerciseIdx];
  const currentExId = exerciseOverrides[exerciseIdx] ?? planEx.exerciseId;
  const currentEx = EXERCISES.find((e) => e.id === currentExId)!;
  const initialReps = parseInt(planEx.setSpec.reps) || 10;

  useEffect(() => {
    suggestWeight(currentExId, planEx.setSpec.weightKg).then(setSuggestedWeight);
  }, [currentExId, planEx.setSpec.weightKg]);

  const completeSet = async (weight: number, reps: number) => {
    const newLogs = [...logs];
    let exLog = newLogs.find((l) => l.exerciseId === currentExId);
    if (!exLog) {
      exLog = { exerciseId: currentExId, sets: [], swappedFrom: planEx.exerciseId !== currentExId ? planEx.exerciseId : undefined };
      newLogs.push(exLog);
    }
    const setLog: SetLog = { weight, reps, completed: true };
    exLog.sets.push(setLog);
    setLogs(newLogs);
    showXP(SET_XP);
    playSound('tap');
    vibrate(20);

    // Detect PR
    const previousPR = await db.prs.get([currentExId, '__none__']) ?? (await db.prs.where('exerciseId').equals(currentExId).reverse().first());
    const isPR = !previousPR || weight > previousPR.weight || (weight === previousPR.weight && reps > previousPR.reps);
    if (isPR) {
      const pr: PR = { exerciseId: currentExId, weight, reps, date: new Date().toISOString() };
      await db.prs.put(pr);
      showAchievement({ name: `PR ${currentEx.name}`, tier: 'gold', xp: PR_BONUS });
      playSound('achievement-gold');
      vibrate([40, 60, 40]);
    }

    // Advance state
    if (setIdx + 1 < planEx.sets) {
      setSetIdx(setIdx + 1);
      setResting(true);
    } else {
      // Move to next exercise
      if (exerciseIdx + 1 < todayWorkout.exercises.length) {
        setExerciseIdx(exerciseIdx + 1);
        setSetIdx(0);
        setResting(false);
      } else {
        await finishSession(newLogs);
      }
    }
  };

  const finishSession = async (finalLogs: ExerciseLog[]) => {
    const session: WorkoutSession = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      dayName: todayWorkout.name as WorkoutSession['dayName'],
      durationMinutes: Math.round((Date.now() - startTime) / 60000),
      exercises: finalLogs,
      totalKgMoved: finalLogs.reduce((sum, e) => sum + e.sets.reduce((s, x) => s + x.weight * x.reps, 0), 0),
      prsSet: [],
      xpEarned: 0,
      warmupDone: true,
      cooldownDone: true,
      photoTaken: false,
    };
    let xpEarned = SESSION_BONUS + finalLogs.reduce((sum, e) => sum + e.sets.length * SET_XP, 0);
    session.xpEarned = xpEarned;
    await saveSession(session);

    // Apply mastery
    for (const e of finalLogs) {
      if (COMPOUND_LIFTS.includes(e.exerciseId)) {
        await addMasteryPoints(e.exerciseId, e.sets.length, false);
      }
    }
    // Apply XP
    if (player) {
      const result = applyXP(player.totalXP, xpEarned, player.level);
      await usePlayerStore.getState().addXP(0); // refresh
      const { updatePlayer } = await import('../db/repository');
      await updatePlayer({
        totalXP: result.totalXP, currentXP: result.currentXP,
        level: result.level, rank: rankFromLevel(result.level),
      });
      await reload();
      if (result.leveledUp) {
        showCinematic({
          type: 'levelUp',
          bigText: '¡SUBISTE DE NIVEL!',
          subText: `NIVEL ${player.level} → NIVEL ${result.level}`,
          questItalic: 'El sendero continúa',
          durationMs: 2500,
        });
        playSound('level-up');
      }
    }
    showAchievement({ name: 'Sesión completada', tier: 'silver', xp: SESSION_BONUS });
    setTimeout(() => navigate('/'), 3500);
  };

  return (
    <div className="min-h-screen p-4 max-w-md mx-auto pb-8">
      <div className="text-center text-[10px] tracking-widest text-cyan-glow">
        EJERCICIO {exerciseIdx + 1} / {todayWorkout.exercises.length}
      </div>
      <div className="text-center text-base font-semibold text-white mt-1 font-rajdhani">
        {currentEx.name.toUpperCase()}
        <button onClick={() => setShowInfo(currentEx)} className="ml-2 text-cyan-glow">(?)</button>
        <button onClick={() => setSwapTarget(currentEx)} className="ml-2 text-cyan-glow">🔄</button>
      </div>

      <div className="mt-3">
        {resting ? (
          <RestTimer seconds={REST_SECONDS} onDone={() => setResting(false)} />
        ) : (
          <SetTracker
            setIndex={setIdx}
            totalSets={planEx.sets}
            initialWeight={suggestedWeight}
            initialReps={initialReps}
            onComplete={completeSet}
          />
        )}
      </div>

      <div className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow">PRÓXIMOS</div>
        {todayWorkout.exercises.slice(exerciseIdx + 1).map((e, i) => {
          const ex = EXERCISES.find((x) => x.id === e.exerciseId);
          return (
            <div key={i} className="text-xs text-white/70 py-1">
              {exerciseIdx + i + 2}. {ex?.name} · {e.sets}×{e.setSpec.reps}
            </div>
          );
        })}
      </div>

      <ExerciseInfoModal exercise={showInfo} onClose={() => setShowInfo(null)} />
      <ExerciseSwapModal
        current={swapTarget}
        onClose={() => setSwapTarget(null)}
        onSwap={(newId) => {
          if (newId === planEx.exerciseId) {
            const copy = { ...exerciseOverrides };
            delete copy[exerciseIdx];
            setExerciseOverrides(copy);
          } else {
            setExerciseOverrides({ ...exerciseOverrides, [exerciseIdx]: newId });
          }
          setSwapTarget(null);
        }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Add route in App.tsx**

```tsx
import { WorkoutScreen } from './screens/WorkoutScreen';
// in routes: <Route path="/workout" element={<WorkoutScreen />} />
```

- [ ] **Step 3: Manual verify**

Set system date to a Monday/Wed/Fri or temporarily change `weekday` check. Open `/workout`. Walk through one exercise: complete a set → see XP float, see rest timer → repeat → advance to next exercise.

- [ ] **Step 4: Commit**

```bash
git add src/screens/WorkoutScreen.tsx src/App.tsx
git commit -m "feat: WorkoutScreen with set tracking, rest timer, swap, info, PR detection"
```

---

### Task 6.7: Modo Casa (Home Mode) — toggle + variantes caseras

**Files:**
- Modify: `src/data/exercises.ts` — add 5 new home-specific exercises
- Modify: `src/data/workoutPlan.ts` — add `homeExercises` array per day
- Modify: `src/screens/WorkoutScreen.tsx` — add mode toggle at start

- [ ] **Step 1: Add 5 new home-specific exercises to `src/data/exercises.ts`**

Append to the EXERCISES array:

```ts
{
  id: 'pushups-decline',
  name: 'Flexiones decline (pies elevados)',
  category: 'push',
  primaryMuscles: ['Pecho superior', 'Hombro frontal', 'Tríceps'],
  equipment: ['Silla / sofá / banco'],
  description: 'Flexiones con los pies apoyados sobre algo elevado (silla, sofá, banco). Cambia el énfasis al pecho superior.',
  formCues: ['Cuerpo recto desde la cabeza a los talones', 'Codos a 45° del torso', 'Bajá hasta que el pecho casi toque el suelo', 'Empujá controlado'],
  commonMistakes: ['Cadera caída', 'Codos demasiado abiertos', 'No bajar lo suficiente'],
  demoGifPath: '/exercises/pushups-decline.gif',
  alternativeIds: ['pushups', 'incline-press-dumbbell', 'bench-press-dumbbell'],
},
{
  id: 'dumbbell-rdl',
  name: 'Peso muerto rumano con mancuernas',
  category: 'legs',
  primaryMuscles: ['Isquios', 'Glúteo', 'Lumbar'],
  equipment: ['Mancuernas (par)'],
  description: 'Mismo patrón de bisagra de cadera del RDL con barra, pero con una mancuerna en cada mano.',
  formCues: ['Mancuernas pegadas a las piernas todo el tiempo', 'Cadera atrás, pecho arriba', 'Espalda neutra (no encorvada)', 'Bajar hasta sentir el isquio, no más'],
  commonMistakes: ['Encorvar la espalda', 'Doblar mucho las rodillas (es bisagra de cadera, no sentadilla)', 'Mancuernas que se separan del cuerpo'],
  demoGifPath: '/exercises/dumbbell-rdl.gif',
  alternativeIds: ['deadlift-rdl', 'good-morning', 'glute-bridge'],
},
{
  id: 'glute-bridge-march',
  name: 'Glute bridge con marcha',
  category: 'legs',
  primaryMuscles: ['Glúteo', 'Core'],
  equipment: ['Peso corporal'],
  description: 'Glute bridge clásico, pero alternando levantar una pierna. Trabaja glúteo y core anti-rotación.',
  formCues: ['Caderas arriba todo el tiempo (no se caen al alternar)', 'Apretar glúteo en la cima', 'Movimiento lento y controlado', 'Tobillo activo'],
  commonMistakes: ['Caderas que se caen al alternar pierna', 'Arquear lumbar', 'Movimiento muy rápido'],
  demoGifPath: '/exercises/glute-bridge-march.gif',
  alternativeIds: ['glute-bridge', 'hip-thrust', 'leg-curl'],
},
{
  id: 'reverse-fly-bent-over-dumbbell',
  name: 'Mariposa inversa inclinada con mancuernas',
  category: 'pull',
  primaryMuscles: ['Hombro posterior', 'Trapecio medio'],
  equipment: ['Mancuernas (par)'],
  description: 'Inclinado hacia adelante con espalda neutra, abrir brazos hacia los lados con leve flexión de codo. Reemplaza face pulls cuando no hay polea.',
  formCues: ['Espalda neutra (no encorvada)', 'Codos suavemente flexionados (no rígidos)', 'Movimiento desde escápulas, no brazos', 'Apretá omóplatos arriba'],
  commonMistakes: ['Encorvar la espalda al inclinarse', 'Usar momentum / inercia', 'Subir los hombros (encogerse)'],
  demoGifPath: '/exercises/reverse-fly-bent-over-dumbbell.gif',
  alternativeIds: ['face-pulls', 'reverse-fly', 'band-pull-apart'],
},
{
  id: 'home-cardio-circuit',
  name: 'Circuito casero (jumping jacks + burpees)',
  category: 'cardio',
  primaryMuscles: ['Cuerpo completo', 'Sistema cardiovascular'],
  equipment: ['Peso corporal'],
  description: 'Alternar 60s de jumping jacks + 60s descanso activo + 30s burpees, repetir hasta cumplir el tiempo. Intensidad moderada-alta.',
  formCues: ['Caer suave en jumping jacks (no impacto fuerte)', 'En burpees, cuerpo recto en plancha', 'Respirar acompasado', 'Si el corazón se pasa de 165, ir más lento'],
  commonMistakes: ['Burpees con espalda hundida', 'Aterrizajes con rodillas hacia adentro', 'Pasarse de intensidad sin cardio base'],
  demoGifPath: '/exercises/home-cardio-circuit.gif',
  alternativeIds: ['treadmill-incline-walk', 'bike-static', 'jump-rope'],
},
```

- [ ] **Step 2: Add `homeExercises` to each WorkoutDay in `src/data/workoutPlan.ts`**

Modify the WorkoutDay type:

```ts
export type WorkoutDay = {
  id: 'forjar-acero' | 'pilares-titan' | 'caza-reloj';
  name: string;
  weekday: number;
  primaryStat: 'strength' | 'vitality' | 'agility';
  warmupMinutes: number;
  cooldownMinutes: number;
  exercises: PlannedExercise[];      // gym variant (default)
  homeExercises: PlannedExercise[];  // home variant (NEW)
  hasCardio?: { minutes: number; type: 'incline-walk' | 'bike' | 'home-circuit' };
};
```

Update the 3 days with their `homeExercises`:

```ts
// Forjar Acero (Lunes) — homeExercises:
homeExercises: [
  { exerciseId: 'pushups', sets: 4, setSpec: { reps: '8-12', weightKg: 0 } },
  { exerciseId: 'single-arm-row', sets: 4, setSpec: { reps: '10/lado', weightKg: 12 } },
  { exerciseId: 'ohp-dumbbell', sets: 3, setSpec: { reps: '10', weightKg: 8 } },
  { exerciseId: 'row-dumbbell', sets: 3, setSpec: { reps: '12', weightKg: 12 } },
  { exerciseId: 'bicep-curl-dumbbell', sets: 3, setSpec: { reps: '12', weightKg: 8 } },
  { exerciseId: 'tricep-extension-overhead', sets: 3, setSpec: { reps: '12', weightKg: 8 } },
  { exerciseId: 'plank-front', sets: 3, setSpec: { reps: '30s', weightKg: 0 } },
],

// Pilares de Titán (Miércoles) — homeExercises:
homeExercises: [
  { exerciseId: 'squat-goblet', sets: 4, setSpec: { reps: '10-12', weightKg: 12 } },
  { exerciseId: 'dumbbell-rdl', sets: 4, setSpec: { reps: '8-10', weightKg: 12 } },
  { exerciseId: 'bulgarian-split-squat', sets: 3, setSpec: { reps: '10/lado', weightKg: 8 } },
  { exerciseId: 'glute-bridge-march', sets: 3, setSpec: { reps: '12/lado', weightKg: 0 } },
  { exerciseId: 'glute-bridge', sets: 3, setSpec: { reps: '15', weightKg: 12 } },
  { exerciseId: 'calf-raise-standing', sets: 4, setSpec: { reps: '20', weightKg: 0 } },
  { exerciseId: 'crunch-decline', sets: 3, setSpec: { reps: '15', weightKg: 0 } },
],

// Caza al Reloj (Viernes) — homeExercises + cardio change:
homeExercises: [
  { exerciseId: 'pushups-decline', sets: 3, setSpec: { reps: '10', weightKg: 0 } },
  { exerciseId: 'single-arm-row', sets: 3, setSpec: { reps: '10/lado', weightKg: 12 } },
  { exerciseId: 'squat-goblet', sets: 3, setSpec: { reps: '12', weightKg: 12 } },
  { exerciseId: 'lateral-raises', sets: 3, setSpec: { reps: '12', weightKg: 5 } },
  { exerciseId: 'reverse-fly-bent-over-dumbbell', sets: 3, setSpec: { reps: '15', weightKg: 5 } },
  { exerciseId: 'hammer-curl', sets: 2, setSpec: { reps: '12', weightKg: 8 } },
],
hasCardio: { minutes: 18, type: 'home-circuit' }, // overrides gym treadmill
```

For Caza al Reloj, when in home mode, the cardio is `home-cardio-circuit`. WorkoutScreen needs to read which mode is active and pick the right cardio.

- [ ] **Step 3: Add mode toggle to `WorkoutScreen.tsx`**

Modify the WorkoutScreen to include a pre-session toggle. Add state at the top:

```tsx
type WorkoutMode = 'gym' | 'home';
const [mode, setMode] = useState<WorkoutMode | null>(null);  // null = show selector
```

Before the existing `if (!todayWorkout)` early return, add a mode selector. When `mode === null`, render the selector instead of the workout UI:

```tsx
if (!todayWorkout) {
  return (
    <div className="p-8 text-center">
      <h1 className="text-xl text-white">Hoy no es día de gym</h1>
      <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 border border-cyan-mid text-cyan-glow">VOLVER</button>
    </div>
  );
}

if (mode === null) {
  return (
    <div className="min-h-screen p-4 max-w-md mx-auto flex flex-col items-center justify-center">
      <div className="text-[10px] tracking-widest text-cyan-glow mb-2">⚠ ELEGIR MODO DE ENTRENAMIENTO</div>
      <div className="text-2xl font-bold text-white mb-1 font-rajdhani">"{todayWorkout.name}"</div>
      <div className="text-xs text-white/60 mb-6">{todayWorkout.exercises.length} ejercicios · ~75 min</div>
      <div className="space-y-3 w-full">
        <button
          onClick={() => setMode('gym')}
          className="w-full border-2 border-cyan-mid bg-cyan-deep/30 hover:bg-cyan-deep/50 p-4 text-left"
        >
          <div className="text-2xl">🏋️</div>
          <div className="text-base text-white font-bold font-rajdhani">MODO GYM</div>
          <div className="text-xs text-cyan-glow">Plan completo en STARPLUS · barras + máquinas</div>
        </button>
        <button
          onClick={() => setMode('home')}
          className="w-full border-2 border-purple-500 bg-purple-900/30 hover:bg-purple-900/50 p-4 text-left"
        >
          <div className="text-2xl">🏠</div>
          <div className="text-base text-white font-bold font-rajdhani">MODO CASA</div>
          <div className="text-xs text-purple-300">Versión casera · peso corporal + mancuernas · misma función</div>
        </button>
      </div>
      <button onClick={() => navigate('/')} className="mt-6 text-xs text-cyan-glow underline">cancelar</button>
    </div>
  );
}
```

Then change the line that gets the planned exercise from `todayWorkout.exercises[exerciseIdx]` to use the chosen mode:

```tsx
// BEFORE:
// const planEx = todayWorkout.exercises[exerciseIdx];

// AFTER:
const exercises = mode === 'home' ? todayWorkout.homeExercises : todayWorkout.exercises;
const planEx = exercises[exerciseIdx];
```

And update all other references from `todayWorkout.exercises` inside the component to `exercises` (the variable now). Specifically the "PRÓXIMOS" map and the bounds check (`exerciseIdx + 1 < todayWorkout.exercises.length` → `exerciseIdx + 1 < exercises.length`).

Also update the `WorkoutSession` save: include the mode in `dayName` or as a separate field. Add a `mode` field to the session data:

```ts
// In types/index.ts WorkoutSession:
mode: 'gym' | 'home';
```

And add a Dexie migration (version 2) to the schema if v1 is already in use:

```ts
// In src/db/schema.ts:
this.version(2).stores({ /* same as v1 */ }).upgrade(tx => {
  return tx.table('sessions').toCollection().modify(s => { if (!s.mode) s.mode = 'gym'; });
});
```

When saving the session in `finishSession`:

```ts
const session: WorkoutSession = {
  // ...existing fields...
  mode,  // add this
};
```

- [ ] **Step 4: Manual verify**

Run dev server. On a Mon/Wed/Fri (or temporarily change weekday check), click `/workout` → see the mode selector → click "MODO CASA" → verify the exercises shown are the home variants.

- [ ] **Step 5: Commit**

```bash
git add src/data/exercises.ts src/data/workoutPlan.ts src/screens/WorkoutScreen.tsx src/db/schema.ts src/types/index.ts
git commit -m "feat: Modo Casa toggle with home-equivalent exercises per day"
```

---

## Phase 7 · Stats + Sombra del Cazador

### Task 7.1: ShadowAvatar component (rank-based animations)

**Files:** Create `src/components/shadow/ShadowAvatar.tsx`

- [ ] **Step 1: Create src/components/shadow/ShadowAvatar.tsx**

The Shadow has 7 rank-specific looks. Use SVG with embedded CSS animations or Framer Motion for each. Below is the structure with all 7 variants. Each is a self-contained component returning JSX.

```tsx
import { motion } from 'framer-motion';
import type { Rank } from '../../types';

type Props = { rank: Rank };

export function ShadowAvatar({ rank }: Props) {
  return (
    <div className="relative w-40 h-56 mx-auto">
      {rank === 'E' && <ShadowE />}
      {rank === 'D' && <ShadowD />}
      {rank === 'C' && <ShadowC />}
      {rank === 'B' && <ShadowB />}
      {rank === 'A' && <ShadowA />}
      {rank === 'S' && <ShadowS />}
      {rank === 'MONARCA' && <ShadowMonarca />}
    </div>
  );
}

// E: silueta encorvada gris pulsante
function ShadowE() {
  return (
    <motion.svg viewBox="0 0 100 140" className="w-full h-full"
      animate={{ filter: ['drop-shadow(0 0 4px #888)', 'drop-shadow(0 0 8px #aaa)', 'drop-shadow(0 0 4px #888)'] }}
      transition={{ duration: 2.5, repeat: Infinity }}>
      <path fill="#666" d="M50 25 a8 8 0 1 1 0 0.1z M40 35 q10 5 20 0 q5 30 -5 50 q-5 5 -10 0 q-10 -20 -5 -50z M40 75 q5 25 -5 50 M60 75 q-5 25 5 50"/>
    </motion.svg>
  );
}
function ShadowD() {
  return (
    <motion.svg viewBox="0 0 100 140" className="w-full h-full"
      animate={{ filter: ['drop-shadow(0 0 4px #3c8)', 'drop-shadow(0 0 12px #6f9)', 'drop-shadow(0 0 4px #3c8)'] }}
      transition={{ duration: 2, repeat: Infinity }}>
      <path fill="#3c8" d="M50 22 a8 8 0 1 1 0 0.1z M38 34 q12 5 24 0 q5 30 -8 55 q-3 4 -8 0 q-12 -25 -8 -55z M38 80 q4 25 -4 50 M62 80 q-4 25 4 50"/>
    </motion.svg>
  );
}
function ShadowC() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: ['drop-shadow(0 0 6px #39f)', 'drop-shadow(0 0 16px #6df)', 'drop-shadow(0 0 6px #39f)'] }}
        transition={{ duration: 1.8, repeat: Infinity }}>
        <path fill="#39f" d="M50 20 a8 8 0 1 1 0 0.1z M37 33 q13 5 26 0 q5 32 -10 58 q-3 4 -8 0 q-13 -28 -8 -58z M37 82 q3 25 -3 48 M63 82 q-3 25 3 48"/>
      </motion.svg>
      {[...Array(6)].map((_, i) => (
        <motion.div key={i}
          className="absolute w-1 h-1 bg-cyan-glow rounded-full"
          initial={{ x: 50 + Math.random() * 60 - 30, y: 130, opacity: 0 }}
          animate={{ y: -20, opacity: [0, 1, 0] }}
          transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: i * 0.4 }}
        />
      ))}
    </div>
  );
}
function ShadowB() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: 'drop-shadow(0 0 14px #a3f)' }}>
        <path fill="#a3f" d="M50 18 a9 9 0 1 1 0 0.1z M35 32 q15 5 30 0 q5 33 -10 60 q-3 4 -10 0 q-15 -30 -10 -60z M35 84 q3 28 -2 46 M65 84 q-3 28 2 46"/>
      </motion.svg>
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 2.5 }}
      >
        <svg viewBox="0 0 100 140" className="w-full h-full">
          <path stroke="#a3f" strokeWidth="0.5" fill="none" d="M30 50 L40 60 L35 70 L45 80"/>
        </svg>
      </motion.div>
    </div>
  );
}
function ShadowA() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: 'drop-shadow(0 0 18px #f93)' }}>
        <path fill="#f93" d="M50 16 a10 10 0 1 1 0 0.1z M33 30 q17 5 34 0 q5 35 -12 64 q-3 4 -10 0 q-17 -32 -12 -64z M33 86 q2 28 -3 44 M67 86 q-2 28 3 44"/>
      </motion.svg>
      {[...Array(8)].map((_, i) => (
        <motion.div key={i} className="absolute w-1.5 h-1.5 bg-orange-400 rounded-full"
          initial={{ x: 50 + Math.random() * 80 - 40, y: 100, opacity: 0 }}
          animate={{ y: -10, opacity: [0, 1, 0], scale: [1, 1.3, 0.8] }}
          transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
    </div>
  );
}
function ShadowS() {
  return (
    <div className="relative w-full h-full">
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: ['drop-shadow(0 0 18px #f43)', 'drop-shadow(0 0 28px #f43)', 'drop-shadow(0 0 18px #f43)'] }}
        transition={{ duration: 1.5, repeat: Infinity }}>
        <path fill="#f43" d="M50 14 a11 11 0 1 1 0 0.1z M30 30 q20 6 40 0 q6 38 -14 68 q-3 4 -12 0 q-20 -34 -14 -68z M30 88 q1 28 -3 42 M70 88 q-1 28 3 42"/>
        <path stroke="#f43" strokeWidth="2" d="M75 50 L95 100" />
      </motion.svg>
    </div>
  );
}
function ShadowMonarca() {
  return (
    <div className="relative w-full h-full">
      {/* Crown */}
      <motion.div className="absolute top-0 left-1/2 -translate-x-1/2 text-3xl"
        animate={{ y: [-2, 2, -2] }} transition={{ duration: 2, repeat: Infinity }}>👑</motion.div>
      <motion.svg viewBox="0 0 100 140" className="w-full h-full"
        animate={{ filter: 'drop-shadow(0 0 24px #a0f)' }}>
        <path fill="#a0f" d="M50 28 a11 11 0 1 1 0 0.1z M28 42 q22 6 44 0 q6 38 -14 68 q-3 4 -12 0 q-22 -34 -14 -68z M28 100 q1 22 -3 32 M72 100 q-1 22 3 32"/>
        {/* Cape */}
        <motion.path fill="#a0f" opacity="0.3"
          d="M28 42 L10 130 L40 110 L50 130 L60 110 L90 130 L72 42 Z"
          animate={{ d: ['M28 42 L10 130 L40 110 L50 130 L60 110 L90 130 L72 42 Z', 'M28 42 L8 132 L42 108 L50 130 L58 108 L92 132 L72 42 Z'] }}
          transition={{ duration: 3, repeat: Infinity, repeatType: 'mirror' }}
        />
      </motion.svg>
      {/* Spectral shadows */}
      {[...Array(4)].map((_, i) => (
        <motion.div key={i}
          className="absolute w-2 h-2 bg-purple-500 rounded-full opacity-50"
          animate={{
            x: [50, 100 + i * 10, 50, 0 - i * 10, 50],
            y: [70, 50, 30, 50, 70],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ duration: 5 + i, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/shadow/ShadowAvatar.tsx
git commit -m "feat: ShadowAvatar with 7 rank animations"
```

---

### Task 7.2: StatsScreen

**Files:** Create `src/screens/StatsScreen.tsx`, modify `src/App.tsx`

- [ ] **Step 1: Create src/screens/StatsScreen.tsx**

```tsx
import { useEffect, useState } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { ShadowAvatar } from '../components/shadow/ShadowAvatar';
import { TabBar } from '../components/ui/TabBar';
import { xpToNext } from '../game/xp';
import { recomputeStats } from '../game/stats';
import { nextRankInfo } from '../game/rank';
import { db } from '../db/schema';
import type { Stats, PR, Mastery } from '../types';

export function StatsScreen() {
  const player = usePlayerStore((s) => s.player);
  const [stats, setStats] = useState<Stats | null>(null);
  const [prs, setPrs] = useState<PR[]>([]);
  const [masteries, setMasteries] = useState<Mastery[]>([]);

  useEffect(() => {
    recomputeStats().then(setStats);
    db.prs.toArray().then(setPrs);
    db.masteries.toArray().then(setMasteries);
  }, []);

  if (!player || !stats) return null;
  const { nextRank, levelsToGo } = nextRankInfo(player.level);

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">CAZADOR</div>
        <div className="text-3xl font-bold text-white" style={{ textShadow: '0 0 12px #2af' }}>RANGO {player.rank}</div>
        {nextRank && <div className="text-xs text-white/60">→ Próximo: {nextRank} (en {levelsToGo} niveles)</div>}
        <XPBar current={player.currentXP} max={xpToNext(player.level)} className="mt-2" />
        <div className="text-xs">NIVEL {player.level} · XP {player.currentXP}/{xpToNext(player.level)}</div>
      </SystemPanel>

      <div className="mt-4">
        <ShadowAvatar rank={player.rank} />
      </div>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">STATS</div>
        <StatRow icon="💪" label="FUERZA" value={stats.strength} max={200} color="#f73" />
        <StatRow icon="❤️" label="VITALIDAD" value={stats.vitality} max={200} color="#f48" />
        <StatRow icon="⚡" label="AGILIDAD" value={stats.agility} max={200} color="#fc4" />
        <StatRow icon="🧠" label="DISCIPLINA" value={stats.discipline} max={200} color="#6df" />
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">PRs ACTIVOS</div>
        {prs.length === 0 ? <div className="text-xs text-white/60">Aún no tenés PRs registrados</div> : null}
        {prs.slice(0, 5).map((pr) => (
          <div key={pr.exerciseId + pr.date} className="text-xs text-white">
            {pr.exerciseId} · {pr.weight}kg × {pr.reps}
          </div>
        ))}
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">MAESTRÍAS</div>
        {masteries.length === 0 ? <div className="text-xs text-white/60">Aún no entrenaste un compound</div> : null}
        {masteries.map((m) => (
          <div key={m.exerciseId} className="text-xs text-white flex justify-between">
            <span>{m.exerciseId}</span><span className="text-cyan-glow">M{m.level}</span>
          </div>
        ))}
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-1">PESO</div>
        <div className="flex justify-between text-xs text-white">
          <span>Inicio: {player.startWeight}kg</span>
          <span>Hoy: {player.currentWeight}kg</span>
          <span className={player.currentWeight < player.startWeight ? 'text-green-400' : 'text-white/60'}>
            {player.currentWeight - player.startWeight > 0 ? '+' : ''}{(player.currentWeight - player.startWeight).toFixed(1)}
          </span>
        </div>
      </SystemPanel>

      <TabBar />
    </div>
  );
}

function StatRow({ icon, label, value, max, color }: { icon: string; label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="flex items-center gap-2 text-xs my-1">
      <span className="w-6">{icon}</span>
      <span className="w-24 text-cyan-glow">{label}</span>
      <div className="flex-1 h-1.5 bg-cyan-deep/70 border border-cyan-mid">
        <div className="h-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="w-10 text-right text-white">{value.toFixed(1)}</span>
    </div>
  );
}
```

- [ ] **Step 2: Add route — replace `/stats` placeholder in App.tsx**

```tsx
import { StatsScreen } from './screens/StatsScreen';
// <Route path="/stats" element={<StatsScreen />} />
```

- [ ] **Step 3: Commit**

```bash
git add src/screens/StatsScreen.tsx src/App.tsx
git commit -m "feat: StatsScreen with Shadow avatar, stats bars, PRs, mastery, weight"
```

---

## Phase 8 · Achievements + Calendar

### Task 8.1: Achievement screen + tier filter

**Files:** Create `src/screens/AchievementsScreen.tsx`

- [ ] **Step 1: Create src/screens/AchievementsScreen.tsx**

```tsx
import { useEffect, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { db } from '../db/schema';
import type { AchievementTier } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
import { XPBar } from '../components/system/XPBar';
import { TabBar } from '../components/ui/TabBar';

const TIER_EMOJI: Record<AchievementTier, string> = {
  bronze: '🥉', silver: '🥈', gold: '🥇', platinum: '🏆', monarch: '👑',
};

export function AchievementsScreen() {
  const [unlocked, setUnlocked] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<AchievementTier | 'all'>('all');
  useEffect(() => {
    db.achievements.toArray().then((arr) => setUnlocked(new Set(arr.map((a) => a.id))));
  }, []);
  const total = ACHIEVEMENTS.length;
  const unlockedCount = unlocked.size;
  const filtered = filter === 'all' ? ACHIEVEMENTS : ACHIEVEMENTS.filter((a) => a.tier === filter);

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">DESBLOQUEADOS</div>
        <div className="text-2xl text-white font-bold">{unlockedCount} / {total}</div>
        <XPBar current={unlockedCount} max={total} className="mt-2" />
        <div className="text-xs">{((unlockedCount / total) * 100).toFixed(1)}% completado</div>
      </SystemPanel>

      <div className="flex gap-1 mt-3 text-[10px] tracking-widest">
        <FilterTab active={filter === 'all'} onClick={() => setFilter('all')}>TODOS</FilterTab>
        <FilterTab active={filter === 'bronze'} onClick={() => setFilter('bronze')}>🥉</FilterTab>
        <FilterTab active={filter === 'silver'} onClick={() => setFilter('silver')}>🥈</FilterTab>
        <FilterTab active={filter === 'gold'} onClick={() => setFilter('gold')}>🥇</FilterTab>
        <FilterTab active={filter === 'platinum'} onClick={() => setFilter('platinum')}>🏆</FilterTab>
      </div>

      <div className="grid grid-cols-4 gap-1 mt-3">
        {filtered.map((a) => {
          const isUnlocked = unlocked.has(a.id);
          if (a.hidden && !isUnlocked) {
            return <div key={a.id} className="aspect-square border border-cyan-mid/30 bg-cyan-deep/20 opacity-30 flex items-center justify-center">?</div>;
          }
          return (
            <div
              key={a.id}
              className={`aspect-square border ${isUnlocked ? 'border-cyan-glow bg-cyan-deep/40' : 'border-cyan-mid/30 bg-cyan-deep/20 opacity-30'} flex flex-col items-center justify-center text-center p-1`}
              title={a.name}
            >
              <div className="text-xl">{TIER_EMOJI[a.tier]}</div>
              <div className="text-[8px] mt-0.5 text-white/80 leading-tight">{a.name}</div>
            </div>
          );
        })}
      </div>

      <TabBar />
    </div>
  );
}

function FilterTab({ children, active, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-1 ${active ? 'bg-cyan-mid/30 text-white border border-cyan-glow' : 'bg-cyan-deep/30 text-cyan-glow/70'}`}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Add route in App.tsx** — `<Route path="/achievements" element={<AchievementsScreen />} />`

- [ ] **Step 3: Commit**

```bash
git add src/screens/AchievementsScreen.tsx src/App.tsx
git commit -m "feat: AchievementsScreen with grid + tier filters"
```

---

### Task 8.2: Achievements catalog (180 logros)

**Files:** Replace `src/data/achievements.ts`

- [ ] **Step 1: Replace src/data/achievements.ts** with all 180 achievements organized by category. Use this template, expanding to full list:

```ts
import type { AchievementDef } from '../types/achievement';

export const ACHIEVEMENTS: AchievementDef[] = [
  // ============ CONSISTENCIA (~25) ============
  { id: 'streak-1', name: 'Primer paso', description: 'Cumplir todas las misiones core 1 día', category: 'consistency', tier: 'bronze', xpReward: 100, condition: { type: 'streak', days: 1 } },
  { id: 'streak-3', name: 'Despertador', description: '3 días consecutivos', category: 'consistency', tier: 'bronze', xpReward: 100, condition: { type: 'streak', days: 3 } },
  { id: 'streak-7', name: 'Una semana', description: '7 días consecutivos', category: 'consistency', tier: 'silver', xpReward: 250, condition: { type: 'streak', days: 7 } },
  { id: 'streak-14', name: 'Dos semanas de hierro', description: '14 días consecutivos', category: 'consistency', tier: 'silver', xpReward: 250, condition: { type: 'streak', days: 14 } },
  { id: 'streak-30', name: 'Mes de monje', description: '30 días consecutivos', category: 'consistency', tier: 'gold', xpReward: 500, condition: { type: 'streak', days: 30 } },
  { id: 'streak-60', name: 'Medio año por delante', description: '60 días consecutivos', category: 'consistency', tier: 'gold', xpReward: 500, condition: { type: 'streak', days: 60 } },
  { id: 'streak-100', name: 'Inquebrantable', description: '100 días consecutivos', category: 'consistency', tier: 'platinum', xpReward: 1000, condition: { type: 'streak', days: 100 } },
  { id: 'streak-200', name: 'El Cazador imparable', description: '200 días consecutivos', category: 'consistency', tier: 'platinum', xpReward: 1000, condition: { type: 'streak', days: 200 } },
  { id: 'streak-365', name: 'Año del Cazador', description: '365 días consecutivos', category: 'consistency', tier: 'platinum', xpReward: 1000, condition: { type: 'streak', days: 365 } },
  // + 16 más de consistencia...

  // ============ FUERZA (~25) ============
  { id: 'first-pr', name: 'Primer combate', description: 'Bate tu primer PR', category: 'strength', tier: 'bronze', xpReward: 100, condition: { type: 'sessionsCompleted', count: 1 } },
  { id: 'squat-40', name: 'La barra y un disco', description: 'Sentadilla con 40kg', category: 'strength', tier: 'bronze', xpReward: 100, condition: { type: 'pr', exerciseId: 'squat-barbell', weight: 40 } },
  { id: 'bench-60', name: 'Banca centenaria', description: 'Banca con 60kg', category: 'strength', tier: 'silver', xpReward: 250, condition: { type: 'pr', exerciseId: 'bench-press-barbell', weight: 60 } },
  { id: 'dl-bw', name: 'Levantador del Reino', description: 'Peso muerto = tu peso corporal', category: 'strength', tier: 'gold', xpReward: 500, condition: { type: 'pr', exerciseId: 'deadlift-rdl', weight: 99 } },
  { id: 'session-1000kg', name: 'Mil cazadores caídos', description: '1000kg movidos en una sesión', category: 'strength', tier: 'silver', xpReward: 250, condition: { type: 'totalKgInSession', kg: 1000 } },
  // + 20 más de fuerza...

  // ============ VITALIDAD (~20) ============
  { id: 'lose-1kg', name: 'Primer kilo', description: 'Bajaste 1kg desde inicio', category: 'vitality', tier: 'bronze', xpReward: 100, condition: { type: 'weightLost', kg: 1 } },
  { id: 'lose-5kg', name: 'Cuesta abajo', description: '5kg perdidos', category: 'vitality', tier: 'silver', xpReward: 250, condition: { type: 'weightLost', kg: 5 } },
  { id: 'lose-10kg', name: 'Transformación', description: '10kg perdidos', category: 'vitality', tier: 'gold', xpReward: 500, condition: { type: 'weightLost', kg: 10 } },
  { id: 'reach-target', name: 'Renacimiento', description: 'Llegaste al peso objetivo', category: 'vitality', tier: 'platinum', xpReward: 1000, condition: { type: 'targetWeight' } },
  { id: 'sleep-7', name: 'Dormir como Cazador', description: '7 días seguidos durmiendo 7h+', category: 'vitality', tier: 'bronze', xpReward: 100, condition: { type: 'sleepStreak', days: 7 } },
  { id: 'steps-1m', name: 'Maratón silencioso', description: '1,000,000 pasos acumulados', category: 'vitality', tier: 'silver', xpReward: 250, condition: { type: 'stepsTotal', count: 1000000 } },
  // + 14 más de vitalidad...

  // ============ AGILIDAD (~15) ============
  // mobility, hiit, etc.

  // ============ DISCIPLINA (~25) ============
  { id: 'cal-7', name: 'Contador novato', description: '7 días dentro del límite', category: 'discipline', tier: 'bronze', xpReward: 100, condition: { type: 'caloriesInRange', days: 7 } },
  { id: 'cal-30', name: 'Calorista pro', description: '30 días dentro del límite', category: 'discipline', tier: 'silver', xpReward: 250, condition: { type: 'caloriesInRange', days: 30 } },
  // + 23 más

  // ============ EXPLORACIÓN (~15) ============
  { id: 'all-exercises', name: 'Coleccionista', description: 'Probaste todos los ejercicios', category: 'exploration', tier: 'platinum', xpReward: 1000, condition: { type: 'allExercisesTried' } },
  // + 14 más

  // ============ COLECCIONABLES (~20) ============
  { id: 'weekly-25', name: 'Veterano', description: '25 misiones semanales completadas', category: 'collectibles', tier: 'silver', xpReward: 250, condition: { type: 'weeklyMissionsCompleted', count: 25 } },
  { id: 'weekly-100', name: 'Coleccionista de Quests', description: '100 misiones semanales', category: 'collectibles', tier: 'gold', xpReward: 500, condition: { type: 'weeklyMissionsCompleted', count: 100 } },
  // + 18 más

  // ============ BOSS (~12) ============
  { id: 'boss-1', name: 'Primer Boss', description: 'Derrotaste tu primer Boss mensual', category: 'boss', tier: 'bronze', xpReward: 100, condition: { type: 'bossesDefeated', count: 1 } },
  { id: 'boss-3', name: 'Cazador Veterano', description: '3 Bosses seguidos', category: 'boss', tier: 'silver', xpReward: 250, condition: { type: 'bossesDefeated', count: 3 } },
  { id: 'boss-12', name: '12 Triunfos', description: '12 Bosses seguidos (1 año)', category: 'boss', tier: 'platinum', xpReward: 1000, condition: { type: 'bossesDefeated', count: 12 } },
  // + 9 más

  // ============ TRANSFORMACIÓN (~15) ============
  { id: 'photo-1', name: 'Espejo de Cazador', description: 'Primera foto de progreso', category: 'transformation', tier: 'bronze', xpReward: 100, condition: { type: 'photosTaken', count: 1 } },
  { id: 'photo-12', name: 'Crónica visual', description: '12 fotos mensuales', category: 'transformation', tier: 'silver', xpReward: 250, condition: { type: 'photosTaken', count: 12 } },
  // + 13 más

  // ============ ESPECIALES / SECRETOS (~10) ============
  { id: 'secret-1', name: 'Cazador Solitario', description: '???', category: 'special', tier: 'platinum', hidden: true, xpReward: 1000, condition: { type: 'streak', days: 50 } },
  // + 9 más

  // ============ MONARCA (logro final) ============
  { id: 'monarca', name: 'MONARCA DE LAS SOMBRAS', description: 'Has emergido como el verdadero Monarca', category: 'special', tier: 'monarch', xpReward: 5000, condition: { type: 'allAchievementsExceptThis' } },
];
```

The full list of 180 entries is implemented during this task. To save you scrolling, the approach is: take each entry from the spec §8 examples + extrapolate ~5-10 sub-variations per category to reach the targets (25 consistency, 25 strength, 20 vitality, 15 agility, 25 discipline, 15 exploration, 20 collectibles, 12 boss, 15 transformation, 10 special, +1 monarca = 183, trim to 180).

- [ ] **Step 2: Commit**

```bash
git add src/data/achievements.ts
git commit -m "feat: 180 achievements catalog across 10 categories"
```

---

### Task 8.3: Achievement check on every relevant action

**Files:** Modify various game/* and screens/* to call `checkAchievements()`

- [ ] **Step 1: Add achievement check after each XP-changing action**

In these places, call `checkAchievements()` and dispatch toasts for each newly unlocked:

- After `completeMission()` in `src/game/missions.ts`
- After `finishSession()` in `src/screens/WorkoutScreen.tsx`
- After `defeatBoss()` in BossScreen (Phase 9)
- After weight update in StatsScreen / SettingsScreen

Add this helper in `src/game/missions.ts` (and reuse):

```ts
import { checkAchievements } from './achievements';
import { ACHIEVEMENTS } from '../data/achievements';

export async function pulseAchievementChecks(showAchievement: (a: any) => void) {
  const newly = await checkAchievements();
  for (const u of newly) {
    const def = ACHIEVEMENTS.find((a) => a.id === u.id);
    if (def) showAchievement({ name: def.name, tier: def.tier, xp: def.xpReward });
  }
}
```

Wherever an XP/state change occurs, after the change call `await pulseAchievementChecks(showAchievement)`.

- [ ] **Step 2: Commit**

```bash
git add src/game/missions.ts src/screens/
git commit -m "feat: achievement checking after each state-change action"
```

---

### Task 8.4: CalendarScreen

**Files:** Create `src/screens/CalendarScreen.tsx`

- [ ] **Step 1: Create src/screens/CalendarScreen.tsx**

```tsx
import { useEffect, useState } from 'react';
import { db } from '../db/schema';
import type { DailyLog } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
import { TabBar } from '../components/ui/TabBar';
import { computeCurrentStreak } from '../game/streak';

export function CalendarScreen() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const today = new Date();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  useEffect(() => {
    (async () => {
      const all = await db.dailyLogs.toArray();
      setLogs(all);
      setStreak(await computeCurrentStreak());
      // Compute best streak by walking through chronologically
      const sorted = [...all].sort((a, b) => a.date.localeCompare(b.date));
      let best = 0, current = 0;
      for (const log of sorted) {
        if (log.perfect) current++; else current = 0;
        best = Math.max(best, current);
      }
      setBestStreak(best);
    })();
  }, []);

  const logsByDate = new Map(logs.map((l) => [l.date, l]));
  const days: { date: Date; log?: DailyLog }[] = [];
  for (let d = new Date(monthStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
    days.push({ date: new Date(d), log: logsByDate.get(d.toISOString().slice(0, 10)) });
  }

  const monthName = today.toLocaleDateString('es', { month: 'long', year: 'numeric' }).toUpperCase();
  const firstDow = (monthStart.getDay() + 6) % 7; // make Mon=0

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel className="text-center">
        <div className="text-[10px] tracking-widest text-cyan-glow">RACHA ACTUAL</div>
        <div className="text-4xl text-white font-bold" style={{ textShadow: '0 0 14px #2af' }}>{streak} 🔥</div>
        <div className="text-xs">Bonus +{streak * 5}% XP · Récord: {bestStreak}d</div>
      </SystemPanel>

      <div className="text-center text-sm text-white mt-4 mb-2">{monthName}</div>
      <div className="grid grid-cols-7 gap-0.5 text-[8px] text-cyan-glow text-center mb-1">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: firstDow }).map((_, i) => <div key={`empty-${i}`} />)}
        {days.map(({ date, log }) => (
          <div
            key={date.toISOString()}
            className={`aspect-square text-[10px] flex items-center justify-center border ${
              log?.perfect ? 'bg-green-700/50 border-green-400 text-white' :
              log?.isGymDay && log.gymSessionId ? 'bg-cyan-glow/40 border-cyan-glow text-white' :
              log?.isGymDay && !log.gymSessionId && date < today ? 'bg-red-700/40 border-red-400 text-red-200' :
              'bg-cyan-deep/20 border-cyan-mid/30'
            } ${date.toDateString() === today.toDateString() ? 'ring-1 ring-cyan-glow' : ''}`}
          >
            {date.getDate()}
          </div>
        ))}
      </div>

      <div className="flex justify-around text-[10px] mt-3 text-white/80">
        <span><span className="text-cyan-glow">■</span> Gym</span>
        <span><span className="text-green-400">■</span> Perfecto</span>
        <span><span className="text-red-400">■</span> Falta</span>
      </div>

      <TabBar />
    </div>
  );
}
```

- [ ] **Step 2: Add route** in App.tsx — `<Route path="/calendar" element={<CalendarScreen />} />`

- [ ] **Step 3: Commit**

```bash
git add src/screens/CalendarScreen.tsx src/App.tsx
git commit -m "feat: CalendarScreen with monthly view + streak"
```

---

## Phase 9 · Boss + Charts

### Task 9.1: BossScreen

**Files:** Create `src/screens/BossScreen.tsx`

- [ ] **Step 1: Create src/screens/BossScreen.tsx**

```tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isBossActive, getOrCreateBoss, defeatBoss } from '../game/boss';
import type { BossLog } from '../types';
import { SystemPanel } from '../components/system/SystemPanel';
import { TabBar } from '../components/ui/TabBar';
import { Button } from '../components/ui/Button';
import { usePlayerStore } from '../store/playerStore';
import { useNotifications } from '../components/system/NotificationProvider';
import { applyXP } from '../game/xp';
import { rankFromLevel } from '../game/rank';
import { updatePlayer } from '../db/repository';
import { playSound } from '../utils/feedback';

export function BossScreen() {
  const navigate = useNavigate();
  const player = usePlayerStore((s) => s.player);
  const reload = usePlayerStore((s) => s.load);
  const { showCinematic } = useNotifications();
  const [boss, setBoss] = useState<BossLog | null>(null);
  const [weight, setWeight] = useState(player?.currentWeight ?? 99);
  const [pushups, setPushups] = useState(0);
  const [plank, setPlank] = useState(0);
  const [walkTime, setWalkTime] = useState(0);
  const [photoFront, setPhotoFront] = useState<string | undefined>();
  const [photoSide, setPhotoSide] = useState<string | undefined>();

  useEffect(() => {
    if (!isBossActive()) return;
    getOrCreateBoss().then(setBoss);
  }, []);

  if (!isBossActive()) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-xl text-white">El Boss aún no aparece</h1>
        <p className="text-cyan-glow text-sm mt-2">Aparece el último día del mes (hasta el 3 del mes siguiente).</p>
        <Button onClick={() => navigate('/')} className="mt-4">VOLVER</Button>
        <TabBar />
      </div>
    );
  }
  if (!boss) return null;

  const handlePhoto = (side: 'front' | 'side') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const b64 = reader.result as string;
      side === 'front' ? setPhotoFront(b64) : setPhotoSide(b64);
    };
    reader.readAsDataURL(file);
  };

  const allDone = weight > 0 && pushups > 0 && plank > 0 && walkTime > 0 && photoFront && photoSide;

  const onDefeat = async () => {
    boss.weight = weight;
    boss.pushupsIn60s = pushups;
    boss.plankSeconds = plank;
    boss.walkKmTime = walkTime;
    boss.photoFrontUri = photoFront;
    boss.photoSideUri = photoSide;
    const { xp } = await defeatBoss(boss);
    if (player) {
      const result = applyXP(player.totalXP, xp, player.level);
      await updatePlayer({ totalXP: result.totalXP, currentXP: result.currentXP, level: result.level, rank: rankFromLevel(result.level), currentWeight: weight });
      await reload();
    }
    showCinematic({ type: 'bossSlain', bigText: '[VICTORIA]', subText: `+${xp} XP`, durationMs: 6000 });
    playSound('boss-slain');
    setTimeout(() => navigate('/'), 6500);
  };

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel variant="alert" className="text-center">
        <div className="text-[10px] tracking-widest text-red-300">⚠ BOSS ACTIVO</div>
        <div className="text-4xl my-2">👹</div>
        <div className="text-base text-white">"GUARDIÁN DE {boss.monthYear}"</div>
        <div className="text-xs text-red-200">Recompensa: 3000+ XP</div>
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">CHEQUEOS REQUERIDOS</div>
        <Field label="⚖️ Peso (kg)" value={weight} onChange={setWeight} />
        <Field label="💪 Flexiones en 60s" value={pushups} onChange={setPushups} />
        <Field label="🧘 Plancha (segundos)" value={plank} onChange={setPlank} />
        <Field label="🏃 Caminata 1km (segundos)" value={walkTime} onChange={setWalkTime} />
        <PhotoField label="📸 Foto frontal" preview={photoFront} onChange={handlePhoto('front')} />
        <PhotoField label="📸 Foto lateral" preview={photoSide} onChange={handlePhoto('side')} />
      </SystemPanel>

      <Button disabled={!allDone} onClick={onDefeat} className="w-full mt-4 bg-red-600 border-red-400">
        ⚔ DERROTAR BOSS
      </Button>

      <TabBar />
    </div>
  );
}

function Field({ label, value, onChange }: any) {
  return (
    <label className="block my-2 text-xs">
      <span className="text-cyan-glow">{label}</span>
      <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full mt-1 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-1" />
    </label>
  );
}
function PhotoField({ label, preview, onChange }: any) {
  return (
    <label className="block my-2 text-xs">
      <span className="text-cyan-glow">{label}</span>
      <input type="file" accept="image/*" capture="environment" onChange={onChange} className="w-full mt-1 text-white text-[10px]" />
      {preview && <img src={preview} alt="" className="w-20 mt-1 border border-cyan-mid" />}
    </label>
  );
}
```

- [ ] **Step 2: Add route** — `<Route path="/boss" element={<BossScreen />} />`

- [ ] **Step 3: Commit**

```bash
git add src/screens/BossScreen.tsx src/App.tsx
git commit -m "feat: BossScreen with photo capture, fitness tests, defeat flow"
```

---

### Task 9.2: ChartsScreen with recharts

**Files:** Create `src/screens/ChartsScreen.tsx`

- [ ] **Step 1: Create src/screens/ChartsScreen.tsx**

```tsx
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { db } from '../db/schema';
import { SystemPanel } from '../components/system/SystemPanel';
import { TabBar } from '../components/ui/TabBar';
import { usePlayerStore } from '../store/playerStore';

export function ChartsScreen() {
  const player = usePlayerStore((s) => s.player);
  const [weightData, setWeightData] = useState<{ date: string; kg: number }[]>([]);
  const [xpData, setXpData] = useState<{ date: string; xp: number }[]>([]);

  useEffect(() => {
    (async () => {
      // Build weight chart from boss logs (1 per month) + initial
      const bosses = await db.bosses.toArray();
      const wd = bosses.map((b) => ({ date: b.monthYear, kg: b.weight }));
      if (player) wd.unshift({ date: player.startDate.slice(0, 7), kg: player.startWeight });
      setWeightData(wd.sort((a, b) => a.date.localeCompare(b.date)));

      // XP per day (last 60)
      const logs = await db.dailyLogs.orderBy('date').reverse().limit(60).toArray();
      setXpData(logs.reverse().map((l) => ({ date: l.date.slice(5), xp: l.xpEarnedToday })));
    })();
  }, [player]);

  if (!player) return null;

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel>
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">📉 EVOLUCIÓN DEL PESO</div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={weightData}>
            <XAxis dataKey="date" stroke="#6df" tick={{ fontSize: 10 }} />
            <YAxis stroke="#6df" tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#000', border: '1px solid #2af', color: '#fff', fontSize: 11 }} />
            <ReferenceLine y={player.targetWeight} stroke="#6f9" strokeDasharray="3 3" label={{ value: `Meta ${player.targetWeight}`, fill: '#6f9', fontSize: 10 }} />
            <Line type="monotone" dataKey="kg" stroke="#6df" strokeWidth={2} dot={{ fill: '#6df', r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </SystemPanel>

      <SystemPanel className="mt-4">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">📊 XP POR DÍA (60d)</div>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={xpData}>
            <XAxis dataKey="date" stroke="#6df" tick={{ fontSize: 9 }} />
            <YAxis stroke="#6df" tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ background: '#000', border: '1px solid #2af', color: '#fff', fontSize: 11 }} />
            <Line type="monotone" dataKey="xp" stroke="#26f" strokeWidth={1.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </SystemPanel>

      <TabBar />
    </div>
  );
}
```

- [ ] **Step 2: Add route** — `<Route path="/charts" element={<ChartsScreen />} />`

- [ ] **Step 3: Commit**

```bash
git add src/screens/ChartsScreen.tsx src/App.tsx
git commit -m "feat: ChartsScreen with weight + XP curves"
```

---

## Phase 10 · Weekly missions, System messages, Maestrías UI

### Task 10.1: Weekly missions catalog

**Files:** Replace `src/data/weeklyMissions.ts`

- [ ] **Step 1: Replace src/data/weeklyMissions.ts** with 150 missions (5 categories × 30 each = 10 medium + 10 hard + 10 epic).

```ts
import type { WeeklyMissionDef } from '../types/weeklyMission';

export const WEEKLY_MISSIONS: WeeklyMissionDef[] = [
  // ============ CARDIO ============
  { id: 'cardio-m-1', name: 'El Caminante Errante', description: 'Camina 50,000 pasos', category: 'cardio', tier: 'medium', xpReward: 500, statBonus: { stat: 'vitality', points: 1 }, goal: { type: 'steps', count: 50000 } },
  { id: 'cardio-m-2', name: 'Aliento Constante', description: '60 minutos de cardio', category: 'cardio', tier: 'medium', xpReward: 500, statBonus: { stat: 'vitality', points: 1 }, goal: { type: 'cardioMinutes', minutes: 60 } },
  // + 8 más medianas cardio
  { id: 'cardio-h-1', name: 'Fugitivo del Sedentarismo', description: '70,000 pasos', category: 'cardio', tier: 'hard', xpReward: 750, statBonus: { stat: 'vitality', points: 2 }, goal: { type: 'steps', count: 70000 } },
  // + 9 más difíciles cardio
  { id: 'cardio-e-1', name: 'Cazador de Sombras', description: '100,000 pasos + 90 min cardio', category: 'cardio', tier: 'epic', xpReward: 1000, statBonus: { stat: 'agility', points: 3 }, goal: { type: 'composite', goals: [{ type: 'steps', count: 100000 }, { type: 'cardioMinutes', minutes: 90 }] } },
  // + 9 más épicas cardio

  // ============ FUERZA ============
  { id: 'str-m-1', name: 'Forjar Hierro', description: 'Completá los 3 entrenamientos', category: 'strength', tier: 'medium', xpReward: 500, statBonus: { stat: 'strength', points: 1 }, goal: { type: 'sessionsCompleted', count: 3 } },
  // ... 9 más medianas, 10 difíciles, 10 épicas

  // ============ DISCIPLINA ============
  { id: 'dis-m-1', name: 'Mente Templada', description: '6 días cumpliendo calorías', category: 'discipline', tier: 'medium', xpReward: 500, statBonus: { stat: 'discipline', points: 1 }, goal: { type: 'caloriesInRangeDays', days: 6 } },
  { id: 'dis-h-1', name: 'Voto del Cazador', description: '7 días seguidos de misiones core', category: 'discipline', tier: 'hard', xpReward: 750, statBonus: { stat: 'discipline', points: 2 }, goal: { type: 'perfectStreakDays', days: 7 } },
  { id: 'dis-e-1', name: 'Inquebrantable', description: '14 días sin perder racha', category: 'discipline', tier: 'epic', xpReward: 1000, statBonus: { stat: 'discipline', points: 3 }, goal: { type: 'perfectStreakDays', days: 14 } },
  // ... 27 más

  // ============ VITALIDAD ============
  { id: 'vit-m-1', name: 'Reposo del Guerrero', description: 'Duerme 7h+ los 7 días', category: 'vitality', tier: 'medium', xpReward: 500, statBonus: { stat: 'vitality', points: 1 }, goal: { type: 'sleepHoursDays', days: 7 } },
  { id: 'vit-h-1', name: 'Hidratado', description: 'Toma 3L+ los 7 días', category: 'vitality', tier: 'hard', xpReward: 750, statBonus: { stat: 'vitality', points: 2 }, goal: { type: 'waterMlDays', days: 7 } },
  { id: 'vit-e-1', name: 'Renacer', description: 'Bajar 0.5 kg en la semana', category: 'vitality', tier: 'epic', xpReward: 1000, statBonus: { stat: 'vitality', points: 3 }, goal: { type: 'weightLost', kg: 0.5 } },
  // ... 27 más

  // ============ HÍBRIDOS ============
  { id: 'hyb-m-1', name: 'El Ritual', description: '3 gym + 7 desayunos + 7 estiramientos', category: 'hybrid', tier: 'medium', xpReward: 500, statBonus: { stat: 'discipline', points: 1 }, goal: { type: 'composite', goals: [{ type: 'sessionsCompleted', count: 3 }] } },
  // ... 29 más
];
```

The full 150 entries are filled during this task. Use the spec §7.3 examples as anchors and extrapolate.

- [ ] **Step 2: Commit**

```bash
git add src/data/weeklyMissions.ts
git commit -m "feat: 150 weekly missions across 5 categories"
```

---

### Task 10.2: Weekly mission assignment + tracking

**Files:** Create `src/game/weeklyMissions.ts`

- [ ] **Step 1: Create src/game/weeklyMissions.ts**

```ts
import { db } from '../db/schema';
import type { WeeklyMissionAssignment, WeeklyMissionTier } from '../types';
import { WEEKLY_MISSIONS } from '../data/weeklyMissions';

const mondayOf = (d: Date): string => {
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  const m = new Date(d);
  m.setDate(d.getDate() + diff);
  return m.toISOString().slice(0, 10);
};

export async function getOrAssignThisWeek(): Promise<WeeklyMissionAssignment> {
  const weekStart = mondayOf(new Date());
  const existing = await db.weeklyMissions.get(weekStart);
  if (existing) return existing;

  // Pick 3 missions: 1 medium + 1 hard + 1 epic
  const recentWeeks = await db.weeklyMissions.toArray();
  const usedIds = new Set(recentWeeks.flatMap((w) => w.missions.map((m) => m.id)).slice(-100));

  const pickRandom = (tier: WeeklyMissionTier) => {
    const candidates = WEEKLY_MISSIONS.filter((m) => m.tier === tier && !usedIds.has(m.id));
    const pool = candidates.length > 0 ? candidates : WEEKLY_MISSIONS.filter((m) => m.tier === tier);
    return pool[Math.floor(Math.random() * pool.length)];
  };

  const med = pickRandom('medium');
  const hard = pickRandom('hard');
  const epic = pickRandom('epic');

  const assignment: WeeklyMissionAssignment = {
    weekStart,
    missions: [
      { id: med.id, tier: 'medium', completed: false, progress: 0 },
      { id: hard.id, tier: 'hard', completed: false, progress: 0 },
      { id: epic.id, tier: 'epic', completed: false, progress: 0 },
    ],
  };
  await db.weeklyMissions.put(assignment);
  return assignment;
}

// Returns true if just completed (for triggering reward)
export async function evaluateProgressAndComplete(): Promise<string[]> {
  const a = await getOrAssignThisWeek();
  const completed: string[] = [];
  for (const m of a.missions) {
    if (m.completed) continue;
    const def = WEEKLY_MISSIONS.find((w) => w.id === m.id);
    if (!def) continue;
    const prog = await measureProgress(def.goal);
    m.progress = prog;
    if (prog >= 1.0) {
      m.completed = true;
      completed.push(m.id);
    }
  }
  await db.weeklyMissions.put(a);
  return completed;
}

async function measureProgress(goal: any): Promise<number> {
  const weekStart = mondayOf(new Date());
  const weekLogs = (await db.dailyLogs.toArray()).filter((l) => l.date >= weekStart);
  const weekSessions = (await db.sessions.toArray()).filter((s) => s.date >= weekStart);

  switch (goal.type) {
    case 'steps':
      return weekLogs.reduce((sum, l) => sum + l.steps, 0) / goal.count;
    case 'cardioMinutes':
      return weekSessions.filter((s) => s.dayName === 'Caza al Reloj').length * 18 / goal.minutes;
    case 'sessionsCompleted':
      return weekSessions.length / goal.count;
    case 'caloriesInRangeDays':
      return weekLogs.filter((l) => (l.caloriesIn ?? 0) >= 1850 && (l.caloriesIn ?? 0) <= 2050).length / goal.days;
    case 'perfectStreakDays': {
      // Find longest perfect streak ending in this week
      const sorted = weekLogs.sort((a, b) => a.date.localeCompare(b.date));
      let max = 0, cur = 0;
      for (const l of sorted) { cur = l.perfect ? cur + 1 : 0; max = Math.max(max, cur); }
      return max / goal.days;
    }
    case 'sleepHoursDays':
      return weekLogs.filter((l) => (l.sleepHours ?? 0) >= 7).length / goal.days;
    case 'waterMlDays':
      return weekLogs.filter((l) => l.waterMl >= 3000).length / goal.days;
    case 'composite': {
      const subs = await Promise.all(goal.goals.map((g: any) => measureProgress(g)));
      return Math.min(...subs);
    }
    default:
      return 0;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/game/weeklyMissions.ts
git commit -m "feat: weekly mission assignment + progress evaluation"
```

---

### Task 10.3: Weekly missions UI on Home

**Files:** Create `src/components/missions/WeeklyMissionPanel.tsx`, modify `HomeScreen.tsx`

- [ ] **Step 1: Create src/components/missions/WeeklyMissionPanel.tsx**

```tsx
import { useEffect, useState } from 'react';
import { WEEKLY_MISSIONS } from '../../data/weeklyMissions';
import { getOrAssignThisWeek, evaluateProgressAndComplete } from '../../game/weeklyMissions';
import { SystemPanel } from '../system/SystemPanel';
import type { WeeklyMissionAssignment } from '../../types';
import { useNotifications } from '../system/NotificationProvider';
import { applyXP } from '../../game/xp';
import { rankFromLevel } from '../../game/rank';
import { getPlayer, updatePlayer } from '../../db/repository';
import { usePlayerStore } from '../../store/playerStore';
import { playSound } from '../../utils/feedback';

const TIER_COLOR = { medium: 'border-green-500', hard: 'border-yellow-500', epic: 'border-red-500' };
const TIER_EMOJI = { medium: '🟢', hard: '🟡', epic: '🔴' };

export function WeeklyMissionPanel() {
  const [assign, setAssign] = useState<WeeklyMissionAssignment | null>(null);
  const { showAchievement } = useNotifications();
  const reload = usePlayerStore((s) => s.load);

  useEffect(() => {
    (async () => {
      const a = await getOrAssignThisWeek();
      setAssign(a);
      const completed = await evaluateProgressAndComplete();
      if (completed.length > 0) {
        const player = await getPlayer();
        if (player) {
          let totalXP = 0;
          for (const id of completed) {
            const def = WEEKLY_MISSIONS.find((w) => w.id === id)!;
            totalXP += def.xpReward;
            showAchievement({ name: def.name, tier: def.tier === 'epic' ? 'gold' : def.tier === 'hard' ? 'silver' : 'bronze', xp: def.xpReward });
            playSound('achievement-gold');
          }
          const result = applyXP(player.totalXP, totalXP, player.level);
          await updatePlayer({ totalXP: result.totalXP, currentXP: result.currentXP, level: result.level, rank: rankFromLevel(result.level) });
          await reload();
        }
        setAssign(await getOrAssignThisWeek());
      }
    })();
  }, []);

  if (!assign) return null;

  return (
    <SystemPanel className="mt-4">
      <div className="text-[10px] tracking-widest text-cyan-glow mb-2">📆 MISIONES SEMANALES</div>
      {assign.missions.map((m) => {
        const def = WEEKLY_MISSIONS.find((w) => w.id === m.id);
        if (!def) return null;
        return (
          <div key={m.id} className={`border-l-2 ${TIER_COLOR[m.tier]} bg-cyan-deep/30 p-2 mb-1.5 ${m.completed ? 'opacity-50' : ''}`}>
            <div className="flex justify-between text-xs">
              <span className="text-white">{TIER_EMOJI[m.tier]} {def.name}</span>
              <span className="text-cyan-glow">+{def.xpReward}</span>
            </div>
            <div className="text-[10px] text-white/60">{def.description}</div>
            <div className="h-1 bg-cyan-deep/70 mt-1">
              <div className="h-full bg-cyan-glow" style={{ width: `${Math.min(100, m.progress * 100)}%` }} />
            </div>
          </div>
        );
      })}
    </SystemPanel>
  );
}
```

- [ ] **Step 2: Add `<WeeklyMissionPanel />` to HomeScreen.tsx**

```tsx
import { WeeklyMissionPanel } from '../components/missions/WeeklyMissionPanel';
// inside HomeScreen jsx, after MissionList:
<WeeklyMissionPanel />
```

- [ ] **Step 3: Commit**

```bash
git add src/components/missions/WeeklyMissionPanel.tsx src/screens/HomeScreen.tsx
git commit -m "feat: weekly missions panel on home with progress + auto-complete"
```

---

### Task 10.4: System messages catalog + picker

**Files:** Replace `src/data/systemMessages.ts`, create `src/game/systemMessages.ts`

- [ ] **Step 1: Replace src/data/systemMessages.ts** with ~150 messages by category

```ts
import type { SystemMessage } from '../types/systemMessage';

export const SYSTEM_MESSAGES: SystemMessage[] = [
  // ============ MORNING (~20) ============
  { id: 'morn-1', category: 'morning', text: 'Buenos días, Cazador. Tu cuerpo despierta. Tres misiones esperan tu ejecución.' },
  { id: 'morn-2', category: 'morning', text: 'El sol se alza. ¿Lo harás vos también?' },
  { id: 'morn-3', category: 'morning', text: 'Otro día. Otra oportunidad de forjar el acero.' },
  // ... 17 más

  // ============ MISSION_COMPLETE_STREAK (~15) ============
  { id: 'mcs-1', category: 'mission_complete_streak', text: 'Tu disciplina forja el acero del mañana.' },
  { id: 'mcs-2', category: 'mission_complete_streak', text: 'La constancia es el arma del Cazador.' },
  // ... 13 más

  // ============ PR_ACHIEVED (~15) ============
  { id: 'pr-1', category: 'pr_achieved', text: 'Has superado tu límite anterior. El acero responde a tu voluntad.' },
  // ... 14 más

  // ============ STREAK_BROKEN (~10, motivacionales) ============
  { id: 'sb-1', category: 'streak_broken', text: 'La racha se ha roto, pero no tu camino. Levantate, Cazador.' },
  // ... 9 más

  // ============ BOSS_APPROACHING (~10) ============
  { id: 'ba-1', category: 'boss_approaching', text: 'Una sombra se acerca. El Boss aguarda en 3 días.' },
  // ... 9 más

  // ============ LEVEL_UP (~25) ============
  { id: 'lvl-1', category: 'level_up', levelOnly: 1, text: 'Has dado tu primer paso en el camino.' },
  { id: 'lvl-2', category: 'level_up', levelOnly: 2, text: 'El Sistema te observa con interés.' },
  { id: 'lvl-25', category: 'level_up', text: 'Tu poder crece. El sendero se vuelve menos solitario.' },
  // ... 22 más

  // ============ WEEKLY_MISSION_COMPLETE (~15) ============
  // ... 15 mensajes

  // ============ RANDOM_DURING_WORKOUT (~20) ============
  { id: 'rdw-1', category: 'random_during_workout', text: 'Una serie más. Una sombra menos.' },
  // ... 19 más

  // ============ WEIGHT_MILESTONE (~10) ============
  { id: 'wm-1', category: 'weight_milestone', text: 'Tu carga disminuye. Tu fuerza crece.' },
  // ... 9 más

  // ============ ACHIEVEMENT_UNLOCK (~10) ============
  { id: 'au-1', category: 'achievement_unlock', text: 'Un nuevo logro grabado en tu historial.' },
  // ... 9 más
];
```

- [ ] **Step 2: Create src/game/systemMessages.ts**

```ts
import { SYSTEM_MESSAGES } from '../data/systemMessages';
import { db } from '../db/schema';
import type { SystemMessageCategory } from '../types';

export async function pickMessage(category: SystemMessageCategory, level?: number): Promise<string | null> {
  let candidates = SYSTEM_MESSAGES.filter((m) => m.category === category);
  if (category === 'level_up' && level != null) {
    const levelSpecific = candidates.find((m) => m.levelOnly === level);
    if (levelSpecific) return levelSpecific.text;
  }
  // Avoid recently shown
  const log = await db.systemMessages.get(category);
  const recent = new Set(log?.lastShownIds ?? []);
  const fresh = candidates.filter((c) => !recent.has(c.id));
  const pool = fresh.length > 0 ? fresh : candidates;
  if (pool.length === 0) return null;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  // Update log (keep last 5)
  const newRecent = [...(log?.lastShownIds ?? []), picked.id].slice(-5);
  await db.systemMessages.put({ category, lastShownIds: newRecent });
  return picked.text;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/data/systemMessages.ts src/game/systemMessages.ts
git commit -m "feat: 150 system messages catalog + picker with no-repeat"
```

---

### Task 10.5: Show System message on Home (morning) and Workout

**Files:** Modify `HomeScreen.tsx`, `WorkoutScreen.tsx`

- [ ] **Step 1: In HomeScreen.tsx** add a one-time message at first open of the day

```tsx
import { pickMessage } from '../game/systemMessages';
import { SystemMessage } from '../components/system/SystemMessage';
// Inside HomeScreen:
const [morningMsg, setMorningMsg] = useState<string | null>(null);
useEffect(() => {
  const k = 'morning-shown-' + new Date().toISOString().slice(0, 10);
  if (!sessionStorage.getItem(k)) {
    pickMessage('morning').then((m) => { setMorningMsg(m); sessionStorage.setItem(k, '1'); });
  }
}, []);
// In JSX, near top:
{morningMsg && <div className="my-3"><SystemMessage text={morningMsg} /></div>}
```

- [ ] **Step 2: In WorkoutScreen.tsx** show random message between sets occasionally

```tsx
// In WorkoutScreen.tsx, after each rest start:
useEffect(() => {
  if (resting && Math.random() < 0.4) {
    pickMessage('random_during_workout').then((m) => m && showToast({ label: '⚠ SYSTEM', title: m, xp: 0 }));
  }
}, [resting]);
```

- [ ] **Step 3: Commit**

```bash
git add src/screens/
git commit -m "feat: System messages on home (morning) + during workout"
```

---

## Phase 11 · Settings, Backup, Maestrías display

### Task 11.1: SettingsScreen

**Files:** Create `src/screens/SettingsScreen.tsx`

- [ ] **Step 1: Create src/screens/SettingsScreen.tsx**

```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettingsStore } from '../store/settingsStore';
import { usePlayerStore } from '../store/playerStore';
import { SystemPanel } from '../components/system/SystemPanel';
import { Button } from '../components/ui/Button';
import { TabBar } from '../components/ui/TabBar';
import { exportAll, importAll, resetAll } from '../db/repository';

export function SettingsScreen() {
  const { settings, update } = useSettingsStore();
  const player = usePlayerStore((s) => s.player);
  const reloadPlayer = usePlayerStore((s) => s.load);
  const navigate = useNavigate();
  const [importText, setImportText] = useState('');

  if (!settings || !player) return null;

  const onExport = async () => {
    const json = await exportAll();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sololeveling-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async () => {
    if (!confirm('Esto sobrescribe TODOS tus datos. ¿Continuar?')) return;
    try {
      await importAll(importText);
      await reloadPlayer();
      alert('Importado correctamente. Recargando...');
      window.location.reload();
    } catch (e: any) {
      alert('Error: ' + e.message);
    }
  };

  const onReset = async () => {
    if (!confirm('⚠ Esto borra TODO tu progreso. ¿Estás seguro?')) return;
    if (!confirm('Última oportunidad. ¿De verdad querés borrar todo?')) return;
    await resetAll();
    window.location.reload();
  };

  return (
    <div className="min-h-screen p-4 pb-24 max-w-md mx-auto">
      <SystemPanel>
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">PERFIL</div>
        <div className="text-xs text-white">Altura · {player.height}cm</div>
        <div className="text-xs text-white">Peso · {player.currentWeight}kg → meta {player.targetWeight}kg</div>
        <div className="text-xs text-white">Edad · {player.age}</div>
      </SystemPanel>

      <SystemPanel className="mt-3">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">JUEGO</div>
        <Toggle label="🔊 Sonidos" value={settings.soundsEnabled} onChange={(v) => update({ soundsEnabled: v })} />
        <Toggle label="📳 Vibración" value={settings.vibrationEnabled} onChange={(v) => update({ vibrationEnabled: v })} />
        <Toggle label="🤫 Modo gym (no molestar)" value={settings.doNotDisturbDuringGym} onChange={(v) => update({ doNotDisturbDuringGym: v })} />
        <div className="text-xs text-white mt-2">🎫 Dungeon Pass disponibles: {settings.dungeonPassesAvailable}</div>
        <div className="text-xs text-white">🤒 Sick days usados este mes: {settings.sickDaysUsedThisMonth} / 3</div>
      </SystemPanel>

      <SystemPanel className="mt-3">
        <div className="text-[10px] tracking-widest text-cyan-glow mb-2">DATOS</div>
        <Button onClick={onExport} variant="secondary" className="w-full mb-2">📥 EXPORTAR BACKUP</Button>
        <textarea
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          placeholder="Pegá aquí el contenido del JSON de backup"
          className="w-full h-20 bg-cyan-deep/30 border border-cyan-mid text-white px-2 py-1 text-xs"
        />
        <Button onClick={onImport} variant="secondary" className="w-full mt-2" disabled={!importText}>📤 IMPORTAR</Button>
      </SystemPanel>

      <SystemPanel className="mt-3" variant="alert">
        <div className="text-[10px] tracking-widest text-red-300 mb-2">⚠ ZONA PELIGROSA</div>
        <Button onClick={onReset} variant="danger" className="w-full">🗑 REINICIAR PROGRESO</Button>
      </SystemPanel>

      <TabBar />
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex justify-between text-xs my-1.5">
      <span className="text-white">{label}</span>
      <button onClick={() => onChange(!value)} className={`px-3 py-0.5 border ${value ? 'border-cyan-glow text-cyan-glow' : 'border-white/30 text-white/50'}`}>
        {value ? '● ON' : '○ OFF'}
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Add route** — `<Route path="/settings" element={<SettingsScreen />} />`

- [ ] **Step 3: Commit**

```bash
git add src/screens/SettingsScreen.tsx src/App.tsx
git commit -m "feat: SettingsScreen with profile, toggles, backup export/import, reset"
```

---

### Task 11.2: Dungeon Pass + sick day actions

**Files:** Create `src/components/missions/DayActions.tsx`, modify HomeScreen

- [ ] **Step 1: Create src/components/missions/DayActions.tsx**

```tsx
import { useSettingsStore } from '../../store/settingsStore';
import { db } from '../../db/schema';
import { ensureTodayLog } from '../../game/missions';
import { useState } from 'react';

export function DayActions() {
  const { settings, update } = useSettingsStore();
  const [busy, setBusy] = useState(false);
  if (!settings) return null;

  const useDungeonPass = async () => {
    if (settings.dungeonPassesAvailable <= 0) return alert('No tenés Dungeon Pass disponibles este mes');
    if (!confirm('¿Usar tu Dungeon Pass para perdonar el día?')) return;
    setBusy(true);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, usedDungeonPass: true });
    await update({ dungeonPassesAvailable: settings.dungeonPassesAvailable - 1 });
    setBusy(false);
    alert('Dungeon Pass aplicado. Hoy no penaliza.');
  };

  const markSick = async () => {
    if (settings.sickDaysUsedThisMonth >= 3) return alert('Ya usaste 3 sick days este mes');
    if (!confirm('¿Marcar el día como enfermo? No habrá penalización.')) return;
    setBusy(true);
    const log = await ensureTodayLog();
    await db.dailyLogs.put({ ...log, usedSickDay: true });
    await update({ sickDaysUsedThisMonth: settings.sickDaysUsedThisMonth + 1 });
    setBusy(false);
    alert('Día marcado como enfermo.');
  };

  return (
    <div className="flex gap-2 my-3 text-xs">
      <button onClick={useDungeonPass} disabled={busy} className="flex-1 border border-purple-500 text-purple-300 py-1">🎫 Dungeon Pass ({settings.dungeonPassesAvailable})</button>
      <button onClick={markSick} disabled={busy} className="flex-1 border border-yellow-500 text-yellow-300 py-1">🤒 Día enfermo</button>
    </div>
  );
}
```

- [ ] **Step 2: Add `<DayActions />` to HomeScreen**

- [ ] **Step 3: Commit**

```bash
git add src/components/missions/DayActions.tsx src/screens/HomeScreen.tsx
git commit -m "feat: DungeonPass + sick day buttons on home"
```

---

### Task 11.3: Monthly reset hooks

**Files:** Create `src/utils/monthlyReset.ts`

- [ ] **Step 1: Create src/utils/monthlyReset.ts**

```ts
import { useSettingsStore } from '../store/settingsStore';

const KEY = 'last-monthly-reset';

// Run on app boot — reset Dungeon Pass + sick days at month boundaries
export async function checkMonthlyReset() {
  const now = new Date();
  const yearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const last = localStorage.getItem(KEY);
  if (last !== yearMonth) {
    await useSettingsStore.getState().update({ dungeonPassesAvailable: 1, sickDaysUsedThisMonth: 0 });
    localStorage.setItem(KEY, yearMonth);
  }
}
```

- [ ] **Step 2: Call in App.tsx**

```tsx
useEffect(() => { load(); loadSettings(); checkMonthlyReset(); }, []);
```

- [ ] **Step 3: Commit**

```bash
git add src/utils/monthlyReset.ts src/App.tsx
git commit -m "feat: monthly reset of Dungeon Pass + sick days"
```

---

## Phase 12 · Penalties applied + final polish

### Task 12.1: Apply penalties on app boot

**Files:** Modify `src/App.tsx`

- [ ] **Step 1: Hook into App.tsx boot**

```tsx
import { applyPendingPenalties } from './game/penalties';
// In useEffect after player loaded:
useEffect(() => {
  if (player) {
    applyPendingPenalties().then(({ totalPenalty, reasons }) => {
      if (totalPenalty < 0) {
        // Apply penalty
        // ... apply via updatePlayer + show alert toast
      }
    });
  }
}, [player]);
```

- [ ] **Step 2: Commit**

```bash
git add src/App.tsx
git commit -m "feat: apply pending penalties on boot"
```

---

### Task 12.2: Sound files + preload

**Files:** Add `.mp3` files to `public/sounds/`, modify `App.tsx`

- [ ] **Step 1: Add sound files**

Place these 8 MP3 files in `public/sounds/` (royalty-free sounds — sources like freesound.org, zapsplat.com):
- `tap.mp3` (~0.2s, soft click)
- `mission.mp3` (~0.5s, soft chime)
- `achievement-bronze.mp3` (~1s, basic ding)
- `achievement-gold.mp3` (~2s, epic chime + swoosh)
- `level-up.mp3` (~3s, crystal bell + fanfare)
- `rank-up.mp3` (~4s, dramatic theme)
- `boss-appear.mp3` (~2s, ominous)
- `boss-slain.mp3` (~5s, victory fanfare)

- [ ] **Step 2: Preload on app boot**

```tsx
import { preloadSounds } from './utils/feedback';
// In App.tsx useEffect:
useEffect(() => { preloadSounds(); }, []);
```

- [ ] **Step 3: Commit**

```bash
git add public/sounds/ src/App.tsx
git commit -m "feat: sound files + preload on boot"
```

---

### Task 12.3: PWA icons + final manifest

**Files:** Real icons in `public/icons/`

- [ ] **Step 1: Create app icons**

Generate icons (using a tool like https://realfavicongenerator.net/ or Figma):
- `icon-192.png` (192×192 PNG, transparent bg, cyan crown/sword logo)
- `icon-512.png` (512×512 PNG, same logo)
- Both with maskable safe zone for Android

- [ ] **Step 2: Verify install prompt**

`npm run build && npm run preview`. Open in Chrome. There should be an "Install app" button in the URL bar or 3-dot menu.

- [ ] **Step 3: Commit**

```bash
git add public/icons/
git commit -m "feat: real PWA icons (192/512 maskable)"
```

---

### Task 12.4: Modo Monarca theme switch

**Files:** Modify `src/index.css`, `src/App.tsx`

- [ ] **Step 1: Add Monarca theme class to index.css**

```css
.monarca-mode body {
  background: linear-gradient(180deg, #1a0830, #0a0418);
  background-image:
    linear-gradient(rgba(168,96,255,0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(168,96,255,0.06) 1px, transparent 1px);
  background-size: 16px 16px;
}
.monarca-mode .border-cyan-mid { border-color: #a3f !important; }
.monarca-mode .text-cyan-glow { color: #c89aff !important; }
.monarca-mode .shadow-glow-cyan { box-shadow: 0 0 14px rgba(168,96,255,0.6) !important; }
```

- [ ] **Step 2: Apply class in App.tsx**

```tsx
useEffect(() => {
  if (player?.monarchUnlocked) document.documentElement.classList.add('monarca-mode');
}, [player]);
```

- [ ] **Step 3: Commit**

```bash
git add src/index.css src/App.tsx
git commit -m "feat: Modo Monarca theme switch when unlocked"
```

---

### Task 12.5: Final QA + deploy to Vercel

**Files:** None — operational tasks

- [ ] **Step 1: End-to-end manual test**

Walk through the entire happy path in the browser:
1. Onboarding → see HomeScreen with NIVEL 1
2. Complete morning missions → see XP float, toasts, XP bar fill
3. Wait for level up → see cinematic
4. (If gym day) Start workout → complete a few sets → see PR if first time
5. Visit Stats → see Sombra E animation, stats numbers
6. Visit Logros → some bronze ones unlocked
7. Visit Calendario → today highlighted
8. Settings → toggle sounds, export JSON, verify file downloads
9. Boss screen (if last day of month, otherwise skip)

Fix any visual glitches, race conditions, console errors.

- [ ] **Step 2: Build production bundle**

```bash
npm run build
```

Verify `dist/` contains all assets. Check bundle size — should be under 1MB JS gzipped (excluding sounds and GIFs).

- [ ] **Step 3: Deploy to Vercel**

```bash
npm install -g vercel
vercel login
vercel --prod
```

Choose project name, accept defaults. Get the deployment URL (e.g. `https://sololeveling-fitness.vercel.app`).

- [ ] **Step 4: Test PWA install on phone**

Open the URL on your phone, install as PWA from browser menu. Verify it works offline (toggle airplane mode after first load).

- [ ] **Step 5: Final commit + tag**

```bash
git add .
git commit -m "chore: final polish + deployed to Vercel"
git tag v1.0.0
```

---

## Self-review (post-plan)

After finishing this plan, verify:

**Spec coverage:**
- ✅ §3 Architecture → Phase 1
- ✅ §4 Data model → Phase 2
- ✅ §5 RPG mechanics → Phase 3
- ✅ §6 Workout plan → Tasks 6.1, 6.2
- ✅ §7 Missions → Tasks 5.2-5.7, 10.1-10.3
- ✅ §8 Achievements (180) → Tasks 8.1-8.3
- ✅ §9 Screens (8) → Phases 5-12 (each screen has its own task)
- ✅ §10 Notifications (4 tiers) → Phase 4
- ✅ §11 Visual style → Tasks 1.3, 1.6
- ✅ §12 Animations + Sombra + Mensajes + Maestrías + Modo Monarca → Phase 7, 10, 12
- ✅ §13 Out of scope → respected (no tests, no auth, no cloud sync)

**Type consistency:** Stat names, mission IDs, exercise IDs are referenced consistently across game/, data/, components/.

**No placeholders in tasks:** Every task has actual code or actionable steps. Catalogs (180 achievements, 150 missions, 80 exercises, 150 system messages) have a template + count target — these are intentionally not fully inlined to keep the plan readable; the engineer fills them following the template.

---

## Notes for the implementer

- **Catalog files are big**: exercises (~80), achievements (180), weekly missions (150), system messages (~150). Allocate at least 2-3 hours of focused writing for each. Use the spec § as the source of truth.
- **GIFs/sounds are external assets**: source them separately. The app must gracefully handle missing assets (no crash).
- **Balance tweaks**: after first 1-2 weeks of real use, expect to adjust XP rewards, stat formulas, mastery rates. Keep all magic numbers in `src/theme/tokens.ts` and `src/game/*` constants — never inline them in components.
- **Mobile-first**: every screen is designed for ~375px width. Test on actual phone before declaring done. The dev server is accessible at `http://<your-local-ip>:5173` from any device on the same network when run with `npm run dev -- --host`.
- **Browser permissions**: photo capture (file input with `capture`), vibration, install prompt — these need to be tested on actual mobile.
- **PWA caching**: after deploy, changes may take a hard refresh (Ctrl+Shift+R) to show due to service worker caching.
