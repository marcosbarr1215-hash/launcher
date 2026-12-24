// Herramientas internas para las "apps" que un navegador no puede abrir como nativas.
import { state, save } from './store.js';
import { $, esc, openSheet, closeSheet, isCurrent, download, openUrl, toast } from './ui.js';

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

function notes() {
  openSheet('Notas', `
    <textarea id="notesText" rows="10" placeholder="Escribí acá. Se guarda solo.">${esc(state.notes)}</textarea>
    <p class="hint" id="notesState">Guardado en este navegador.</p>
    <button type="button" class="btn" id="notesExport"><i class="ph ph-download-simple"></i> Descargar .txt</button>`, (root) => {
    const area = $('#notesText', root);
    area.addEventListener('input', () => { state.notes = area.value; save(); });
    $('#notesExport', root).addEventListener('click', () => download(new Blob([area.value], { type: 'text/plain' }), `notas-${stamp()}.txt`));
  });
}

function clock() {
  openSheet('Reloj / Foco', `
    <p class="big mono" id="clockNow"></p>
    <p class="hint">Cronómetro</p>
    <p class="big mono" id="stopwatch">00:00.0</p>
    <div class="row">
      <button type="button" class="btn primary" id="swToggle">Iniciar</button>
      <button type="button" class="btn" id="swReset">Reiniciar</button>
    </div>`, (root) => {
    let total = 0;
    let since = null;
    const paint = () => {
      const ms = total + (since ? Date.now() - since : 0);
      $('#clockNow', root).textContent = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
      $('#stopwatch', root).textContent = `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${Math.floor(ms / 100) % 10}`;
      $('#swToggle', root).textContent = since ? 'Pausar' : 'Iniciar';
    };
    $('#swToggle', root).addEventListener('click', () => {
      if (since) { total += Date.now() - since; since = null; } else since = Date.now();
      paint();
    });
    $('#swReset', root).addEventListener('click', () => { total = 0; since = since && Date.now(); paint(); });
    paint();
    const id = setInterval(paint, 100);
    return () => clearInterval(id);
  });
}

function dictionary() {
  openSheet('Diccionario', `
    <form id="dictForm" class="stack">
      <label>Palabra<input name="word" required autocomplete="off" placeholder="ej. serendipia"></label>
      <button class="btn primary">Buscar en la RAE</button>
    </form>
    <p class="hint">Se abre en una pestaña nueva y requiere conexión.</p>`, (root) => {
    $('#dictForm', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const word = new FormData(e.target).get('word').trim();
      if (word) openUrl(`https://dle.rae.es/${encodeURIComponent(word)}`);
    });
  });
}

function pdf() {
  openSheet('PDF Reader', `
    <label class="btn primary file"><i class="ph ph-file-pdf"></i> Elegir un PDF
      <input type="file" id="pdfInput" accept="application/pdf,.pdf"></label>
    <div id="pdfResult" class="stack"></div>
    <p class="hint">El archivo no sale de tu dispositivo ni se guarda en la app.</p>`, (root) => {
    let url = null;
    $('#pdfInput', root).addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.type !== 'application/pdf') return toast('Ese archivo no es un PDF');
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(file);
      $('#pdfResult', root).innerHTML = `
        <a class="btn" href="${url}" target="_blank" rel="noopener"><i class="ph ph-arrow-square-out"></i> Abrir ${esc(file.name)}</a>`;
    });
    // La URL no se revoca al cerrar: la pestaña abierta la sigue usando.
  });
}

const stopTracks = (stream) => stream?.getTracks().forEach((t) => t.stop());

function recorder() {
  openSheet('Grabadora', `
    <p class="big mono" id="recTime">00:00</p>
    <p class="hint center" id="recState">Lista para grabar.</p>
    <button type="button" class="btn primary" id="recToggle"><i class="ph ph-microphone"></i> Grabar</button>
    <div id="recResult" class="stack"></div>`, (root, token) => {
    let stream = null;
    let media = null;
    let timer = null;
    let url = null;
    let pending = false;
    const button = $('#recToggle', root);
    const say = (text) => { $('#recState', root).textContent = text; };

    button.addEventListener('click', async () => {
      if (media?.state === 'recording') return media.stop();
      if (pending) return;
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        return say('Este navegador no permite grabar. Usá la grabadora de tu dispositivo (requiere HTTPS o localhost).');
      }
      pending = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        return say('No se pudo usar el micrófono. Revisá el permiso del sitio.');
      } finally {
        pending = false;
      }
      if (!isCurrent(token)) return stopTracks(stream);
      const chunks = [];
      const started = Date.now();
      media = new MediaRecorder(stream);
      media.ondataavailable = (e) => chunks.push(e.data);
      media.onstop = () => {
        clearInterval(timer);
        stopTracks(stream);
        if (!isCurrent(token)) return;
        const blob = new Blob(chunks, { type: media.mimeType });
        const ext = media.mimeType.includes('mp4') ? 'm4a' : media.mimeType.includes('ogg') ? 'ogg' : 'webm';
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob);
        $('#recResult', root).innerHTML = `<audio controls src="${url}"></audio>
          <button type="button" class="btn" id="recSave"><i class="ph ph-download-simple"></i> Descargar audio</button>`;
        $('#recSave', root).addEventListener('click', () => download(blob, `grabacion-${stamp()}.${ext}`));
        button.innerHTML = '<i class="ph ph-microphone"></i> Grabar de nuevo';
        say('Grabación lista. Descargala para conservarla.');
      };
      media.start();
      button.innerHTML = '<i class="ph ph-stop"></i> Detener';
      say('Grabando…');
      timer = setInterval(() => {
        const s = Math.floor((Date.now() - started) / 1000);
        $('#recTime', root).textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      }, 250);
    });

    return () => {
      clearInterval(timer);
      if (media?.state === 'recording') media.stop();
      stopTracks(stream);
      if (url) URL.revokeObjectURL(url);
    };
  });
}

