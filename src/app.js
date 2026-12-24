// --- CATÁLOGO DE APPS (Phosphor Icons) ---
const ALL_APPS = [
    { id: 'gmail', name: 'Gmail', icon: 'ph-duotone ph-envelope-simple', category: 'Trabajo' },
    { id: 'calendar', name: 'Calendar', icon: 'ph-duotone ph-calendar-blank', category: 'Trabajo' },
    { id: 'drive', name: 'Google Drive', icon: 'ph-duotone ph-hard-drives', category: 'Productividad' },
    { id: 'sheets', name: 'Sheets', icon: 'ph-duotone ph-table', category: 'Trabajo' },
    { id: 'wabiz', name: 'WA Business', icon: 'ph-duotone ph-whatsapp-logo', category: 'Trabajo' },
    { id: 'metronomo', name: 'Reloj / Foco', icon: 'ph-duotone ph-timer', category: 'Utilidades' },
    { id: 'notas', name: 'Notas', icon: 'ph-duotone ph-note-pencil', category: 'Productividad' },
    { id: 'pomodoro', name: 'Pomodoro', icon: 'ph-duotone ph-clock', category: 'Estudio', isPomodoro: true },
    { id: 'pdf', name: 'PDF Reader', icon: 'ph-duotone ph-book-open', category: 'Estudio' },
    { id: 'diccionario', name: 'Diccionario', icon: 'ph-duotone ph-translate', category: 'Estudio' },
    { id: 'grabadora', name: 'Grabadora', icon: 'ph-duotone ph-microphone', category: 'Estudio' },
    { id: 'spotify', name: 'Spotify', icon: 'ph-duotone ph-spotify-logo', category: 'Ocio' },
    { id: 'crunchyroll', name: 'Crunchyroll', icon: 'ph-duotone ph-television-simple', category: 'Ocio' },
    { id: 'youtube', name: 'YouTube', icon: 'ph-duotone ph-youtube-logo', category: 'Ocio' },
    { id: 'libros', name: 'Lectura', icon: 'ph-duotone ph-bookmark-simple', category: 'Ocio' },
    { id: 'meditacion', name: 'Meditación', icon: 'ph-duotone ph-wind', category: 'Bienestar' },
    { id: 'retro', name: 'Juegos Retro', icon: 'ph-duotone ph-game-controller', category: 'Ocio' },
    { id: 'camara', name: 'Cámara', icon: 'ph-duotone ph-camera', category: 'Sistema' },
    { id: 'ajustes', name: 'Ajustes', icon: 'ph-duotone ph-gear-six', category: 'Sistema' }
];

