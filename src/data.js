// Catálogo, modos y valores iniciales tomados del prototipo.

const app = (id, name, icon, extra = {}) => ({ id, name, icon: `ph-duotone ${icon}`, url: '', tool: '', ...extra });

// url: destino web. tool: herramienta interna. Una URL configurada tiene prioridad.
export const BASE_APPS = [
  app('gmail', 'Gmail', 'ph-envelope-simple', { url: 'https://mail.google.com/' }),
  app('calendar', 'Calendar', 'ph-calendar-blank', { url: 'https://calendar.google.com/' }),
  app('drive', 'Google Drive', 'ph-hard-drives', { url: 'https://drive.google.com/' }),
  app('sheets', 'Sheets', 'ph-table', { url: 'https://docs.google.com/spreadsheets/' }),
  app('wabiz', 'WA Business', 'ph-whatsapp-logo', { url: 'https://web.whatsapp.com/' }),
  app('metronomo', 'Reloj / Foco', 'ph-timer', { tool: 'clock' }),
  app('notas', 'Notas', 'ph-note-pencil', { tool: 'notes' }),
  app('pomodoro', 'Pomodoro', 'ph-clock', { tool: 'pomodoro' }),
  app('pdf', 'PDF Reader', 'ph-book-open', { tool: 'pdf' }),
  app('diccionario', 'Diccionario', 'ph-translate', { tool: 'dictionary' }),
  app('grabadora', 'Grabadora', 'ph-microphone', { tool: 'recorder' }),
  app('spotify', 'Spotify', 'ph-spotify-logo', { url: 'https://open.spotify.com/' }),
  app('crunchyroll', 'Crunchyroll', 'ph-television-simple', { url: 'https://www.crunchyroll.com/' }),
  app('youtube', 'YouTube', 'ph-youtube-logo', { url: 'https://www.youtube.com/' }),
  app('libros', 'Lectura', 'ph-bookmark-simple', { url: 'https://play.google.com/books' }),
  app('meditacion', 'Meditación', 'ph-wind', { tool: 'breathing' }),
  app('retro', 'Juegos Retro', 'ph-game-controller'),
  app('camara', 'Cámara', 'ph-camera', { tool: 'camera' }),
  app('ajustes', 'Ajustes', 'ph-gear-six', { tool: 'settings' }),
];

export const CUSTOM_ICONS = [
  'ph-app-window', 'ph-globe', 'ph-envelope-simple', 'ph-chat-circle', 'ph-music-notes',
  'ph-book-open', 'ph-note-pencil', 'ph-game-controller', 'ph-shopping-bag', 'ph-map-pin',
  'ph-heart', 'ph-star',
].map((i) => `ph-duotone ${i}`);

export const MODE_IDS = ['trabajo', 'estudio', 'relajacion'];

export const MODES = {
  trabajo: {
    id: 'trabajo', name: 'Modo Trabajo', shortName: 'Trabajo', icon: 'ph-duotone ph-briefcase',
    defaultApps: ['gmail', 'calendar', 'drive', 'sheets', 'wabiz', 'metronomo', 'notas'],
  },
  estudio: {
    id: 'estudio', name: 'Modo Estudio', shortName: 'Estudio', icon: 'ph-duotone ph-graduation-cap',
    defaultApps: ['pomodoro', 'pdf', 'drive', 'diccionario', 'notas', 'grabadora'],
  },
  relajacion: {
    id: 'relajacion', name: 'Modo Relajación', shortName: 'Relajación', icon: 'ph-duotone ph-moon',
    defaultApps: ['spotify', 'crunchyroll', 'youtube', 'libros', 'meditacion', 'retro'],
  },
};

export const MAX_TASKS = 3;

export function createDefaultState() {
  return {
    activeMode: null,
    layout: 'grid',
    appsDrawerOpen: true,
    focusExpanded: true,
    modeApps: Object.fromEntries(MODE_IDS.map((id) => [id, [...MODES[id].defaultApps]])),
    tasks: {
      trabajo: [
        { id: '1', text: 'Responder correos urgentes', done: false },
        { id: '2', text: 'Preparar resumen semanal', done: true },
      ],
      estudio: [{ id: '3', text: 'Leer capítulo 4 del PDF', done: false }],
      relajacion: [],
    },
    appOverrides: {}, // { idBase: { name, url, icon } }
    customApps: [],   // [{ id, name, url, icon }]
    event: { title: 'Reunión de seguimiento semanal', place: 'Google Meet', url: 'https://meet.google.com/', start: '11:25', end: '12:00' },
    quote: 'No tienes que resolver todo hoy. Desconectar también es avanzar.',
    notes: '',
    night: { enabled: true, time: '22:00', lastShown: '' },
    pomodoro: {
      phase: 'focus', running: false, endsAt: null, remaining: 25 * 60, completed: 0,
      minutes: { focus: 25, short: 5, long: 15 }, sound: true,
    },
  };
}
