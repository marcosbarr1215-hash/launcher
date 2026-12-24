// Conecta el prototipo con Android: apps reales, guardado y botones del sistema.
// En un navegador común no hace nada.
(function () {
    if (!window.Android) return;

    // Apps del prototipo -> paquetes posibles (conservan su ícono Phosphor)
    const KNOWN = {
        gmail: ['com.google.android.gm'],
        calendar: ['com.google.android.calendar', 'com.samsung.android.calendar'],
        drive: ['com.google.android.apps.docs'],
        sheets: ['com.google.android.apps.docs.editors.sheets'],
        wabiz: ['com.whatsapp.w4b'],
        metronomo: ['com.google.android.deskclock', 'com.sec.android.app.clockpackage', 'com.android.deskclock'],
        notas: ['com.google.android.keep', 'com.samsung.android.app.notes', 'com.miui.notes'],
        pdf: ['com.adobe.reader', 'com.google.android.apps.pdfviewer'],
        diccionario: ['com.google.android.apps.translate'],
        grabadora: ['com.google.android.apps.recorder', 'com.sec.android.app.voicenote', 'com.android.soundrecorder'],
        spotify: ['com.spotify.music'],
        crunchyroll: ['com.crunchyroll.crunchyroid'],
        youtube: ['com.google.android.youtube'],
        libros: ['com.google.android.apps.books', 'com.amazon.kindle'],
        meditacion: ['com.getsomeheadspace.android', 'com.calm.android'],
        retro: ['com.retroarch', 'com.retroarch.aarch64'],
        camara: [Android.cameraPackage()],
        ajustes: ['com.android.settings']
    };

    const catalog = ALL_APPS.slice();
    const MODE_IDS = ['trabajo', 'estudio', 'relajacion'];
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const iconStyle = document.head.appendChild(document.createElement('style'));
    let lastList = '';
    let lastDate = getFormattedDate();
    let query = '';

    function loadApps() {
        const raw = Android.getApps();
        if (raw === lastList) return false;
        lastList = raw;
        const installed = JSON.parse(raw);
        let css = '';
        const apps = installed.map((a, i) => {
            const match = catalog.find((c) => (KNOWN[c.id] || []).includes(a.pkg));
            let icon = match && match.icon;
            if (!icon) {
                icon = `app-img app-img-${i}`;
                css += `.app-img-${i}{background-image:url("https://appicon.local/${a.pkg}")}`;
            }
            return { id: a.pkg, name: esc(a.name), icon };
        });
        iconStyle.textContent = css;
        const pomodoro = catalog.find((c) => c.isPomodoro);
        ALL_APPS.splice(0, ALL_APPS.length, pomodoro, ...apps);
        return true;
    }

    function prune() {
        if (ALL_APPS.length < 2) return;
        const ids = new Set(ALL_APPS.map((a) => a.id));
        MODE_IDS.forEach((m) => { state.modeApps[m] = state.modeApps[m].filter((id) => ids.has(id)); });
    }

    function firstRun() {
        const has = new Set(ALL_APPS.map((a) => a.id));
        const phone = Android.dialerPackage();
        MODE_IDS.forEach((m) => {
            const list = MODES[m].defaultApps
                .map((id) => (id === 'pomodoro' ? id : (KNOWN[id] || []).find((p) => has.has(p))))
                .filter(Boolean);
            if (has.has(phone)) list.push(phone); // para no quedarte sin teléfono
            state.modeApps[m] = list;
        });
    }

    loadApps();
    let saved = null;
    try { saved = JSON.parse(Android.load() || 'null'); } catch (e) { /* datos dañados */ }
    if (saved) {
        Object.assign(state, saved);
        prune();
    } else {
        firstRun();
    }

    // Guardado, buscador y botón de predeterminado
    const baseRender = render;
    render = function () {
        const oldList = document.querySelector('[data-apps-list]');
        const scroll = oldList && oldList.dataset.appsList === state.configModeTab ? oldList.scrollTop : 0;

        baseRender();

        const { modeApps, sessionTasks, layout, focusExpanded, appsDrawerOpen } = state;
        Android.save(JSON.stringify({ modeApps, sessionTasks, layout, focusExpanded, appsDrawerOpen }));

        if (state.view !== 'config') { query = ''; return; }
        const list = document.querySelector('#screenContent .overflow-y-auto');
        list.dataset.appsList = state.configModeTab;

        const search = document.createElement('input');
        search.type = 'search';
        search.placeholder = 'Buscar app...';
        search.value = query;
        search.className = 'w-full shrink-0 mb-2 px-3 py-2 rounded-xl bg-white/[0.06] text-xs outline-none';
        const filter = () => {
            query = search.value;
            for (const row of list.children) {
                row.style.display = row.textContent.toLowerCase().includes(query.toLowerCase()) ? '' : 'none';
            }
        };
        search.addEventListener('input', filter);
        list.before(search);
        filter();
        list.scrollTop = scroll;

        if (!Android.isDefault()) {
            const btn = document.createElement('button');
            btn.textContent = 'Usar como launcher predeterminado';
            btn.className = `w-full shrink-0 mt-2 py-2.5 rounded-xl text-xs font-semibold ${MODES[state.activeMode || 'trabajo'].accentBtnClass}`;
            btn.onclick = () => Android.requestDefault();
            list.after(btn);
        }
    };

    const baseOpenApp = openApp;
    openApp = function (id) {
        if (id === 'pomodoro') {
            if (state.activeMode !== 'estudio') selectMode('estudio');
            setHomePage(0);
            baseOpenApp(id);
        } else if (!Android.launch(id)) {
            showToast('No se pudo abrir la app');
        }
    };

    // Pomodoro por hora de finalización: no se atrasa al usar otras apps
    togglePomodoro = function () {
        const p = state.pomodoro;
        if (p.running) {
            clearInterval(p.intervalId);
            p.running = false;
        } else {
            p.running = true;
            p.endsAt = Date.now() + p.seconds * 1000;
            p.intervalId = setInterval(() => {
                p.seconds = Math.max(0, Math.ceil((p.endsAt - Date.now()) / 1000));
                const el = document.getElementById('pomodoroDisplay');
                if (el) el.textContent = formatPomodoro(p.seconds);
                if (p.seconds === 0) {
                    clearInterval(p.intervalId);
                    p.running = false;
                    showToast('¡Pomodoro completado!');
                    render();
                }
            }, 500);
        }
        render();
    };

    function closeConfig() {
        state.view = state.activeMode ? 'home' : 'selector';
        render();
    }

    window.onHomePressed = function () {
        if (state.view === 'config') closeConfig();
        else if (state.view === 'home') setHomePage(0);
    };

    window.onAndroidBack = function () {
        if (state.view === 'config') closeConfig();
        else if (state.view === 'home') state.activePage === 1 ? setHomePage(0) : goHomeSelector();
    };

    window.onAndroidResume = function () {
        const changed = loadApps();
        if (changed) prune();
        const date = getFormattedDate();
        if (changed || date !== lastDate || state.view === 'config') render();
        lastDate = date;
    };
})();
