// Estado persistente en localStorage, con validación al cargar.
import { BASE_APPS, MODE_IDS, MAX_TASKS, createDefaultState } from './data.js';

export const STORAGE_KEY = 'modos-launcher:v1';
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, fallback) => (typeof v === 'string' ? v : fallback);
const int = (v, min, max, fallback) => (Number.isInteger(v) && v >= min && v <= max ? v : fallback);
const bool = (v, fallback) => (typeof v === 'boolean' ? v : fallback);
const time = (v, fallback) => (TIME.test(v) ? v : fallback);
const ICON = /^ph-duotone ph-[a-z-]+$/;

function sanitize(raw) {
  const d = createDefaultState();
  if (!isObj(raw)) return d;

  d.activeMode = MODE_IDS.includes(raw.activeMode) ? raw.activeMode : null;
  d.layout = raw.layout === 'list' ? 'list' : 'grid';
  d.appsDrawerOpen = bool(raw.appsDrawerOpen, true);
  d.focusExpanded = bool(raw.focusExpanded, true);

  d.customApps = (Array.isArray(raw.customApps) ? raw.customApps : [])
    .filter((a) => isObj(a) && /^custom-[a-z0-9]+$/.test(a.id) && typeof a.name === 'string')
    .map((a) => ({ id: a.id, name: a.name, url: str(a.url, ''), icon: ICON.test(a.icon) ? a.icon : 'ph-duotone ph-app-window' }));

  const known = new Set([...BASE_APPS, ...d.customApps].map((a) => a.id));
  for (const mode of MODE_IDS) {
    const list = raw.modeApps?.[mode];
    if (Array.isArray(list)) d.modeApps[mode] = [...new Set(list.filter((id) => known.has(id)))];
    const tasks = raw.tasks?.[mode];
    if (Array.isArray(tasks)) {
      d.tasks[mode] = tasks
        .filter((t) => isObj(t) && typeof t.text === 'string' && /^[a-z0-9-]+$/i.test(t.id))
        .slice(0, MAX_TASKS)
        .map((t) => ({ id: t.id, text: t.text, done: Boolean(t.done) }));
    }
  }

  if (isObj(raw.appOverrides)) {
    for (const [id, o] of Object.entries(raw.appOverrides)) {
      if (!known.has(id) || !isObj(o)) continue;
      d.appOverrides[id] = {
        ...(typeof o.name === 'string' && { name: o.name }),
        ...(typeof o.url === 'string' && { url: o.url }),
        ...(ICON.test(o.icon) && { icon: o.icon }),
      };
    }
  }

  if (isObj(raw.event)) {
    for (const k of ['title', 'place', 'url']) d.event[k] = str(raw.event[k], d.event[k]);
    d.event.start = time(raw.event.start, d.event.start);
    d.event.end = time(raw.event.end, d.event.end);
  }
  d.quote = str(raw.quote, d.quote);
  d.notes = str(raw.notes, d.notes);

  if (isObj(raw.night)) {
    d.night.enabled = bool(raw.night.enabled, true);
    d.night.time = time(raw.night.time, d.night.time);
    d.night.lastShown = str(raw.night.lastShown, '');
  }

  const p = raw.pomodoro;
  if (isObj(p)) {
    const t = d.pomodoro;
    t.phase = ['focus', 'short', 'long'].includes(p.phase) ? p.phase : 'focus';
    t.minutes.focus = int(p.minutes?.focus, 1, 180, 25);
    t.minutes.short = int(p.minutes?.short, 1, 60, 5);
    t.minutes.long = int(p.minutes?.long, 1, 90, 15);
    t.remaining = int(p.remaining, 0, 180 * 60, t.minutes[t.phase] * 60);
    t.completed = int(p.completed, 0, 9999, 0);
    t.running = bool(p.running, false) && Number.isFinite(p.endsAt);
    t.endsAt = t.running ? p.endsAt : null;
    t.sound = bool(p.sound, true);
  }
  return d;
}

function load() {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch {
    return createDefaultState();
  }
}

export let state = load();
export let storageOk = true;

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false; // modo privado o cuota llena: la app sigue en memoria
  }
}

export function reload() { state = load(); }

export function reset() {
  state = createDefaultState();
  save();
}

export function allApps() {
  return [...BASE_APPS, ...state.customApps.map((a) => ({ tool: '', ...a, custom: true }))]
    .map((a) => ({ ...a, ...state.appOverrides[a.id] }));
}

export const findApp = (id) => allApps().find((a) => a.id === id);