// --- DEFINICIÓN DE MODOS (JAPANDI NOCTURNO / GRAFITO CÁLIDO) ---
const MODES = {
    trabajo: {
        id: 'trabajo',
        name: 'Modo Trabajo',
        shortName: 'Trabajo',
        icon: 'ph-duotone ph-briefcase',
        themeClass: 'theme-trabajo',
        cardClass: 'card-trabajo',
        isLight: false,
        iconBoxClass: 'bg-[#7d97b0]/15 text-[#9eb4c9]',
        badgeClass: 'bg-[#7d97b0]/15 text-[#b5c6d6] font-mono-num',
        pillClass: 'bg-[#1d2026]/90 text-[#b5c6d6] border border-[#7d97b0]/25',
        accentBtnClass: 'bg-[#7d97b0] text-[#111317] hover:bg-[#94adc4]',
        checkClass: 'bg-[#8fa6bc] border-[#8fa6bc] text-[#111317]',
        borderSubtle: 'border-[#cbc6bc]/12',
        accentText: 'text-[#9eb4c9]',
        defaultApps: ['gmail', 'calendar', 'drive', 'sheets', 'wabiz', 'metronomo', 'notas']
    },
    estudio: {
        id: 'estudio',
        name: 'Modo Estudio',
        shortName: 'Estudio',
        icon: 'ph-duotone ph-graduation-cap',
        themeClass: 'theme-estudio',
        cardClass: 'card-estudio',
        isLight: false,
        iconBoxClass: 'bg-[#8aa38c]/15 text-[#a3baa5]',
        badgeClass: 'bg-[#8aa38c]/15 text-[#b7cab8] font-mono-num',
        pillClass: 'bg-[#1c211e]/90 text-[#b7cab8] border border-[#8aa38c]/25',
        accentBtnClass: 'bg-[#8aa38c] text-[#111412] hover:bg-[#9db59f]',
        checkClass: 'bg-[#94ad96] border-[#94ad96] text-[#111412]',
        borderSubtle: 'border-[#c4ccc2]/12',
        accentText: 'text-[#a3baa5]',
        defaultApps: ['pomodoro', 'pdf', 'drive', 'diccionario', 'notas', 'grabadora']
    },
    relajacion: {
        id: 'relajacion',
        name: 'Modo Relajación',
        shortName: 'Relajación',
        icon: 'ph-duotone ph-moon',
        themeClass: 'theme-relajacion',
        cardClass: 'card-relajacion',
        isLight: false,
        iconBoxClass: 'bg-[#d4a373]/15 text-[#deb387]',
        badgeClass: 'bg-[#d4a373]/15 text-[#e6c49e] font-mono-num',
        pillClass: 'bg-[#241e19]/90 text-[#e6c49e] border border-[#d4a373]/25',
        accentBtnClass: 'bg-[#d4a373] text-[#161310] hover:bg-[#e0b489]',
        checkClass: 'bg-[#d4a373] border-[#d4a373] text-[#161310]',
        borderSubtle: 'border-[#d6c7b2]/13',
        accentText: 'text-[#deb387]',
        defaultApps: ['spotify', 'crunchyroll', 'youtube', 'libros', 'meditacion', 'retro']
    }
};

// --- ESTADO GLOBAL ---
let state = {
    view: 'selector',
    activeMode: null,
    activePage: 0,
    appsDrawerOpen: true,
    layout: 'grid',
    configModeTab: 'trabajo',
    focusExpanded: true,
    modeApps: {
        trabajo: [...MODES.trabajo.defaultApps],
        estudio: [...MODES.estudio.defaultApps],
        relajacion: [...MODES.relajacion.defaultApps]
    },
    sessionTasks: {
        trabajo: [
            { id: 1, text: 'Responder correos urgentes', done: false },
            { id: 2, text: 'Preparar resumen semanal', done: true }
        ],
        estudio: [
            { id: 3, text: 'Leer capítulo 4 del PDF', done: false }
        ],
        relajacion: []
    },
    pomodoro: {
        seconds: 25 * 60,
        running: false,
        intervalId: null
    }
};

// --- FUNCIONES AUXILIARES ---
function getFormattedDate() {
    const now = new Date();
    const str = now.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function updateClock() {
    const el = document.getElementById('statusTime');
    if (el) el.textContent = '11:19';
}

let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = 'absolute bottom-14 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-medium shadow-xl pointer-events-none transition-all duration-300 z-50 whitespace-nowrap opacity-100 bg-[#eceae4] text-[#141519]';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100');
        toast.classList.add('opacity-0');
    }, 2200);
}

// --- NOTIFICACIÓN 22:00 ---
function triggerNightNotification() {
    const banner = document.getElementById('nightNotification');
    if (!banner) return;
    banner.classList.remove('-translate-y-48', 'opacity-0', 'pointer-events-none');
    banner.classList.add('translate-y-0', 'opacity-100', 'pointer-events-auto');
}

function dismissNightNotification() {
    const banner = document.getElementById('nightNotification');
    if (!banner) return;
    banner.classList.remove('translate-y-0', 'opacity-100', 'pointer-events-auto');
    banner.classList.add('-translate-y-48', 'opacity-0', 'pointer-events-none');
}

function switchToRelaxFromNotification() {
    dismissNightNotification();
    selectMode('relajacion');
    showToast('Modo Relajación activado');
}

// --- NAVEGACIÓN ---
function goHomeSelector() {
    state.view = 'selector';
    render();
}

function selectMode(modeId) {
    state.activeMode = modeId;
    state.activePage = 0;
    state.view = 'home';
    render();
}

function openConfig(modeId = null) {
    state.configModeTab = modeId || state.activeMode || 'trabajo';
    state.view = 'config';
    render();
}

