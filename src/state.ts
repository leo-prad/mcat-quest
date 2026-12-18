// Saved progress (localStorage).

export type SlimeRec = { misses: number; streak: number; due: number; chapter: string };

export type Save = {
  pearls: number;
  paid?: string[];
  savedAt?: number;
  qprog?: Record<string, { order: string[]; i: number; right: number; ans?: Record<number, { pick: number; ok: boolean }> }>;
  vprog?: Record<string, { vi: number; reached: number; t: number; done: Record<number, number[]>; marks: Record<string, 'ok' | 'slime'> }>;
  xp: number;
  stars: Record<string, number>;       // nodeId -> 1..3
  slimes: Record<string, SlimeRec>;    // questionId -> slime
  popped: number;
  owned: string[];
  wear: Record<string, string>;
};

const KEY = 'mcat-quest-save-v1';
// Test mode: ?unlock=1 turns on, ?unlock=0 turns off. Opens every level and makes outfits free.
export const UNLOCK: boolean = (() => {
  const v = new URL(location.href).searchParams.get('unlock');
  if (v === '1') localStorage.setItem('mcat-quest-unlock', '1');
  if (v === '0') localStorage.removeItem('mcat-quest-unlock');
  return localStorage.getItem('mcat-quest-unlock') === '1';
})();
const DAY = 86_400_000;
const GAPS = [1, 3, 7, 14]; // days until a slime comes back

function fresh(): Save {
  return { pearls: 0, xp: 0, stars: {}, slimes: {}, popped: 0, owned: [], wear: {} };
}

export const save: Save = (() => {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return fresh(); }
})();

export function persist() {
  save.savedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage full or blocked */ }
  clearTimeout(pushT); pushT = window.setTimeout(() => void push(), 1500);
}

// ---------- cloud sync (Supabase, keyed by a secret sync code) ----------
const SB = 'https://ewpiwqxrkeyacgycljlk.supabase.co/rest/v1/rpc/';
const ANON = 'sb_publishable_9XqNW7pJnOD5GClsZzuk5g_MjSYpj6W';
const CODE_KEY = 'mcat-quest-sync';
let pushT = 0;
export const syncCode: string = (() => {
  const u = new URL(location.href), fromLink = u.searchParams.get('sync');
  if (fromLink && fromLink.length >= 24) {
    localStorage.setItem(CODE_KEY, fromLink);
    u.searchParams.delete('sync'); history.replaceState(null, '', u.toString());
    return fromLink;
  }
  let c = localStorage.getItem(CODE_KEY);
  if (!c) {
    const b = crypto.getRandomValues(new Uint8Array(24));
    c = [...b].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
    localStorage.setItem(CODE_KEY, c);
  }
  return c;
})();
export const syncLink = () => `${location.origin}${location.pathname}?sync=${syncCode}`;
const rpc = (fn: string, body: unknown, keepalive = false) => fetch(SB + fn, {
  method: 'POST', keepalive,
  headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
export let syncState: 'off' | 'ok' | 'err' = 'off';
async function push(keepalive = false) {
  try { const r = await rpc('put_save', { p_code: syncCode, p_data: save }, keepalive); syncState = r.ok ? 'ok' : 'err'; }
  catch { syncState = 'err'; }
}
// On start: take the cloud copy if it is newer, else upload ours.
export async function pullCloud(onChange: () => void) {
  try {
    const r = await rpc('get_save', { p_code: syncCode });
    if (!r.ok) { syncState = 'err'; return; }
    const cloud = (await r.json()) as Save | null;
    if (cloud && (cloud.savedAt ?? 0) > (save.savedAt ?? 0)) {
      for (const k of Object.keys(save)) delete (save as any)[k];
      Object.assign(save, fresh(), cloud);
      try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* ignore */ }
      syncState = 'ok'; onChange();
    } else await push();
  } catch { syncState = 'err'; }
}
// Name + PIN login: the same pair always maps to the same save, on any device.
export async function login(name: string, pin: string): Promise<'loaded' | 'created' | 'error'> {
  const raw = `mcat-quest|${name.trim().toLowerCase()}|${pin.trim()}`;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  const code = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
  try {
    const r = await rpc('get_save', { p_code: code });
    if (!r.ok) return 'error';
    const cloud = (await r.json()) as Save | null;
    localStorage.setItem(CODE_KEY, code);
    localStorage.setItem('mcat-quest-name', name.trim());
    if (cloud) { localStorage.setItem(KEY, JSON.stringify(cloud)); return 'loaded'; }
    const w = await rpc('put_save', { p_code: code, p_data: save });
    return w.ok ? 'created' : 'error';
  } catch { return 'error'; }
}
export const accountName = () => localStorage.getItem('mcat-quest-name');

addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { clearTimeout(pushT); void push(true); } });

export function level(): { lv: number; into: number; need: number } {
  let lv = 1, need = 100, xp = save.xp;
  while (xp >= need) { xp -= need; lv++; need = Math.round(need * 1.25); }
  return { lv, into: xp, need };
}

/** Record an answer. Wrong answers spawn or grow a slime; right answers on a slime help pop it. */
export function recordAnswer(qid: string, chapter: string, right: boolean) {
  const s = save.slimes[qid];
  if (!right) {
    save.slimes[qid] = { misses: (s?.misses ?? 0) + 1, streak: 0, due: Date.now() + DAY * GAPS[0], chapter };
    return;
  }
  if (!s) return;
  s.streak++;
  if (s.streak >= 2) {
    delete save.slimes[qid];
    save.popped++;
    save.pearls += 5;
  } else {
    s.due = Date.now() + DAY * GAPS[Math.min(s.streak, GAPS.length - 1)];
  }
}

export const isArch = (s: SlimeRec) => s.misses >= 3;
export const dueSlimes = () => Object.entries(save.slimes).filter(([, s]) => s.due <= Date.now());

export function resetSave() {
  localStorage.removeItem(KEY);
  location.reload();
}

// Ask the browser not to auto-evict the save when space runs low.
navigator.storage?.persist?.().catch(() => {});
