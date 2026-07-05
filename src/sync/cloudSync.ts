import { exportAll, importAll } from '../db/repository';

// Cloud backup via a personal Supabase project (free tier).
// Design: the app stays local-first (IndexedDB is the source of truth). On top of
// that, we push a full snapshot (same shape as exportAll) to a single-row-per-code
// table through two SECURITY DEFINER RPC functions, so the anon key alone can't
// enumerate other people's data — the secret is the sync code (the row key).

const LS = {
  url: 'sync-url',
  key: 'sync-key',
  code: 'sync-code',
  enabled: 'sync-enabled',
  last: 'sync-last',
} as const;

export type SyncConfig = {
  url: string;
  anonKey: string;
  code: string;
  enabled: boolean;
  lastSync: string;
};

export function getSyncConfig(): SyncConfig {
  return {
    url: localStorage.getItem(LS.url) || '',
    anonKey: localStorage.getItem(LS.key) || '',
    code: localStorage.getItem(LS.code) || '',
    enabled: localStorage.getItem(LS.enabled) === '1',
    lastSync: localStorage.getItem(LS.last) || '',
  };
}

export function setSyncConfig(c: { url: string; anonKey: string; code: string }): void {
  localStorage.setItem(LS.url, c.url.trim().replace(/\/+$/, ''));
  localStorage.setItem(LS.key, c.anonKey.trim());
  localStorage.setItem(LS.code, c.code.trim());
  localStorage.setItem(LS.enabled, '1');
}

export function disableSync(): void {
  localStorage.setItem(LS.enabled, '0');
}

export function isConfigured(): boolean {
  const c = getSyncConfig();
  return !!(c.url && c.anonKey && c.code);
}

// A long random code acts as the secret key for your backup row.
export function generateCode(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 28).toUpperCase();
}

async function rpc(fn: string, body: unknown): Promise<Response> {
  const { url, anonKey } = getSyncConfig();
  return fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
    },
    body: JSON.stringify(body),
  });
}

// Verify the credentials + SQL setup are correct by doing a real save.
export async function testConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await rpc('save_backup', { p_code: getSyncConfig().code, p_data: { ping: true } });
    if (res.ok) return { ok: true };
    return { ok: false, error: `HTTP ${res.status}: ${await res.text()}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function pushBackup(): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSyncConfig();
  if (!isConfigured() || !cfg.enabled) return { ok: false, error: 'sync no configurado' };
  try {
    const snapshot = JSON.parse(await exportAll());
    const res = await rpc('save_backup', { p_code: cfg.code, p_data: snapshot });
    if (res.ok) {
      localStorage.setItem(LS.last, new Date().toISOString());
      return { ok: true };
    }
    return { ok: false, error: `HTTP ${res.status}: ${await res.text()}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function pullBackup(): Promise<{ ok: boolean; error?: string }> {
  const cfg = getSyncConfig();
  if (!isConfigured()) return { ok: false, error: 'sync no configurado' };
  try {
    const res = await rpc('load_backup', { p_code: cfg.code });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}: ${await res.text()}` };
    const data = await res.json();
    if (!data || (data as { ping?: boolean }).ping) {
      return { ok: false, error: 'No hay backup en la nube con ese código todavía' };
    }
    await importAll(JSON.stringify(data));
    localStorage.setItem(LS.last, new Date().toISOString());
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

// Debounced background push — safe to call after any mutation.
let debounceTimer: ReturnType<typeof setTimeout> | undefined;
export function scheduleBackup(delayMs = 8000): void {
  if (!isConfigured() || !getSyncConfig().enabled) return;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => { void pushBackup(); }, delayMs);
}
