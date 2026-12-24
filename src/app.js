// Punto de entrada: rutas, render y eventos.
import { MODE_IDS, MODES, MAX_TASKS, CUSTOM_ICONS } from './data.js';
import * as store from './store.js';
import { $, esc, uid, toast, openSheet, closeSheet, initSheet, download, normalizeUrl, openUrl } from './ui.js';
import * as notify from './notify.js';
import * as pomo from './pomodoro.js';
import { TOOLS, unconfigured } from './tools.js';
import { selectorView, homeView, configView, eventStatus } from './views.js';

const root = $('#app');
const banner = $('#nightBanner');
let route = { view: 'selector', mode: null, page: 0 };
let configReturn = '#/';

/* ---------- Rutas (permiten usar "atrás" del navegador) ---------- */
function parseRoute() {
  const [a, b] = location.hash.replace(/^#\/?/, '').split('/');
  if (a === 'config') return { view: 'config', mode: MODE_IDS.includes(b) ? b : 'trabajo', page: 0 };
  if (MODE_IDS.includes(a)) return { view: 'home', mode: a, page: b === 'apps' ? 1 : 0 };
  return { view: 'selector', mode: null, page: 0 };
}

const go = (hash) => { if (location.hash === hash) onRoute(); else location.hash = hash; };
const modeHash = (mode, page = 0) => `#/${mode}${page ? '/apps' : ''}`;

function onRoute() {
  closeSheet();
  route = parseRoute();
  if (route.view === 'home' && store.state.activeMode !== route.mode) {
    store.state.activeMode = route.mode;
    store.save();
  }
  render(false);
}

/* ---------- Render ---------- */
function nightInfo() {
  const next = notify.nextNightAlert();
  if (!next) return 'Aviso nocturno desactivado';
  const day = next.toDateString() === new Date().toDateString() ? 'hoy' : 'mañana';
  return `Aviso nocturno: ${day} a las ${store.state.night.time}`;
}

function render(keepPosition = true) {
  const focused = document.activeElement;
  const focusKey = focused && root.contains(focused) ? focusSelector(focused) : null;
  const scroll = keepPosition ? [window.scrollY, ...[...root.querySelectorAll('.page')].map((p) => p.scrollTop)] : [0];

  const draft = $('#taskInput', root)?.value;
  const theme = route.view === 'selector' ? 'selector' : route.mode;
  document.body.className = `theme-${theme}`;

  if (route.view === 'home') root.innerHTML = homeView(route.mode, route.page, nightInfo());
  else if (route.view === 'config') root.innerHTML = configView(route.mode, nightInfo(), notify.notificationStatus());
  else root.innerHTML = selectorView();

  if (route.view === 'home') initPages();
  if (keepPosition && draft && $('#taskInput', root)) $('#taskInput', root).value = draft;
  window.scrollTo(0, scroll[0]);
  root.querySelectorAll('.page').forEach((p, i) => { p.scrollTop = scroll[i + 1] || 0; });
  if (focusKey) $(focusKey, root)?.focus({ preventScroll: true });
}

function focusSelector(el) {
  if (el.id) return `#${el.id}`;
  const { action, id, mode, dir } = el.dataset;
  if (!action) return null;
  return `[data-action="${action}"]${id ? `[data-id="${id}"]` : ''}${mode ? `[data-mode="${mode}"]` : ''}${dir ? `[data-dir="${dir}"]` : ''}`;
}

/* ---------- Hojas deslizables ---------- */
function initPages() {
  const pages = $('#pages');
  const setDots = () => {
    root.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('on', i === route.page);
      d.toggleAttribute('aria-current', i === route.page);
    });
    root.querySelectorAll('.page').forEach((p, i) => { p.inert = i !== route.page; });
  };
  pages.scrollLeft = route.page * pages.clientWidth;
  setDots();

  pages.addEventListener('scroll', () => {
    const page = Math.round(pages.scrollLeft / pages.clientWidth);
    if (page === route.page || !pages.clientWidth) return;
    route.page = page;
    setDots();
    history.replaceState(null, '', modeHash(route.mode, page));
  }, { passive: true });

  pages.addEventListener('keydown', (e) => {
    if (e.target.matches('input')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goPage(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goPage(0); }
  });

  // Arrastre con mouse (en pantallas táctiles el scroll-snap ya resuelve el swipe).
  let startX = null;
  pages.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && !e.target.closest('button, input, form, progress')) startX = e.clientX;
  });
  pages.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const delta = e.clientX - startX;
    startX = null;
    if (Math.abs(delta) > 45) goPage(delta < 0 ? 1 : 0);
  });
  pages.addEventListener('pointerleave', () => { startX = null; });
}

