# Revista del Barrio

Revista digital para comercios barriales de Argentina. Mobile-first, sin dependencias, lista para desplegar en GitHub Pages, Netlify o Vercel.

---

## Estructura del proyecto

```
.
├── index.html          # Página principal
├── styles.css          # Estilos (variables CSS, modo claro/oscuro, print)
├── app.js              # Lógica: fetch data.json, render, contadores, WhatsApp, copy, sorteo
├── data.json           # Datos de la edición actual (comercios, ofertas, códigos)
└── assets/             # Imágenes (portada, logos, favicon, manifest)
    ├── portada.webp
    ├── favicon.svg
    ├── icon-192.png
    ├── manifest.webmanifest
    └── logos/
        ├── evelyn.webp
        ├── corrales.webp
        ├── familia.webp
        ├── aixalu.webp
        └── carsoplac.webp
```

---

## Cómo cargar una edición nueva

1. **Editá `data.json`** — Cambiá los campos de la edición:
   ```json
   {
     "edicion": "enero-2027",
     "titulo": "Revista del Barrio · Edición Enero 2027",
     "descripcion": "Las mejores ofertas de tu barrio para empezar el año.",
     "imagenPortada": "assets/portada.webp",
     "comercios": [ ... ]
   }
   ```
2. **Cada comercio** necesita:
   ```json
   {
     "id": "slug-unico",
     "nombre": "Nombre del comercio",
     "rubro": "Panadería / Carnicería / Verdulería / Barbería / Autoservicio / Bazar / Construcción",
     "icono": "🥐",
     "logo": "assets/logos/evelyn.webp",   // opcional; si no hay, usa el emoji
     "colorRubro": "#c9962b",              // color del borde izquierdo y badge del rubro
     "oferta": "Pan dulce navideño con 20% de descuento",
     "detalle": "Reservalo por WhatsApp hasta el 20/12. Unidades limitadas.",
     "codigo": "REVISTA-EVELYN",
     "whatsapp": "5491123456789",          // null si no tiene
     "vence": "2026-12-24"                 // formato ISO YYYY-MM-DD
   }
   ```
3. **Si cambiaste la portada**, reemplazá `assets/portada.webp` (mismo nombre o actualizá `imagenPortada` en el JSON).
4. **Subí los cambios** — El sitio se actualiza solo (en GitHub Pages/Netlify/Vercel).

> **Tip**: Para probar localmente, usá un servidor estático (`npx serve`, `python -m http.server`, o la extensión "Live Server" de VS Code). `fetch` no funciona con `file://`.

---

## Cómo cambiar colores

Todas las variables están en `styles.css` bajo `:root`. Editá estos valores:

```css
:root {
  --brand: #a81d27;       /* rojo principal (botones, portada) */
  --brand-hover: #8b1820;
  --gold: #c9962b;        /* dorado (bordes, badges) */
  --gold-soft: #f5e6c8;   /* fondo dorado suave */
  --bg: #f7efe4;          /* fondo general */
  --paper: #fffdf8;       /* fondo de tarjetas */
  --text: #2a1a14;        /* texto principal */
  --muted: #7a665b;       /* texto secundario */
  --line: #e6d3bd;        /* bordes sutiles */
}
```

El modo oscuro se define en `@media (prefers-color-scheme: dark)` y en `:root[data-theme="light"]` para forzar claro. Cada rubro usa su `colorRubro` del JSON para el borde izquierdo y el puntito del rubro.

---

## Cómo desplegar

### GitHub Pages
1. Subí el repo a GitHub.
2. Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)`.
3. Esperá unos minutos; la URL será `https://tuusuario.github.io/repo/`.

### Netlify
1. Conectá el repo en Netlify (New site from Git).
2. Build command: *vacío* — Publish directory: `.` (raíz).
3. Deploy.

### Vercel
1. Import Project → Framework Preset: *Other*.
2. Output Directory: `.` — Build Command: *vacío*.
3. Deploy.

### Cualquier hosting estático
Subí los archivos (`index.html`, `styles.css`, `app.js`, `data.json`, carpeta `assets/`) a tu servidor/ftp. Funciona en Apache, Nginx, Firebase Hosting, Cloudflare Pages, etc.

---

## Vista comerciantes (stats locales)

Agregá `?comerciante=1` a la URL para ver contadores de clics a WhatsApp y copias de código:
```
https://tudominio.com/?comerciante=1
```
Los datos se guardan en `localStorage` del navegador del visitante (clave `revista_stats_{edicion}_{comercioId}`). Sirven como demo; para producción real, conectá el hook comentado en `app.js` (`sendToSheets`) a Google Apps Script / Airtable / backend propio.

---

## Accesibilidad y rendimiento

- ✅ HTML semántico, `lang="es"`, `alt` en imágenes, labels en formularios
- ✅ Contraste AA en ambos temas, foco visible (`:focus-visible`)
- ✅ Áreas táctiles ≥ 44px, `loading="lazy"` en logos
- ✅ `prefers-reduced-motion` respetado
- ✅ Sin dependencias externas, ~15 KB CSS + JS (gzipped)
- ✅ Meta tags Open Graph / Twitter para compartir por WhatsApp
- ✅ Hoja de estilos `@media print` para imprimir tarjetas sueltas

---

## Licencia

MIT — Usalo libremente para tu barrio.# carso-magazine
