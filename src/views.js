// Plantillas HTML. Todo texto del usuario pasa por esc().
import { MODES, MODE_IDS, MAX_TASKS } from './data.js';
import { state, allApps } from './store.js';
import { esc } from './ui.js';
import * as pomo from './pomodoro.js';
import { atTime } from './notify.js';

const dateLabel = () => {
  const s = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const iconBtn = (action, icon, label, cls = '', attrs = '') =>
  `<button type="button" class="icon-btn ${cls}" data-action="${action}" aria-label="${label}" title="${label}" ${attrs}><i class="ph ${icon}"></i></button>`;

export function selectorView() {
  return `
    <section class="selector fade-in">
      <h1 class="sr-only">Elegí un modo</h1>
      <div class="mode-list">
        ${MODE_IDS.map((id) => `
          <button type="button" class="mode-card theme-${id}" data-action="select-mode" data-mode="${id}">
            <span class="mode-card-top">
              <span class="icon-box"><i class="${MODES[id].icon}"></i></span>
              <span class="badge mono">${state.modeApps[id].length} apps</span>
            </span>
            <span class="mode-name">${MODES[id].name}</span>
          </button>`).join('')}
      </div>
      ${iconBtn('open-config', 'ph-sliders-horizontal', 'Configurar aplicaciones y ajustes', 'ghost')}
    </section>`;
}

export function eventStatus(now = new Date()) {
  const start = atTime(state.event.start, now);
  let end = atTime(state.event.end, now);
  if (end <= start) end = new Date(end.getTime() + 864e5);
  if (now >= end) return 'Terminado';
  if (now >= start) return 'En curso';
  const min = Math.ceil((start - now) / 60000);
  return min < 60 ? `En ${min} min` : `En ${Math.floor(min / 60)} h ${min % 60} min`;
}

function widget(mode) {
  if (mode === 'trabajo') {
    const e = state.event;
    return `
      <article class="card">
        <div class="card-head">
          <span class="eyebrow accent">Próximo evento</span>
          <span class="card-tools">
            <span class="badge mono" id="eventStatus">${eventStatus()}</span>
            ${iconBtn('edit-event', 'ph-pencil-simple', 'Editar evento', 'small')}
          </span>
        </div>
        <p class="event-title">${esc(e.title)}</p>
        <button type="button" class="link-btn mono" data-action="open-event">${esc(e.place)} · ${e.start} – ${e.end}</button>
      </article>`;
  }
  if (mode === 'estudio') {
    const p = state.pomodoro;
    return `
      <article class="card pomodoro" id="pomodoroCard">
        <div class="card-head">
          <span class="eyebrow accent">Temporizador Pomodoro</span>
          ${iconBtn('edit-pomodoro', 'ph-faders', 'Ajustar duraciones', 'small')}
        </div>
        <p class="phase">${pomo.PHASES[p.phase]} · ${p.completed % pomo.FOCUS_PER_CYCLE}/${pomo.FOCUS_PER_CYCLE} del ciclo · ${p.completed} en total</p>
        <div class="pomo-row">
          <div class="timer mono" id="pomodoroDisplay" role="timer">${pomo.format(pomo.remaining())}</div>
          <div class="card-tools">
            <button type="button" class="round primary" data-action="pomo-toggle" aria-label="${p.running ? 'Pausar' : 'Iniciar'}" title="${p.running ? 'Pausar' : 'Iniciar'}"><i class="ph-fill ${p.running ? 'ph-pause' : 'ph-play'}"></i></button>
            ${iconBtn('pomo-reset', 'ph-arrow-counter-clockwise', 'Reiniciar fase', 'soft')}
            ${iconBtn('pomo-skip', 'ph-skip-forward', 'Saltar a la siguiente fase', 'soft')}
          </div>
        </div>
        <progress id="pomodoroProgress" max="${pomo.duration()}" value="${pomo.duration() - pomo.remaining()}" aria-label="Avance de la fase"></progress>
      </article>`;
  }
  return `
    <article class="card">
      <div class="card-head">
        <span class="eyebrow accent"><i class="ph-duotone ph-sparkle"></i> Recordatorio nocturno</span>
        ${iconBtn('edit-quote', 'ph-pencil-simple', 'Editar recordatorio', 'small')}
      </div>
      <p class="quote">"${esc(state.quote)}"</p>
    </article>`;
}

function focusCard(mode) {
  const tasks = state.tasks[mode];
  const open = state.focusExpanded;
  return `
    <article class="card">
      <div class="card-head">
        <button type="button" class="collapse" data-action="toggle-focus" aria-expanded="${open}">
          <i class="ph-duotone ph-target accent"></i>
          <span class="eyebrow">Foco de ahora</span>
          <span class="badge mono">${tasks.filter((t) => t.done).length}/${tasks.length}</span>
        </button>
        <span class="card-tools">
          ${tasks.length && open ? '<button type="button" class="link-btn" data-action="clear-tasks">Limpiar</button>' : ''}
          ${iconBtn('toggle-focus', open ? 'ph-caret-up' : 'ph-caret-down', open ? 'Contraer foco' : 'Expandir foco', 'small')}
        </span>
      </div>
      ${open ? `
        <ul class="tasks">
          ${tasks.map((t) => `
            <li class="${t.done ? 'done' : ''}">
              <button type="button" class="check ${t.done ? 'on' : ''}" data-action="toggle-task" data-id="${t.id}" role="checkbox" aria-checked="${t.done}" aria-label="${esc(t.text)}">${t.done ? '<i class="ph-bold ph-check"></i>' : ''}</button>
              <input class="task-text" data-task="${t.id}" value="${esc(t.text)}" maxlength="40" aria-label="Editar tarea">
              ${iconBtn('delete-task', 'ph-trash', 'Eliminar tarea', 'small', `data-id="${t.id}"`)}
            </li>`).join('')}
        </ul>
        ${tasks.length >= MAX_TASKS
          ? '<p class="hint"><em>Límite de 3 tareas alcanzado. Completá o borrá una para agregar otra.</em></p>'
          : `<form class="add-task" data-form="task">
               <input name="text" id="taskInput" maxlength="40" placeholder="Anotar lo importante..." aria-label="Nueva tarea" autocomplete="off">
               <button class="icon-btn soft" aria-label="Agregar" title="Agregar"><i class="ph ph-plus"></i></button>
             </form>`}` : ''}
    </article>`;
}

function appsCard(mode) {
  const byId = new Map(allApps().map((a) => [a.id, a]));
  const apps = state.modeApps[mode].map((id) => byId.get(id)).filter(Boolean);
  const open = state.appsDrawerOpen;
  const list = state.layout === 'list';
  return `
    <article class="card">
      <div class="card-head">
        <button type="button" class="collapse" data-action="toggle-drawer" aria-expanded="${open}">
          <span class="icon-box mini"><i class="ph-duotone ph-squares-four"></i></span>
          <span class="eyebrow">Apps de ${MODES[mode].shortName}</span>
          <span class="badge mono">${apps.length}</span>
        </button>
        <span class="card-tools">
          ${open ? `<button type="button" class="chip" data-action="toggle-layout"><i class="ph ${list ? 'ph-squares-four' : 'ph-list'}"></i> ${list ? 'Grilla' : 'Lista'}</button>` : ''}
          ${iconBtn('toggle-drawer', open ? 'ph-caret-up' : 'ph-caret-down', open ? 'Contraer apps' : 'Expandir apps', 'small')}
        </span>
      </div>
      ${!open ? '<p class="hint"><em>Panel contraído. Tocá la flecha para ver tus apps.</em></p>'
        : !apps.length ? '<p class="hint center">No hay apps asignadas a este modo.<br>Usá el engranaje para agregar.</p>'
        : `<div class="apps ${list ? 'list' : 'grid'}">
            ${apps.map((a) => `
              <button type="button" class="app-btn" data-action="open-app" data-id="${a.id}">
                <span class="icon-box"><i class="${a.icon}"></i></span>
                <span class="app-name">${esc(a.name)}</span>
                ${list ? '<i class="ph ph-caret-right chevron"></i>' : ''}
              </button>`).join('')}
          </div>`}
    </article>`;
}

export function homeView(mode, page, nightInfo) {
  const m = MODES[mode];
  return `
    <section class="home fade-in">
      <header class="topbar">
        <button type="button" class="pill" data-action="go-selector" title="Cambiar modo">
          <i class="ph ph-caret-left"></i><i class="${m.icon}"></i><span>${m.shortName}</span>
        </button>
        <span class="card-tools">
          ${iconBtn('test-night', 'ph-bell', 'Probar aviso nocturno', 'surface')}
          ${iconBtn('open-config', 'ph-gear-six', 'Configurar apps y ajustes', 'surface')}
        </span>
      </header>
      <div class="title">
        <h1>${m.name}</h1>
        <p><span id="today">${dateLabel()}</span></p>
        <button type="button" class="link-btn night-state" data-action="open-settings" id="nightState">${nightInfo}</button>
      </div>
      <div class="pages" id="pages" tabindex="0" aria-label="Hojas del modo: foco y apps">
        <div class="page" id="page0">${widget(mode)}${focusCard(mode)}</div>
        <div class="page" id="page1">${appsCard(mode)}</div>
      </div>
      <nav class="dots" aria-label="Cambiar de hoja">
        ${['Foco', 'Apps'].map((label, i) => `
          <button type="button" class="dot ${page === i ? 'on' : ''}" data-action="go-page" data-page="${i}" aria-label="Hoja ${i + 1}: ${label}" title="Hoja ${i + 1}: ${label}" ${page === i ? 'aria-current="page"' : ''}></button>`).join('')}
      </nav>
    </section>`;
}

export function configView(tab, nightInfo, permission) {
  const assigned = state.modeApps[tab];
  const apps = allApps();
  const ordered = [...assigned.map((id) => apps.find((a) => a.id === id)).filter(Boolean), ...apps.filter((a) => !assigned.includes(a.id))];
  const n = state.night;
  const perm = { granted: 'activadas', denied: 'bloqueadas en el navegador', default: 'sin permiso todavía', unsupported: 'no disponibles (se usa el aviso dentro de la app)' }[permission];
  return `
    <section class="config fade-in">
      <header class="topbar">
        <div>
          <h1 class="config-title">Configurar modos</h1>
          <p class="hint">Elegí qué apps aparecen en cada modo</p>
        </div>
        ${iconBtn('config-done', 'ph-check', 'Listo', 'surface')}
      </header>
      <div class="tabs card" role="tablist">
        ${MODE_IDS.map((id) => `<button type="button" role="tab" aria-selected="${id === tab}" data-action="config-tab" data-mode="${id}">${MODES[id].shortName}</button>`).join('')}
      </div>
      <ul class="config-list">
        ${ordered.map((a) => {
          const on = assigned.includes(a.id);
          const i = assigned.indexOf(a.id);
          return `
            <li class="card config-item">
              <button type="button" class="config-toggle" data-action="toggle-app" data-id="${a.id}" role="switch" aria-checked="${on}">
                <span class="icon-box mini"><i class="${a.icon}"></i></span>
                <span class="app-name">${esc(a.name)}</span>
                <span class="check ${on ? 'on' : ''}">${on ? '<i class="ph-bold ph-check"></i>' : ''}</span>
              </button>
              ${on ? `
                ${iconBtn('move-app', 'ph-arrow-up', 'Subir', 'small', `data-id="${a.id}" data-dir="-1" ${i === 0 ? 'disabled' : ''}`)}
                ${iconBtn('move-app', 'ph-arrow-down', 'Bajar', 'small', `data-id="${a.id}" data-dir="1" ${i === assigned.length - 1 ? 'disabled' : ''}`)}` : ''}
              ${iconBtn('edit-app', 'ph-pencil-simple', 'Editar app', 'small', `data-id="${a.id}"`)}
            </li>`;
        }).join('')}
      </ul>
      <button type="button" class="btn" data-action="new-app"><i class="ph ph-plus"></i> Agregar app o enlace</button>

      <article class="card settings" id="settings">
        <h2 class="eyebrow accent">Aviso nocturno</h2>
        <label class="line"><span>Activado</span><input type="checkbox" data-setting="night-enabled" ${n.enabled ? 'checked' : ''}></label>
        <label class="line"><span>Hora</span><input type="time" data-setting="night-time" value="${n.time}" required></label>
        <p class="hint" id="nightState">${nightInfo}</p>
        <p class="hint">Notificaciones del sistema: ${perm}. El aviso programado funciona con la app abierta; si la abrís más tarde ese día, aparece al entrar.</p>
        <div class="row wrap">
          ${permission === 'default' ? '<button type="button" class="btn" data-action="ask-permission">Permitir notificaciones</button>' : ''}
          <button type="button" class="btn" data-action="test-night"><i class="ph ph-bell"></i> Probar ahora</button>
          <button type="button" class="btn" data-action="export-ics"><i class="ph ph-calendar-plus"></i> Agregar al calendario</button>
        </div>
      </article>

      <article class="card settings">
        <h2 class="eyebrow accent">Datos</h2>
        <p class="hint">Todo se guarda solo en este navegador.</p>
        <div class="row wrap">
          <button type="button" class="btn" data-action="edit-pomodoro"><i class="ph ph-faders"></i> Pomodoro</button>
          <button type="button" class="btn danger" data-action="reset-all"><i class="ph ph-arrow-counter-clockwise"></i> Restaurar valores del prototipo</button>
        </div>
      </article>
    </section>`;
}