function setHomePage(pageIndex) {
    state.activePage = pageIndex === 1 ? 1 : 0;
    const track = document.getElementById('pagesTrack');
    if (track) {
        track.style.transform = `translateX(-${state.activePage * 50}%)`;
    }
    const dot0 = document.getElementById('pageDot0');
    const dot1 = document.getElementById('pageDot1');
    if (dot0 && dot1) {
        dot0.className = `${state.activePage === 0 ? 'w-5 h-1.5 opacity-85' : 'w-1.5 h-1.5 opacity-25 hover:opacity-55'} rounded-full bg-[#eceae4] transition-all cursor-pointer`;
        dot1.className = `${state.activePage === 1 ? 'w-5 h-1.5 opacity-85' : 'w-1.5 h-1.5 opacity-25 hover:opacity-55'} rounded-full bg-[#eceae4] transition-all cursor-pointer`;
    }
}

function toggleAppsDrawer() {
    state.appsDrawerOpen = !state.appsDrawerOpen;
    render();
}

function toggleLayout() {
    state.layout = state.layout === 'grid' ? 'list' : 'grid';
    render();
}

function openApp(appId) {
    const app = ALL_APPS.find(a => a.id === appId);
    if (!app) return;
    if (app.isPomodoro && state.view === 'home' && state.activeMode === 'estudio') {
        togglePomodoro();
        return;
    }
    showToast(`Abriendo ${app.name}...`);
}

// --- LISTA "FOCO DE AHORA" ---
function toggleFocusCard() {
    state.focusExpanded = !state.focusExpanded;
    render();
}