function goPage(page) {
  const pages = $('#pages');
  pages.scrollTo({ left: page * pages.clientWidth, behavior: 'smooth' });
}

/* ---------- Aviso nocturno ---------- */
function showNightBanner(isTest) {
  const { time } = store.state.night;
  banner.innerHTML = `
    <div class="night-head">
      <span class="icon-box"><i class="ph-duotone ph-moon"></i></span>
      <div>
        <p class="night-meta">Modos Launcher <span class="mono">· ${time}</span>${isTest ? ' · prueba' : ''}</p>
        <p id="nightText">Ya son las ${time} — Es tarde, terminó la jornada.</p>
      </div>
      <button type="button" class="icon-btn small" data-action="dismiss-night" aria-label="Descartar" title="Descartar"><i class="ph ph-x"></i></button>
    </div>
    <div class="row">
      <button type="button" class="btn primary" data-action="relax">Pasar a Modo Relajación</button>
      <button type="button" class="btn ghost" data-action="dismiss-night">Descartar</button>
    </div>`;
  banner.hidden = false;
}

async function fireNight(isTest = false) {
  closeSheet();
  showNightBanner(isTest);
  if (isTest && notify.notificationStatus() === 'default') await notify.requestPermission();
  await notify.systemNotify('Modos Launcher', `Ya son las ${store.state.night.time} — Es tarde, terminó la jornada.`);
  if (route.view === 'config') render();
}

/* ---------- Pomodoro y reloj general ---------- */
function paintTimer() {
  const display = $('#pomodoroDisplay');
  if (display) {
    display.textContent = pomo.format(pomo.remaining());
    $('#pomodoroProgress').value = pomo.duration() - pomo.remaining();
  }
  document.title = store.state.pomodoro.running
    ? `${pomo.format(pomo.remaining())} · ${pomo.PHASES[store.state.pomodoro.phase]}`
    : 'Modos Launcher - Japandi Nocturno';
}

function onPhaseEnd(ended) {
  const next = pomo.PHASES[store.state.pomodoro.phase];
  const message = `${ended} terminado. Sigue: ${next}.`;
  if (store.state.pomodoro.sound) notify.chime();
  navigator.vibrate?.([200, 100, 200]);
  notify.systemNotify('Pomodoro', message);
  if (route.view === 'home') render();
  toast(message);
  document.body.classList.add('flash');
  setTimeout(() => document.body.classList.remove('flash'), 2400);
}

let lastDay = notify.dayKey();
function heartbeat() {
  const ended = pomo.tick();
  if (ended) onPhaseEnd(ended);
  paintTimer();
  notify.checkNightAlert(() => fireNight());
  const status = $('#eventStatus');
  if (status) status.textContent = eventStatus();
  const night = $('#nightState');
  if (night) night.textContent = nightInfo();
  if (lastDay !== notify.dayKey()) { lastDay = notify.dayKey(); render(); }
}

/* ---------- Formularios en hoja modal ---------- */
function formSheet(title, fields, onSubmit, extra = '') {
  openSheet(title, `<form class="stack" novalidate>${fields}<button class="btn primary">Guardar</button>${extra}</form>`, (sheet) => {
    const form = $('form', sheet);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (onSubmit(Object.fromEntries(new FormData(form))) === false) return;
      store.save();
      closeSheet();
      render();
      toast('Guardado');
    });
  });
}

