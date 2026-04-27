import { SYSTEM_MESSAGES } from '../data/systemMessages';
import { db } from '../db/schema';
import type { SystemMessageCategory } from '../types';

// Picks a message from the given category, avoiding the last 5 shown.
// For level_up category, prefer level-specific messages when available.
export async function pickMessage(category: SystemMessageCategory, level?: number): Promise<string | null> {
  const candidates = SYSTEM_MESSAGES.filter((m) => m.category === category);

  if (category === 'level_up' && level != null) {
    const levelSpecific = candidates.find((m) => m.levelOnly === level);
    if (levelSpecific) {
      await trackShown(category, levelSpecific.id);
      return levelSpecific.text;
    }
  }

  const log = await db.systemMessages.get(category);
  const recent = new Set(log?.lastShownIds ?? []);
  const fresh = candidates.filter((c) => !recent.has(c.id));
  const pool = fresh.length > 0 ? fresh : candidates;
  if (pool.length === 0) return null;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  await trackShown(category, picked.id);
  return picked.text;
}

async function trackShown(category: SystemMessageCategory, id: string): Promise<void> {
  const log = await db.systemMessages.get(category);
  const newRecent = [...(log?.lastShownIds ?? []), id].slice(-5);
  await db.systemMessages.put({ category, lastShownIds: newRecent });
}