function addSessionTask(event) {
    event.preventDefault();
    if (!state.activeMode) return;
    const input = document.getElementById('sessionTaskInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    const tasks = state.sessionTasks[state.activeMode];
    if (tasks.length >= 3) {
        showToast('Máximo 3 tareas por sesión');
        return;
    }
    tasks.push({ id: Date.now(), text, done: false });
    input.value = '';
    render();
}

function toggleSessionTask(taskId) {
    if (!state.activeMode) return;
    const task = state.sessionTasks[state.activeMode].find(t => t.id === taskId);
    if (task) {
        task.done = !task.done;
        render();
    }
}

function deleteSessionTask(taskId) {
    if (!state.activeMode) return;
    state.sessionTasks[state.activeMode] = state.sessionTasks[state.activeMode].filter(t => t.id !== taskId);
    render();
}

function clearSessionTasks() {
    if (!state.activeMode) return;
    state.sessionTasks[state.activeMode] = [];
    showToast('Lista limpiada');
    render();
}

// --- POMODORO (MODO ESTUDIO) ---
function formatPomodoro(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function togglePomodoro() {
    if (state.pomodoro.running) {
        clearInterval(state.pomodoro.intervalId);
        state.pomodoro.running = false;
        state.pomodoro.intervalId = null;
    } else {
        state.pomodoro.running = true;
        state.pomodoro.intervalId = setInterval(() => {
            if (state.pomodoro.seconds > 0) {
                state.pomodoro.seconds--;
                const el = document.getElementById('pomodoroDisplay');
                if (el) el.textContent = formatPomodoro(state.pomodoro.seconds);
            } else {
                clearInterval(state.pomodoro.intervalId);
                state.pomodoro.running = false;
                state.pomodoro.intervalId = null;
                showToast('¡Pomodoro completado!');
                render();
            }
        }, 1000);
    }
    render();
}

function resetPomodoro() {
    clearInterval(state.pomodoro.intervalId);
    state.pomodoro.running = false;
    state.pomodoro.intervalId = null;
    state.pomodoro.seconds = 25 * 60;
    render();
}

// --- CONFIGURACIÓN DE APPS ---
function toggleAppInMode(modeId, appId) {
    const list = state.modeApps[modeId];
    const idx = list.indexOf(appId);
    if (idx > -1) {
        list.splice(idx, 1);
    } else {
        list.push(appId);
    }
    render();
}

// --- SWIPE HORIZONTAL (TOUCH + MOUSE DRAG) ---
let swipeStartX = 0;
let swipeCurrentX = 0;
let isSwiping = false;

function initSwipeHandlers() {
    const viewport = document.getElementById('pagesViewport');
    if (!viewport) return;

    const onStart = (x) => {
        isSwiping = true;
        swipeStartX = x;
        swipeCurrentX = x;
    };
    const onMove = (x) => {
        if (!isSwiping) return;
        swipeCurrentX = x;
    };
    const onEnd = () => {
        if (!isSwiping) return;
        const delta = swipeCurrentX - swipeStartX;
        isSwiping = false;
        if (delta < -45 && state.activePage === 0) {
            setHomePage(1);
        } else if (delta > 45 && state.activePage === 1) {
            setHomePage(0);
        }
    };

    viewport.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
    viewport.addEventListener('touchend', onEnd);

    viewport.addEventListener('mousedown', (e) => {
        if (e.target.closest('button, input, form')) return;
        onStart(e.clientX);
    });
    viewport.addEventListener('mousemove', (e) => onMove(e.clientX));
    viewport.addEventListener('mouseup', onEnd);
    viewport.addEventListener('mouseleave', () => { isSwiping = false; });
}

// --- RENDER PRINCIPAL ---
function render() {
    const screen = document.getElementById('phoneScreen');
    const content = document.getElementById('screenContent');

    screen.className = 'phone-screen';

    if (state.view === 'selector') {
        screen.classList.add('theme-selector');
        content.innerHTML = renderSelectorView();
    } else if (state.view === 'home') {
        const mode = MODES[state.activeMode];
        screen.classList.add(mode.themeClass);
        content.innerHTML = renderHomeView(mode);
    } else if (state.view === 'config') {
        const mode = MODES[state.activeMode || 'trabajo'];
        screen.classList.add(mode.themeClass);
        content.innerHTML = renderConfigView(mode);
    }

    updateClock();
    if (state.view === 'home') {
        initSwipeHandlers();
    }
}

// 1. Pantalla de Selección de Modo (SIN descripciones, solo icono, badge y nombre)
function renderSelectorView() {
    return `
        <div class="w-full flex-1 flex flex-col justify-center items-center fade-in-up">
            <div class="flex flex-col gap-3 w-full">
                <!-- Modo Trabajo -->
                <button onclick="selectMode('trabajo')" class="group text-left p-4 rounded-2xl border-0 bg-[#1d2026]/85 hover:bg-[#23272f]/90 transition-all active:scale-[0.98] shadow-lg w-full">
                    <div class="flex items-center justify-between">
                        <div class="w-9 h-9 rounded-xl bg-[#7d97b0]/15 text-[#9eb4c9] flex items-center justify-center group-hover:scale-105 transition-transform">
                            <i class="ph-duotone ph-briefcase text-lg"></i>
                        </div>
                        <span class="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#7d97b0]/15 text-[#b5c6d6] font-mono-num">
                            ${state.modeApps.trabajo.length} apps
                        </span>
                    </div>
                    <h2 class="text-[15px] font-semibold text-[#eceae4] mt-3 tracking-tight">Modo Trabajo</h2>
                </button>

                <!-- Modo Estudio -->
                <button onclick="selectMode('estudio')" class="group text-left p-4 rounded-2xl border-0 bg-[#1c211e]/85 hover:bg-[#222924]/90 transition-all active:scale-[0.98] shadow-lg w-full">
                    <div class="flex items-center justify-between">
                        <div class="w-9 h-9 rounded-xl bg-[#8aa38c]/15 text-[#a3baa5] flex items-center justify-center group-hover:scale-105 transition-transform">
                            <i class="ph-duotone ph-graduation-cap text-lg"></i>
                        </div>
                        <span class="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#8aa38c]/15 text-[#b7cab8] font-mono-num">
                            ${state.modeApps.estudio.length} apps
                        </span>
                    </div>
                    <h2 class="text-[15px] font-semibold text-[#e8ece9] mt-3 tracking-tight">Modo Estudio</h2>
                </button>

                <!-- Modo Relajación -->
                <button onclick="selectMode('relajacion')" class="group text-left p-4 rounded-2xl border-0 bg-[#241e19]/85 hover:bg-[#2c241d]/90 transition-all active:scale-[0.98] shadow-lg w-full">
                    <div class="flex items-center justify-between">
                        <div class="w-9 h-9 rounded-xl bg-[#d4a373]/15 text-[#deb387] flex items-center justify-center group-hover:scale-105 transition-transform">
                            <i class="ph-duotone ph-moon text-lg"></i>
                        </div>
                        <span class="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#d4a373]/15 text-[#e6c49e] font-mono-num">
                            ${state.modeApps.relajacion.length} apps
                        </span>
                    </div>
                    <h2 class="text-[15px] font-semibold text-[#f2ebe1] mt-3 tracking-tight">Modo Relajación</h2>
                </button>

                <div class="text-center pt-2">
                    <button onclick="openConfig('trabajo')" title="Configurar aplicaciones por modo" aria-label="Configurar aplicaciones por modo" class="inline-flex items-center justify-center p-2 rounded-full text-[#a8a298] hover:text-[#eceae4] transition-colors">
                        <i class="ph ph-sliders-horizontal text-base"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// 2. Pantalla del Modo Activo (2 Hojas Deslizables)
function renderHomeView(mode) {
    const apps = state.modeApps[mode.id]
        .map(id => ALL_APPS.find(a => a.id === id))
        .filter(Boolean);

    // Widget contextual por modo
    let widgetHtml = '';
    if (mode.id === 'trabajo') {
        widgetHtml = `
            <div class="p-4 rounded-2xl ${mode.cardClass} mb-4">
                <div class="flex items-center justify-between mb-1.5">
                    <span class="text-[10px] uppercase tracking-widest font-semibold text-[#9eb4c9]">Próximo evento</span>
                    <span class="text-[10px] px-2 py-0.5 rounded-full bg-[#7d97b0]/15 text-[#b5c6d6] font-medium font-mono-num">En 20 min</span>
                </div>
                <p class="text-sm font-semibold text-[#eceae4] tracking-tight">Reunión de seguimiento semanal</p>
                <p class="text-[11px] text-[#a8a59e] mt-1 font-mono-num">Google Meet · 11:25 – 12:00</p>
            </div>
        `;
    } else if (mode.id === 'estudio') {
        widgetHtml = `
            <div class="p-4 rounded-2xl ${mode.cardClass} mb-4">
                <div class="flex items-center justify-between">
                    <div>
                        <span class="text-[10px] uppercase tracking-widest text-[#a3baa5] font-semibold">Temporizador Pomodoro</span>
                        <div id="pomodoroDisplay" class="text-3xl font-medium tracking-tight mt-0.5 font-mono-num text-[#e8ece9]">
                            ${formatPomodoro(state.pomodoro.seconds)}
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="togglePomodoro()" class="w-10 h-10 rounded-full ${mode.accentBtnClass} flex items-center justify-center shadow-sm active:scale-95 transition">
                            <i class="ph-fill ${state.pomodoro.running ? 'ph-pause' : 'ph-play'} text-base"></i>
                        </button>
                        <button onclick="resetPomodoro()" class="w-9 h-9 rounded-full bg-[#8aa38c]/15 text-[#d7e2d8] flex items-center justify-center hover:bg-[#8aa38c]/25 transition" title="Reiniciar">
                            <i class="ph ph-arrow-counter-clockwise text-sm"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    } else {
        widgetHtml = `
            <div class="p-4 rounded-2xl ${mode.cardClass} mb-4">
                <div class="flex items-center gap-1.5 text-[#deb387] mb-1.5">
                    <i class="ph-duotone ph-sparkle text-sm"></i>
                    <span class="text-[10px] uppercase tracking-widest font-semibold">Recordatorio nocturno</span>
                </div>
                <p class="text-[13px] font-normal leading-relaxed text-[#f2ebe1]/90">
                    "No tienes que resolver todo hoy. Desconectar también es avanzar."
                </p>
            </div>
        `;
    }

    // Render de apps en la Hoja 2
    let appsHtml = '';
    if (apps.length === 0) {
        appsHtml = `
            <div class="text-center py-6 opacity-60 text-xs">
                No hay apps asignadas a este modo.<br>Usá el engranaje para agregar.
            </div>
        `;
    } else if (state.layout === 'grid') {
        appsHtml = `
            <div class="grid grid-cols-3 gap-2.5">
                ${apps.map(app => `
                    <button onclick="openApp('${app.id}')" class="flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition hover:scale-[1.03] active:scale-95 bg-white/[0.03] hover:bg-white/[0.07]">
                        <div class="w-10 h-10 rounded-xl flex items-center justify-center ${mode.iconBoxClass}">
                            <i class="${app.icon} text-xl"></i>
                        </div>
                        <span class="text-[11px] font-medium text-center leading-tight line-clamp-1">${app.name}</span>
                    </button>
                `).join('')}
            </div>
        `;
    } else {
        appsHtml = `
            <div class="flex flex-col gap-1.5">
                ${apps.map(app => `
                    <button onclick="openApp('${app.id}')" class="flex items-center justify-between px-3 py-2.5 rounded-xl transition hover:translate-x-0.5 active:scale-[0.99] text-left bg-white/[0.03] hover:bg-white/[0.07]">
                        <span class="flex items-center gap-2.5">
                            <span class="w-7 h-7 rounded-lg flex items-center justify-center ${mode.iconBoxClass}">
                                <i class="${app.icon} text-base"></i>
                            </span>
                            <span class="text-xs font-medium">${app.name}</span>
                        </span>
                        <i class="ph ph-caret-right text-xs opacity-45"></i>
                    </button>
                `).join('')}
            </div>
        `;
    }

    return `
        <div class="flex flex-col h-full fade-in-up select-none">
            <!-- Encabezado del modo -->
            <div class="flex items-center justify-between gap-2 mb-4 pt-1 shrink-0">
                <button onclick="goHomeSelector()" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition hover:opacity-90 active:scale-95 ${mode.pillClass}" title="Cambiar modo">
                    <i class="ph ph-caret-left text-xs"></i>
                    <i class="${mode.icon} text-sm"></i>
                    <span>${mode.shortName}</span>
                </button>
                <div class="flex items-center gap-1.5">
                    <button onclick="triggerNightNotification()" class="w-8 h-8 rounded-full flex items-center justify-center ${mode.cardClass} opacity-80 hover:opacity-100 transition" title="Simular notificación 22:00">
                        <i class="ph ph-bell text-sm"></i>
                    </button>
                    <button onclick="openConfig('${mode.id}')" class="w-8 h-8 rounded-full flex items-center justify-center ${mode.cardClass} opacity-80 hover:opacity-100 transition" title="Configurar apps del modo">
                        <i class="ph ph-gear-six text-sm"></i>
                    </button>
                </div>
            </div>

            <!-- Fecha y título mínimo -->
            <div class="mb-4 shrink-0">
                <h1 class="text-xl font-semibold tracking-tight leading-tight">${mode.name}</h1>
                <p class="text-xs opacity-60 mt-0.5">${getFormattedDate()}</p>
            </div>

            <!-- DOS HOJAS HORIZONTALES DESLIZABLES -->
            <div id="pagesViewport" class="pages-viewport">
                <div id="pagesTrack" class="pages-track" style="transform: translateX(-${state.activePage * 50}%);">
                    
                    <!-- HOJA 1: Principal -->
                    <div class="page-slide no-scrollbar flex flex-col">
                        ${widgetHtml}
                        ${renderFocusCard(mode)}
                    </div>

                    <!-- HOJA 2: Apps del modo -->
                    <div class="page-slide no-scrollbar flex flex-col">
                        <div class="rounded-2xl ${mode.cardClass} p-3.5">
                            <div class="flex items-center justify-between gap-2">
                                <button onclick="toggleAppsDrawer()" class="flex items-center gap-2 flex-1 text-left">
                                    <span class="w-7 h-7 rounded-lg flex items-center justify-center ${mode.iconBoxClass}">
                                        <i class="ph-duotone ph-squares-four text-base"></i>
                                    </span>
                                    <span class="text-[11px] font-semibold uppercase tracking-widest opacity-90">
                                        Apps de ${mode.shortName}
                                    </span>
                                    <span class="text-[10px] px-1.5 py-0.5 rounded-full ${mode.badgeClass}">
                                        ${apps.length}
                                    </span>
                                </button>
                                <div class="flex items-center gap-1">
                                    ${state.appsDrawerOpen ? `
                                        <button onclick="toggleLayout()" class="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg bg-white/[0.06] opacity-85 hover:opacity-100 transition" title="Cambiar vista">
                                            <i class="ph ${state.layout === 'grid' ? 'ph-list' : 'ph-squares-four'} text-xs"></i>
                                            ${state.layout === 'grid' ? 'Lista' : 'Grilla'}
                                        </button>
                                    ` : ''}
                                    <button onclick="toggleAppsDrawer()" class="p-1 rounded-lg opacity-70 hover:opacity-100 transition" title="Expandir o contraer">
                                        <i class="ph ${state.appsDrawerOpen ? 'ph-caret-up' : 'ph-caret-down'} text-sm"></i>
                                    </button>
                                </div>
                            </div>

                            ${state.appsDrawerOpen ? `
                                <div class="mt-3 pt-3 border-t ${mode.borderSubtle}">
                                    ${appsHtml}
                                </div>
                            ` : `
                                <p class="text-[11px] opacity-55 mt-2 italic">
                                    Panel contraído. Tocá la flecha para ver tus apps.
                                </p>
                            `}
                        </div>
                    </div>

                </div>
            </div>

            <!-- Puntitos minimalistas -->
            <div class="flex items-center justify-center gap-2 pt-3 pb-1 shrink-0">
                <button id="pageDot0" onclick="setHomePage(0)" title="Hoja 1: Foco" class="${state.activePage === 0 ? 'w-5 h-1.5 opacity-85' : 'w-1.5 h-1.5 opacity-25 hover:opacity-55'} rounded-full bg-[#eceae4] transition-all cursor-pointer"></button>
                <button id="pageDot1" onclick="setHomePage(1)" title="Hoja 2: Apps" class="${state.activePage === 1 ? 'w-5 h-1.5 opacity-85' : 'w-1.5 h-1.5 opacity-25 hover:opacity-55'} rounded-full bg-[#eceae4] transition-all cursor-pointer"></button>
            </div>
        </div>
    `;
}

// Componente: Tarjeta contraíble "Foco de ahora"
function renderFocusCard(mode) {
    const tasks = state.sessionTasks[mode.id] || [];
    const doneCount = tasks.filter(t => t.done).length;
    const atLimit = tasks.length >= 3;

    return `
        <div class="p-4 rounded-2xl ${mode.cardClass} transition-all">
            <div class="flex items-center justify-between">
                <button onclick="toggleFocusCard()" class="flex items-center gap-2 text-left flex-1">
                    <i class="ph-duotone ph-target text-sm ${mode.accentText}"></i>
                    <span class="text-[10px] uppercase tracking-widest font-semibold opacity-90">Foco de ahora</span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded-full ${mode.badgeClass}">
                        ${doneCount}/${tasks.length}
                    </span>
                </button>
                <div class="flex items-center gap-1">
                    ${tasks.length > 0 && state.focusExpanded ? `
                        <button onclick="clearSessionTasks()" class="text-[10px] opacity-60 hover:opacity-100 px-1.5 py-0.5 transition" title="Limpiar lista">
                            Limpiar
                        </button>
                    ` : ''}
                    <button onclick="toggleFocusCard()" class="p-1 opacity-65 hover:opacity-100 transition">
                        <i class="ph ${state.focusExpanded ? 'ph-caret-up' : 'ph-caret-down'} text-sm"></i>
                    </button>
                </div>
            </div>

            ${state.focusExpanded ? `
                <div class="mt-3 flex flex-col gap-1.5">
                    ${tasks.map(task => `
                        <div class="flex items-center justify-between gap-2 py-1">
                            <button onclick="toggleSessionTask(${task.id})" class="flex items-center gap-2.5 text-left flex-1 min-w-0">
                                <span class="w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition ${
                                    task.done ? mode.checkClass : 'border-[#eceae4]/30'
                                }">
                                    ${task.done ? '<i class="ph-bold ph-check text-[10px]"></i>' : ''}
                                </span>
                                <span class="text-xs truncate transition ${task.done ? 'line-through opacity-45' : 'opacity-95'}">
                                    ${task.text}
                                </span>
                            </button>
                            <button onclick="deleteSessionTask(${task.id})" class="opacity-45 hover:opacity-100 p-0.5 transition shrink-0" title="Eliminar">
                                <i class="ph ph-trash text-xs"></i>
                            </button>
                        </div>
                    `).join('')}

                    ${atLimit ? `
                        <p class="text-[10px] opacity-55 pt-1 italic">
                            Límite de 3 tareas alcanzado. Completá o borrá una para agregar otra.
                        </p>
                    ` : `
                        <form onsubmit="addSessionTask(event)" class="flex items-center gap-1.5 mt-1 pt-2.5 border-t ${mode.borderSubtle}">
                            <input
                                id="sessionTaskInput"
                                type="text"
                                maxlength="40"
                                placeholder="Anotar lo importante..."
                                class="flex-1 bg-transparent text-xs outline-none placeholder:opacity-45"
                            />
                            <button type="submit" class="w-7 h-7 rounded-lg flex items-center justify-center ${mode.iconBoxClass} hover:opacity-90 transition" title="Agregar">
                                <i class="ph ph-plus text-sm"></i>
                            </button>
                        </form>
                    `}
                </div>
            ` : ''}
        </div>
    `;
}

// 3. Pantalla de Configuración de Apps por Modo
function renderConfigView(currentMode) {
    const tab = state.configModeTab;
    const assigned = state.modeApps[tab];

    return `
        <div class="flex flex-col h-full fade-in-up">
            <div class="flex items-center justify-between mb-3 pt-1 shrink-0">
                <div>
                    <h2 class="text-base font-semibold leading-tight tracking-tight">Configurar modos</h2>
                    <p class="text-[11px] opacity-60">Elegí qué apps aparecen en cada modo</p>
                </div>
                <button onclick="state.view = state.activeMode ? 'home' : 'selector'; render();" class="w-8 h-8 rounded-full flex items-center justify-center ${currentMode.cardClass}" title="Listo">
                    <i class="ph ph-check text-base"></i>
                </button>
            </div>

            <!-- Pestañas -->
            <div class="grid grid-cols-3 gap-1.5 p-1 rounded-xl ${currentMode.cardClass} mb-3 shrink-0">
                ${['trabajo', 'estudio', 'relajacion'].map(mId => `
                    <button onclick="state.configModeTab='${mId}'; render();" class="py-1.5 rounded-lg text-xs font-medium transition ${
                        tab === mId
                            ? currentMode.accentBtnClass
                            : 'opacity-65 hover:opacity-100'
                    }">
                        ${MODES[mId].shortName}
                    </button>
                `).join('')}
            </div>

            <!-- Lista completa de apps del teléfono -->
            <div class="flex flex-col gap-1.5 overflow-y-auto no-scrollbar pb-2">
                ${ALL_APPS.map(app => {
                    const checked = assigned.includes(app.id);
                    return `
                        <button onclick="toggleAppInMode('${tab}', '${app.id}')" class="flex items-center justify-between p-2.5 rounded-xl ${currentMode.cardClass} transition text-left">
                            <div class="flex items-center gap-2.5">
                                <div class="w-8 h-8 rounded-lg flex items-center justify-center ${currentMode.iconBoxClass}">
                                    <i class="${app.icon} text-base"></i>
                                </div>
                                <span class="text-xs font-medium">${app.name}</span>
                            </div>
                            <div class="w-5 h-5 rounded-md flex items-center justify-center border transition ${
                                checked ? currentMode.checkClass : 'border-[#eceae4]/25'
                            }">
                                ${checked ? '<i class="ph-bold ph-check text-[11px]"></i>' : ''}
                            </div>
                        </button>
                    `;
                }).join('')}
            </div>
        </div>
    `;
}

window.onload = function() {
    render();
};

// Registro del Service Worker para instalación como PWA (GitHub Pages / localhost)
if (
    'serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1') &&
    !location.pathname.startsWith('/preview/')
) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}
