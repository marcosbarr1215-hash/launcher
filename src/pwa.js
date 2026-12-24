// Registro del service worker (instalación y uso sin conexión)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
        await navigator.serviceWorker.register('sw.js');
        const reg = await navigator.serviceWorker.ready;

        // Guarda lo que ya se cargó desde CDN antes de que el SW tomara control
        const urls = performance.getEntriesByType('resource')
            .map((r) => r.name)
            .filter((u) => u.startsWith('https://'));
        reg.active.postMessage({ type: 'cache', urls });
    });
}