function editEvent() {
  const e = store.state.event;
  formSheet('Próximo evento', `
    <label>Título<input name="title" required maxlength="60" value="${esc(e.title)}"></label>
    <label>Lugar<input name="place" required maxlength="30" value="${esc(e.place)}"></label>
    <label>Enlace (opcional)<input name="url" value="${esc(e.url)}" placeholder="https://"></label>
    <div class="row">
      <label>Empieza<input type="time" name="start" required value="${e.start}"></label>
      <label>Termina<input type="time" name="end" required value="${e.end}"></label>
    </div>`, (data) => {
    const url = normalizeUrl(data.url);
    if (url === null) { toast('Enlace no válido'); return false; }
    store.state.event = { ...data, url };
  });
}

function editQuote() {
  formSheet('Recordatorio nocturno', `<label>Texto<textarea name="quote" rows="4" maxlength="160" required>${esc(store.state.quote)}</textarea></label>`,
    ({ quote }) => { store.state.quote = quote.trim() || store.state.quote; });
}

function editPomodoro() {
  const { minutes, sound } = store.state.pomodoro;
  const field = (name, label, max) => `<label>${label} (min)<input type="number" name="${name}" min="1" max="${max}" step="1" required value="${minutes[name]}"></label>`;
  formSheet('Pomodoro', `
    ${field('focus', 'Foco', 180)}${field('short', 'Descanso corto', 60)}${field('long', 'Descanso largo', 90)}
    <label class="line"><span>Sonido al terminar</span><input type="checkbox" name="sound" ${sound ? 'checked' : ''}></label>
    <div class="row wrap">
      <button type="button" class="btn" id="testSound">Probar sonido</button>
      <button type="button" class="btn" id="pomoPermission">Permitir notificaciones</button>
    </div>`, (data) => {
    store.state.pomodoro.sound = data.sound === 'on';
    pomo.setMinutes({ focus: Number(data.focus), short: Number(data.short), long: Number(data.long) });
  });
  $('#testSound').addEventListener('click', () => { if (!notify.chime()) toast('Este navegador no permite reproducir audio'); });
  $('#pomoPermission').addEventListener('click', async () => {
    const result = await notify.requestPermission();
    toast(result === 'granted' ? 'Notificaciones activadas' : 'Sin permiso: el aviso se muestra dentro de la app');
  });
}

function editApp(id) {
  const app = id ? store.findApp(id) : { name: '', url: '', icon: CUSTOM_ICONS[0], custom: true };
  if (!app) return;
  const icons = [...new Set([app.icon, ...CUSTOM_ICONS])];
  const remove = !id ? '' : app.custom
    ? '<button type="button" class="btn danger" id="removeApp">Eliminar app</button>'
    : '<button type="button" class="btn" id="removeApp">Restaurar original</button>';
  formSheet(id ? `Editar ${app.name}` : 'Nueva app', `
    <label>Nombre<input name="name" required maxlength="24" value="${esc(app.name)}"></label>
    <label>Dirección o enlace de app<input name="url" value="${esc(app.url)}" placeholder="https://…  o  spotify:"></label>
    ${app.tool ? '<p class="hint">Si queda vacío, se usa la herramienta incluida en el launcher.</p>' : ''}
    <fieldset class="icons"><legend>Ícono</legend>
      ${icons.map((i) => `<label title="${i.split('ph-').pop()}"><input type="radio" name="icon" value="${i}" ${i === app.icon ? 'checked' : ''} aria-label="${i.split('ph-').pop()}"><i class="${i}"></i></label>`).join('')}
    </fieldset>`, (data) => {
    const name = data.name.trim();
    const url = normalizeUrl(data.url);
    if (!name) { toast('Falta el nombre'); return false; }
    if (url === null) { toast('Enlace no válido'); return false; }
    const values = { name, url, icon: data.icon };
    if (!id) {
      const newId = `custom-${uid()}`;
      store.state.customApps.push({ id: newId, ...values });
      store.state.modeApps[route.mode].push(newId);
    } else if (app.custom) {
      Object.assign(store.state.customApps.find((a) => a.id === id), values);
      delete store.state.appOverrides[id];
    } else {
      store.state.appOverrides[id] = values;
    }
  }, remove);

  $('#removeApp')?.addEventListener('click', () => {
    if (app.custom) {
      if (!confirm(`¿Eliminar "${app.name}" de todos los modos?`)) return;
      store.state.customApps = store.state.customApps.filter((a) => a.id !== id);
      MODE_IDS.forEach((m) => { store.state.modeApps[m] = store.state.modeApps[m].filter((x) => x !== id); });
    }
    delete store.state.appOverrides[id];
    store.save();
    closeSheet();
    render();
  });
}

