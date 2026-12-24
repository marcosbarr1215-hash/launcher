# Modos Launcher · Japandi Nocturno

Prototipo de launcher para celular con tres modos: **Trabajo**, **Estudio** y **Relajación**, en dark mode (Grafito Cálido).

## Funciones

- Dos hojas deslizables por modo (principal y apps)
- "Foco de ahora": hasta 3 tareas por sesión
- Temporizador Pomodoro (Modo Estudio)
- Notificación simulada de las 22:00
- Configuración de apps por modo

## Cómo usarlo

Abrí `index.html` en el navegador. No requiere instalación ni compilación, pero sí conexión a internet (Tailwind, Google Fonts y Phosphor Icons se cargan por CDN).

## Estructura

```
├── index.html
├── manifest.webmanifest
├── sw.js
├── icons/
├── src/
│   ├── styles.css
│   ├── app.js
│   └── pwa.js
├── README.md
└── .gitignore
```

## Publicar con GitHub Pages

En el repositorio: **Settings → Pages → Deploy from a branch → `main` / `(root)`**.

## Instalar en el celular

Requiere HTTPS (GitHub Pages sirve). Abrí la URL publicada y:

- **Android (Chrome):** menú ⋮ → *Instalar app* o *Agregar a pantalla principal*.
- **iPhone (Safari):** Compartir → *Agregar a inicio*.

Para usarla sin conexión, abrila primero con internet y esperá unos segundos.

## Notas

- Es un prototipo: el estado no se guarda al recargar.
- Las apps son de muestra: al tocarlas aparece un aviso, no se abren.
