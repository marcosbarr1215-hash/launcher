# Modos Launcher - Japandi Nocturno

Prototipo interactivo de launcher móvil con estética **Japandi Nocturno / Grafito Cálido**, preparado para subir a GitHub Pages e instalarse como **PWA** (Android, Chrome/Edge y iOS Safari).

## Estructura del proyecto

```text
.
├── index.html              # Estructura principal, meta PWA y registro del Service Worker
├── manifest.webmanifest    # Manifiesto de aplicación web instalable
├── sw.js                   # Service Worker para soporte offline e instalación
├── icons/                  # Íconos PNG (192, 512, maskable, apple-touch-icon) y SVG
├── src/
│   ├── styles.css          # Estilos, marco móvil, temas oscuros y transiciones
│   └── app.js              # Estado, modos, swipe de 2 hojas, Pomodoro, tareas y config
├── .gitignore
└── README.md
```

## Publicar en GitHub Pages (necesario para instalarla como PWA)

Las PWA solo se pueden instalar desde **HTTPS** o `localhost` (no abriendo `index.html` directo como archivo local).

1. Subí todos estos archivos a un repositorio de GitHub.
2. En **Settings → Pages**, elegí la rama `main` y la carpeta `/ (root)`.
3. Abrí la URL HTTPS generada en tu celular:
   - **Android / Chrome / Edge**: menú `⋮` → **Instalar aplicación** / **Agregar a la pantalla principal**.
   - **iPhone / Safari**: botón **Compartir** → **Agregar a inicio**.

## Uso local

```bash
npx serve .
```
