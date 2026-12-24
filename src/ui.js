// Utilidades de interfaz: escape, toast, hoja modal y archivos.

export const $ = (sel, root = document) => root.querySelector(sel);

export const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

let toastTimer;
export function toast(message) {
  const el = $('#toast');
  // Un diálogo abierto tapa todo lo demás, así que el toast se mueve adentro.
  const sheet = $('#sheet');
  (sheet.open ? sheet : document.body).append(el);
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

let cleanup = null;
let generation = 0;

/** Abre la hoja inferior. `setup` puede devolver una función de limpieza. */
export function openSheet(title, body, setup) {
  const sheet = $('#sheet');
  closeSheet();
  sheet.innerHTML = `
    <header class="sheet-head">
      <h2>${esc(title)}</h2>
      <button type="button" class="icon-btn" data-close aria-label="Cerrar" title="Cerrar"><i class="ph ph-x"></i></button>
    </header>
    <div class="sheet-body">${body}</div>`;
  sheet.setAttribute('aria-label', title);
  sheet.showModal();
  cleanup = setup?.(sheet, generation) || null;
}

export function closeSheet() {
  const sheet = $('#sheet');
  generation += 1;
  cleanup?.();
  cleanup = null;
  if (sheet.open) {
    document.body.append($('#toast'));
    sheet.close();
  }
}

/** Sirve para descartar permisos (cámara/micrófono) resueltos tras cerrar la hoja. */
export const isCurrent = (token) => token === generation;

export function initSheet() {
  const sheet = $('#sheet');
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('[data-close]')) closeSheet();
  });
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
}

export function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Acepta web, mailto, tel y esquemas de apps (spotify:, whatsapp:). Rechaza los ejecutables. */
export function normalizeUrl(input) {
  let value = String(input).trim();
  if (!value) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (['javascript:', 'data:', 'vbscript:', 'file:', 'blob:'].includes(url.protocol)) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function openUrl(url) {
  if (/^https?:/i.test(url)) {
    window.open(url, '_blank', 'noopener,noreferrer');
  } else {
    location.href = url; // esquema de app nativa
  }
}
