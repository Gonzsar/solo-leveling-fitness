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