function camera() {
  openSheet('Cámara', `
    <video id="camVideo" autoplay playsinline muted hidden></video>
    <p class="hint" id="camState">Pidiendo acceso a la cámara…</p>
    <button type="button" class="btn primary" id="camShot" hidden><i class="ph ph-camera"></i> Sacar foto</button>
    <label class="btn file"><i class="ph ph-image"></i> Usar la cámara o galería del dispositivo
      <input type="file" id="camFile" accept="image/*" capture="environment"></label>
    <div id="camResult" class="stack"></div>`, (root, token) => {
    let stream = null;
    let url = null;
    const video = $('#camVideo', root);
    const show = (blob, name) => {
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      $('#camResult', root).innerHTML = `<img src="${url}" alt="Foto tomada">
        <button type="button" class="btn" id="camSave"><i class="ph ph-download-simple"></i> Descargar foto</button>`;
      $('#camSave', root).addEventListener('click', () => download(blob, name));
    };
    $('#camFile', root).addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) show(file, file.name);
    });
    $('#camShot', root).addEventListener('click', () => {
      if (!video.videoWidth) return toast('La cámara todavía se está iniciando');
      const canvas = Object.assign(document.createElement('canvas'), { width: video.videoWidth, height: video.videoHeight });
      canvas.getContext('2d').drawImage(video, 0, 0);
      canvas.toBlob((blob) => show(blob, `foto-${stamp()}.jpg`), 'image/jpeg', 0.92);
    });

    const unavailable = () => { $('#camState', root).textContent = 'Vista en vivo no disponible. Usá el botón de abajo.'; };
    if (!navigator.mediaDevices?.getUserMedia) unavailable();
    else {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then((s) => {
        if (!isCurrent(token)) return stopTracks(s);
        stream = s;
        video.srcObject = s;
        video.hidden = false;
        $('#camShot', root).hidden = false;
        $('#camState', root).hidden = true;
      }).catch(() => { if (isCurrent(token)) unavailable(); });
    }
    return () => {
      stopTracks(stream);
      if (url) URL.revokeObjectURL(url);
    };
  });
}

function breathing() {
  openSheet('Meditación', `
    <div class="breath" id="breathCircle"><span id="breathText">4 · 4 · 6</span></div>
    <button type="button" class="btn primary" id="breathToggle">Comenzar</button>
    <p class="hint center">Inhalá 4 s, sostené 4 s, exhalá 6 s.</p>`, (root) => {
    const steps = [['Inhalá', 4000, 'in'], ['Sostené', 4000, 'in'], ['Exhalá', 6000, 'out']];
    const circle = $('#breathCircle', root);
    let timer = null;
    let i = 0;
    const run = () => {
      const [label, ms, cls] = steps[i++ % steps.length];
      $('#breathText', root).textContent = label;
      circle.className = `breath ${cls}`;
      timer = setTimeout(run, ms);
    };
    $('#breathToggle', root).addEventListener('click', (e) => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
        i = 0;
        circle.className = 'breath';
        $('#breathText', root).textContent = '4 · 4 · 6';
        e.target.textContent = 'Comenzar';
      } else {
        e.target.textContent = 'Detener';
        run();
      }
    });
    return () => clearTimeout(timer);
  });
}

export const TOOLS = { notes, clock, dictionary, pdf, recorder, camera, breathing };

/** Fallback para apps sin destino web. */
export function unconfigured(app, onConfigure) {
  openSheet(app.name, `
    <p>El navegador no puede abrir apps instaladas en tu sistema.</p>
    <p class="hint">Podés guardar una dirección web o un enlace de app (por ejemplo <code>retroarch://</code>) para usarla desde acá.</p>
    <button type="button" class="btn primary" id="configureApp">Configurar destino</button>`, (root) => {
    $('#configureApp', root).addEventListener('click', () => { closeSheet(); onConfigure(app.id); });
  });
}
