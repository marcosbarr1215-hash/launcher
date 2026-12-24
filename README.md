# Modos Launcher · Japandi Nocturno

Web app de inicio por modos (Trabajo, Estudio y Relajación). HTML, CSS y JavaScript (módulos ES), sin build ni dependencias en tiempo de ejecución: fuentes e íconos van incluidos.

## Probar en local

```bash
python3 -m http.server 8080
# abrir http://localhost:8080
```

No funciona con doble clic sobre `index.html`: los módulos ES necesitan un servidor. En Windows el comando suele ser `py -m http.server 8080`.

## Publicar en GitHub Pages

1. Subí el contenido de esta carpeta a un repositorio.
2. Settings → Pages → *Deploy from a branch* → `main` / `(root)`.

Con HTTPS se puede instalar como app y funciona sin conexión después de la primera visita.

## Qué hace

- Tres modos, cada uno con dos hojas (swipe, arrastre con mouse, puntos o flechas del teclado).
- Apps por modo: activar, quitar, reordenar, editar nombre/enlace/ícono y agregar propias.
- "Foco de ahora": hasta 3 tareas editables por modo.
- Pomodoro 25/5 con descanso largo cada 4 focos, duraciones editables, sonido y aviso visual.
- Aviso nocturno (22:00 por defecto) con prueba manual.
- Evento y recordatorio nocturno editables.
- Todo se guarda en `localStorage` (clave `modos-launcher:v1`), con opción de restaurar.

## Límites del navegador

| Función | Comportamiento |
|---|---|
| Aviso de las 22:00 | Se dispara con la app abierta (o al abrirla después, ese mismo día). Con la app cerrada, usá "Agregar al calendario" (.ics). |
| Pomodoro cerrado | El tiempo se conserva; el aviso aparece al volver a abrir. En segundo plano el navegador puede demorarlo. |
| Gmail, Spotify, etc. | Abren la versión web. Se puede guardar un enlace de app (`spotify:`); que abra depende del dispositivo. |
| Juegos Retro | Sin destino por defecto: la app pide configurarlo. |
| Cámara y grabadora | Requieren permiso y HTTPS o localhost. La cámara tiene alternativa por selector de archivos. No se guardan: descargalas. |
| PDF | Se elige un archivo local y se abre en el visor del navegador. |
| Notificaciones | Si no están permitidas o no existen, el aviso se ve dentro de la app. |

El "Próximo evento" es manual: no se conecta a Google Calendar.

## Estructura

```
index.html  manifest.webmanifest  sw.js
src/     app.js (rutas y eventos) · views.js · store.js · data.js · pomodoro.js
         notify.js · tools.js · ui.js · boot.js · styles.css
assets/  íconos de la app
vendor/  Plus Jakarta Sans, JetBrains Mono y Phosphor Icons (con sus licencias)
```

Si cambiás los archivos publicados, subí el número de `CACHE` en `sw.js`.
