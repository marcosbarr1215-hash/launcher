// Permisos, notificaciones del sistema, sonido y aviso nocturno.
import { state, save } from './store.js';

export const notificationStatus = () => ('Notification' in window && window.isSecureContext ? Notification.permission : 'unsupported');

export async function requestPermission() {
  if (notificationStatus() === 'unsupported') return 'unsupported';
  return Notification.requestPermission();
}

export async function systemNotify(title, body) {
  if (notificationStatus() !== 'granted') return false;
  const options = { body, icon: './assets/icons/icon-192.png', tag: title };
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration?.active) await registration.showNotification(title, options);
    else new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

let audio;
/** Los navegadores solo habilitan audio después de un gesto del usuario. */
export function unlockAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ||= new Ctx();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}

export function chime() {
  if (!audio || audio.state !== 'running') return false;
  [660, 880, 990].forEach((freq, i) => {
    const at = audio.currentTime + i * 0.28;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.2, at + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.65);
  });
  return true;
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function atTime(hhmm, base = new Date()) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d;
}

export function nextNightAlert(now = new Date()) {
  if (!state.night.enabled) return null;
  const next = atTime(state.night.time, now);
  if (state.night.lastShown === dayKey(now)) next.setDate(next.getDate() + 1);
  return next < now ? now : next;
}

/** Dispara una vez por día, desde la hora fijada hasta medianoche. */
export function checkNightAlert(onFire) {
  const now = new Date();
  const { enabled, time, lastShown } = state.night;
  if (!enabled || lastShown === dayKey(now) || now < atTime(time, now)) return;
  state.night.lastShown = dayKey(now);
  save();
  onFire();
}

/** Recordatorio diario para el calendario del dispositivo: suena con la app cerrada. */
export function buildIcs() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const day = dayKey().replace(/-/g, '');
  const at = state.night.time.replace(':', '') + '00';
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Modos Launcher//ES', 'BEGIN:VEVENT',
    'UID:cierre-jornada@modos-launcher', `DTSTAMP:${stamp}`, `DTSTART:${day}T${at}`, 'DURATION:PT10M',
    'RRULE:FREQ=DAILY', 'SUMMARY:Modos Launcher: terminó la jornada',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Es tarde\\, terminó la jornada.', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
