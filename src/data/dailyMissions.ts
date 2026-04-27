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
