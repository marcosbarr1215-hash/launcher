"""Descarga Tailwind, fuentes e íconos dentro de la app para que funcione sin internet."""
import pathlib
import re
import urllib.parse
import urllib.request

WWW = pathlib.Path(__file__).resolve().parent.parent / 'app/src/main/assets/www'
VENDOR = WWW / 'vendor'
PHOSPHOR = 'https://unpkg.com/@phosphor-icons/web@2.1.1/src/'
UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Safari/537.36'


def fetch(url):
    request = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def localize_css(url, prefix):
    """Baja una hoja de estilos y las fuentes que referencia."""
    css = fetch(url).decode('utf-8')
    names = {}

    def replace(match):
        target = urllib.parse.urljoin(url, match[1].strip('\'"'))
        if target.startswith('data:'):
            return match[0]
        if target not in names:
            ext = pathlib.Path(urllib.parse.urlparse(target).path).suffix
            names[target] = f'{prefix}-{len(names)}{ext}'
            (VENDOR / names[target]).write_bytes(fetch(target))
        return f'url("{names[target]}")'

    css = re.sub(r'url\(([^)]+)\)', replace, css)
    (VENDOR / f'{prefix}.css').write_text(css, encoding='utf-8')
    return f'<link rel="stylesheet" href="vendor/{prefix}.css">'


def main():
    VENDOR.mkdir(exist_ok=True)
    index = WWW / 'index.html'
    html = index.read_text(encoding='utf-8')

    (VENDOR / 'tailwind.js').write_bytes(fetch('https://cdn.tailwindcss.com/3.4.16'))
    html, a = re.subn(r'https://cdn\.tailwindcss\.com', 'vendor/tailwind.js', html)

    fonts = re.search(r'<link href="(https://fonts\.googleapis\.com/[^"]+)" rel="stylesheet">', html)
    html = html.replace(fonts[0], localize_css(fonts[1], 'fonts'))
    html = re.sub(r'[ \t]*<link rel="preconnect"[^>]*>\n', '', html)

    icons = '\n    '.join(
        localize_css(f'{PHOSPHOR}{weight}/style.css', f'ph-{weight}')
        for weight in ('regular', 'bold', 'fill', 'duotone'))
    html, b = re.subn(r'<script src="https://unpkg\.com/@phosphor-icons/web"></script>', lambda m: icons, html)

    assert a == 1 and b == 1, 'No se encontraron las referencias en index.html'
    index.write_text(html, encoding='utf-8')


if __name__ == '__main__':
    main()
