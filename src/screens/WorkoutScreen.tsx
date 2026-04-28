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
import { pulseAchievementChecks } from '../game/missions';
import { playSound, vibrate } from '../utils/feedback';

const SET_XP = 12;
const SESSION_BONUS = 150;
const PR_BONUS = 200;
const REST_SECONDS = 90;

export function WorkoutScreen() {
  const navigate = useNavigate();
  const player = usePlayerStore((s) => s.player);
  const reload = usePlayerStore((s) => s.load);
  const { showXP, showAchievement, showCinematic } = useNotifications();

  const todayWorkout = getTodaysWorkout();
  const [mode, setMode] = useState<'gym' | 'home' | null>(null);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [setIdx, setSetIdx] = useState(0);
  const [logs, setLogs] = useState<ExerciseLog[]>([]);
  const [resting, setResting] = useState(false);
  const [showInfo, setShowInfo] = useState<Exercise | null>(null);
  const [swapTarget, setSwapTarget] = useState<Exercise | null>(null);
  const [exerciseOverrides, setExerciseOverrides] = useState<Record<number, string>>({});
  const [suggestedWeight, setSuggestedWeight] = useState<number>(0);
  const [startTime] = useState(Date.now());

  // The active exercise list depends on mode (gym uses .exercises, home uses .homeExercises)
  const exercises = todayWorkout
    ? (mode === 'home' ? todayWorkout.homeExercises : todayWorkout.exercises)
    : [];
  const planEx = exercises[exerciseIdx];
  const currentExId = planEx ? (exerciseOverrides[exerciseIdx] ?? planEx.exerciseId) : null;

  useEffect(() => {
    if (!currentExId || !planEx) return;
    suggestWeight(currentExId, planEx.setSpec.weightKg).then(setSuggestedWeight);
  }, [currentExId, planEx]);

  if (!todayWorkout) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 max-w-md mx-auto">
        <div className="border-2 border-cyan-mid bg-cyan-deep/30 shadow-glow-cyan p-6 w-full text-center relative">
          <span className="absolute -top-px -left-px h-2.5 w-2.5 border-l border-t border-cyan-glow" />
          <span className="absolute -bottom-px -right-px h-2.5 w-2.5 border-r border-b border-cyan-glow" />
          <div className="text-xs tracking-[5px] text-cyan-glow font-bold mb-3">⚠ SYSTEM</div>
          <div className="text-3xl mb-2">💤</div>
          <h1 className="text-xl text-white font-bold tracking-widest">DÍA DE DESCANSO</h1>
          <p className="text-sm text-cyan-glow mt-2">Hoy no es día de gym programado</p>
          <p className="text-xs text-white/60 mt-1 tracking-wider">El próximo combate aguarda</p>
          <button
            onClick={() => navigate('/')}
            className="mt-5 px-6 py-2 border border-cyan-mid text-cyan-glow font-bold tracking-widest hover:bg-cyan-deep/40 transition-colors"
          >
            ▸ VOLVER
          </button>
        </div>
      </div>
    );
  }

  // Mode selector: shown before any exercise loads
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

  if (!planEx || !currentExId) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-xl text-white">Sin ejercicios para hoy</h1>
        <button onClick={() => navigate('/')} className="mt-4 px-4 py-2 border border-cyan-mid text-cyan-glow">VOLVER</button>
      </div>
    );
  }

  const currentEx = EXERCISES.find((e) => e.id === currentExId)!;
  const initialReps = parseInt(planEx.setSpec.reps) || 10;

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
      if (exerciseIdx + 1 < exercises.length) {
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
      mode: mode ?? 'gym',
    };
    const xpEarned = SESSION_BONUS + finalLogs.reduce((sum, e) => sum + e.sets.length * SET_XP, 0);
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
          fromValue: String(player.level),
          toValue: String(result.level),
          questItalic: 'El sendero continúa',
          durationMs: 4000,
        });
        playSound('level-up');
      }
    }
    showAchievement({ name: 'Sesión completada', tier: 'silver', xp: SESSION_BONUS });
    await pulseAchievementChecks(showAchievement);
    setTimeout(() => navigate('/'), 3500);
  };

  return (
    <div className="min-h-screen p-4 max-w-md mx-auto pb-8">
      <div className="text-center text-[10px] tracking-widest text-cyan-glow">
        EJERCICIO {exerciseIdx + 1} / {exercises.length} · {mode === 'home' ? '🏠 MODO CASA' : '🏋️ MODO GYM'}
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
        {exercises.slice(exerciseIdx + 1).map((e, i) => {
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
