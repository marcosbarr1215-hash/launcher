// Temporizador basado en la hora de fin: no se atrasa en segundo plano y sobrevive recargas.
import { state, save } from './store.js';

export const PHASES = { focus: 'Foco', short: 'Descanso corto', long: 'Descanso largo' };
export const FOCUS_PER_CYCLE = 4;

const p = () => state.pomodoro;
export const duration = (phase = p().phase) => p().minutes[phase] * 60;

export const remaining = () =>
  p().running ? Math.max(0, Math.ceil((p().endsAt - Date.now()) / 1000)) : p().remaining;

export const format = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export function toggle() {
  if (p().running) {
    p().remaining = remaining();
    p().running = false;
    p().endsAt = null;
  } else {
    if (p().remaining <= 0) p().remaining = duration();
    p().endsAt = Date.now() + p().remaining * 1000;
    p().running = true;
  }
  save();
}

function goTo(phase) {
  Object.assign(p(), { phase, running: false, endsAt: null, remaining: duration(phase) });
  save();
}

export const reset = () => goTo(p().phase);

/** Pasa a la fase siguiente. Solo los focos terminados suman al ciclo. */
export function advance(finished = false) {
  if (p().phase !== 'focus') return goTo('focus');
  if (finished) p().completed += 1;
  const long = finished && p().completed % FOCUS_PER_CYCLE === 0;
  return goTo(long ? 'long' : 'short');
}

export function setMinutes(minutes) {
  const untouched = !p().running && p().remaining === duration();
  p().minutes = minutes;
  if (untouched) p().remaining = duration();
  save();
}

/** Devuelve el nombre de la fase que acaba de terminar, o null. */
export function tick() {
  if (!p().running || remaining() > 0) return null;
  const ended = PHASES[p().phase];
  advance(true);
  return ended;
}
