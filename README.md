# Modos Launcher - Japandi Nocturno

Prototipo interactivo de launcher móvil con estética **Japandi Nocturno / Grafito Cálido**, organizado para subir directamente a GitHub o publicar con GitHub Pages.

## Estructura del proyecto

```text
.
├── index.html       # Estructura principal y carga de dependencias CDN
├── src/
│   ├── styles.css   # Estilos, marco móvil, temas oscuros y transiciones
│   └── app.js       # Estado, modos, swipe de 2 hojas, Pomodoro, tareas y config
├── .gitignore
└── README.md
```

## Características

- **3 modos en dark mode**: Trabajo, Estudio y Relajación.
- **2 hojas deslizables**: Hoja principal (widget contextual + *Foco de ahora*) y hoja de apps (vista grilla o lista, panel contraíble).
- **Foco de ahora**: hasta 3 tareas rápidas por modo.
- **Pomodoro**: temporizador de 25:00 en Modo Estudio.
- **Notificación 22:00**: banner de cierre de jornada con acceso directo a Modo Relajación.
- **Configuración de apps**: selector para asignar aplicaciones por modo.

## Uso local

Abrí `index.html` directamente en tu navegador, o ejecutá un servidor estático:

```bash
npx serve .
```

## Publicar en GitHub Pages

1. Subí estos archivos a un repositorio de GitHub.
2. En **Settings → Pages**, elegí la rama `main` y la carpeta `/ (root)`.
3. Guardá y abrí la URL generada.