function launch(id) {
  const app = store.findApp(id);
  if (!app) return;
  if (app.url) {
    openUrl(app.url);
    return toast(`Abriendo ${app.name}…`);
  }
  if (app.tool === 'pomodoro') {
    if (route.mode === 'estudio') {
      pomo.toggle();
      render();
      goPage(0);
      return toast(store.state.pomodoro.running ? 'Pomodoro en marcha' : 'Pomodoro en pausa');
    }
    return go(modeHash('estudio'));
  }
  if (app.tool === 'settings') return openSettings();
  if (TOOLS[app.tool]) return TOOLS[app.tool]();
  return unconfigured(app, editApp);
}

function openConfig(mode) {
  if (route.view !== 'config') configReturn = location.hash || '#/';
  go(`#/config/${mode || route.mode || store.state.activeMode || 'trabajo'}`);
}

function openSettings() {
  openConfig();
  requestAnimationFrame(() => requestAnimationFrame(() => $('#settings')?.scrollIntoView({ behavior: 'smooth' })));
}

/* ---------- Acciones ---------- */
const tasks = () => store.state.tasks[route.mode];
const commit = () => { store.save(); render(); };

const ACTIONS = {
  'select-mode': (el) => go(modeHash(el.dataset.mode)),
  'go-selector': () => go('#/'),
  'open-config': () => openConfig(),
  'open-settings': () => openSettings(),
  'config-tab': (el) => { history.replaceState(null, '', `#/config/${el.dataset.mode}`); route.mode = el.dataset.mode; render(); },
  'config-done': () => go(configReturn),
  'go-page': (el) => goPage(Number(el.dataset.page)),
  'toggle-focus': () => { store.state.focusExpanded = !store.state.focusExpanded; commit(); },
  'toggle-drawer': () => { store.state.appsDrawerOpen = !store.state.appsDrawerOpen; commit(); },
  'toggle-layout': () => { store.state.layout = store.state.layout === 'grid' ? 'list' : 'grid'; commit(); },
  'toggle-task': (el) => {
    const task = tasks().find((t) => t.id === el.dataset.id);
    if (task) { task.done = !task.done; commit(); }
  },
  'delete-task': (el) => { store.state.tasks[route.mode] = tasks().filter((t) => t.id !== el.dataset.id); commit(); },
  'clear-tasks': () => {
    if (!confirm('¿Borrar todas las tareas de este modo?')) return;
    store.state.tasks[route.mode] = [];
    commit();
    toast('Lista limpiada');
  },
  'open-app': (el) => launch(el.dataset.id),
  'open-event': () => (store.state.event.url ? openUrl(store.state.event.url) : editEvent()),
  'edit-event': editEvent,
  'edit-quote': editQuote,
  'edit-pomodoro': editPomodoro,
  'pomo-toggle': () => { pomo.toggle(); render(); paintTimer(); },
  'pomo-reset': () => { pomo.reset(); render(); paintTimer(); },
  'pomo-skip': () => { pomo.advance(false); render(); paintTimer(); },
  'toggle-app': (el) => {
    const list = store.state.modeApps[route.mode];
    const i = list.indexOf(el.dataset.id);
    if (i >= 0) list.splice(i, 1); else list.push(el.dataset.id);
    commit();
  },
  'move-app': (el) => {
    const list = store.state.modeApps[route.mode];
    const i = list.indexOf(el.dataset.id);
    const j = i + Number(el.dataset.dir);
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    commit();
  },
  'edit-app': (el) => editApp(el.dataset.id),
  'new-app': () => editApp(null),
  'test-night': () => fireNight(true),
  'dismiss-night': () => { banner.hidden = true; },
  relax: () => { banner.hidden = true; go(modeHash('relajacion')); toast(`${MODES.relajacion.name} activado`); },
  'ask-permission': async () => { await notify.requestPermission(); render(); },
  'export-ics': () => {
    download(new Blob([notify.buildIcs()], { type: 'text/calendar' }), 'modos-launcher-aviso.ics');
    toast('Abrí el archivo .ics para sumarlo a tu calendario');
  },
  'reset-all': () => {
    if (!confirm('Se borran tus apps, tareas, notas y ajustes. ¿Continuar?')) return;
    store.reset();
    // Restaurar de noche no debe disparar el aviso al instante.
    if (new Date() >= notify.atTime(store.state.night.time)) {
      store.state.night.lastShown = notify.dayKey();
      store.save();
    }
    banner.hidden = true;
    go('#/');
    toast('Valores del prototipo restaurados');
  },
};

