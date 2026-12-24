// Script clásico: avisa si se abrió index.html con doble clic (file://),
// porque los módulos ES y el service worker requieren un servidor.
if (location.protocol === 'file:') {
  document.getElementById('app').innerHTML =
    '<p class="boot-message">Abrí la app con un servidor local:<br><code>python3 -m http.server 8080</code><br>y entrá a <code>http://localhost:8080</code></p>';
}