document.addEventListener('click', (e) => {
  notify.unlockAudio();
  const el = e.target.closest('[data-action]');
  if (el && !el.disabled) ACTIONS[el.dataset.action]?.(el);
});

root.addEventListener('submit', (e) => {
  if (e.target.dataset.form !== 'task') return;
  e.preventDefault();
  const text = new FormData(e.target).get('text').trim();
  if (!text) return toast('Escribí la tarea primero');
  if (tasks().length >= MAX_TASKS) return toast('Máximo 3 tareas por sesión');
  tasks().push({ id: uid(), text, done: false });
  e.target.reset();
  commit();
  $('#taskInput')?.focus({ preventScroll: true });
});

// Las tareas se guardan mientras se escriben; no se re-renderiza para no perder el cursor.
root.addEventListener('input', (e) => {
  const id = e.target.dataset.task;
  const task = id && tasks().find((t) => t.id === id);
  if (task && e.target.value.trim()) { task.text = e.target.value; store.save(); }
});

root.addEventListener('change', (e) => {
  const { setting, task } = e.target.dataset;
  if (task && !e.target.value.trim()) return render(); // vacía: vuelve al texto anterior
  if (!setting) return;
  if (setting === 'night-enabled') store.state.night.enabled = e.target.checked;
  if (setting === 'night-time') {
    if (!e.target.value) return;
    store.state.night.time = e.target.value;
  }
  // Si la hora nueva ya pasó, se programa para mañana en lugar de disparar al instante.
  const passed = new Date() >= notify.atTime(store.state.night.time);
  store.state.night.lastShown = passed ? notify.dayKey() : '';
  store.save();
  if (setting === 'night-enabled') render();
  else $('#nightState').textContent = nightInfo();
});

window.addEventListener('hashchange', onRoute);
window.addEventListener('resize', () => {
  const pages = $('#pages');
  if (pages) pages.scrollLeft = route.page * pages.clientWidth;
});
window.addEventListener('storage', (e) => {
  if (e.key === store.STORAGE_KEY || e.key === null) { store.reload(); render(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) heartbeat(); });

/* ---------- Arranque ---------- */
initSheet();
if (!location.hash && store.state.activeMode) history.replaceState(null, '', modeHash(store.state.activeMode));
onRoute();
heartbeat();
setInterval(heartbeat, 500);
store.save();
if (!store.storageOk) toast('No se pueden guardar cambios en este navegador');
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
