# Revista del Barrio

Revista digital para comercios barriales de Argentina. Mobile-first, sin dependencias, sin build.
HTML, CSS y JS puros.

---

## Estructura del proyecto

```
.
├── index.html          # Página principal (incluye los meta tags de Open Graph)
├── styles.css          # Estilos: variables, tema claro cálido, impresión
├── app.js              # Lógica: fetch data.json, render, filtros, WhatsApp, copy, sorteo
├── data.json           # Datos de la edición (comercios, ofertas, códigos, textos)
├── assets/
│   ├── portada.png     # Imagen 1200x630 para compartir (Open Graph)
│   └── ...             # Logos de comercios (opcional)
└── tools/              # Utilidades de diseño (no se publican en el sitio)
    ├── generar-portada.js
    └── package.json
```

---

## Cómo cargar una edición nueva

Todo lo editable está en `data.json`. Para una edición nueva, cambiá los campos globales y la lista de comercios.

```json
{
  "edicion": "2027-01",
  "numero": "Nº 02",
  "titulo": "Revista del Barrio · Enero 2027",
  "descripcion": "Ofertas con código de comercios de tu zona y un sorteo.",
  "sorteoFecha": "2027-01-31",
  "sorteoFormUrl": "",
  "datosDeEjemplo": true,
  "contactoWhatsapp": "5491100000000",
  "pie": "Revista del Barrio",
  "urlPublica": "https://tudominio.vercel.app",
  "carta": "Texto de bienvenida de la edición.",
  "categorias": ["Comida", "Hogar", "Servicios", "Variedades"],
  "comercios": [ ... ]
}
```

### Campos globales

| Campo | Qué hace | Valor por defecto |
|---|---|---|
| `edicion` | Identificador de la edición. Se usa en las claves de los contadores locales. | — |
| `numero` | Número de edición que se muestra en la portada. | — |
| `titulo` | Título de la pestaña y `og:title` (lo actualiza el JS). | — |
| `descripcion` | Bajada de la edición. | — |
| `carta` | Texto introductorio de la portada. | — |
| `categorias` | Filtros por rubro que aparecen arriba de las ofertas. | — |
| `sorteoFecha` | Fecha del sorteo. Alimenta el contador "días para el sorteo". | — |
| `sorteoFormUrl` | Link al Google Form del sorteo. **Vacío = sorteo deshabilitado.** | `""` |
| `datosDeEjemplo` | `true` muestra la franja y las etiquetas "Ejemplo". `false` las oculta. | `true` |
| `contactoWhatsapp` | WhatsApp del botón "¿Tenés un comercio?". Solo números con código de país. | `"5491100000000"` (relleno) |
| `pie` | Texto del pie de página. | `"CarsoPlac"` |
| `urlPublica` | URL pública del sitio. Se usa como base para las metaetiquetas OG. | — |
| `statsEndpoint` | URL `/exec` de Google Apps Script para registrar vistas, copias, contactos y compartidos en Google Sheets. | `""` |

### Cada comercio

```json
{
  "id": "evelyn",
  "nombre": "Panadería Evelyn",
  "rubro": "Panadería",
  "categoria": "Comida",
  "iniciales": "PE",
  "logo": "assets/logos/evelyn.png",
  "destacado": true,
  "oferta": "Pan dulce navideño con descuento",
  "detalle": "Reservalo por WhatsApp.",
  "codigo": "REVISTA-EVELYN",
  "vence": "2026-12-23",
  "whatsapp": "5491100000000",
  "premio": "A definir",
  "tip": "El pan dulce se conserva mejor envuelto, en un lugar fresco y seco."
}
```

- `logo` es opcional: si falta o queda vacío, se muestran las `iniciales`.
- `direccion`, `horario` y `maps` son opcionales: si se cargan, muestran dirección, horario y el botón "Cómo llegar" a Google Maps.
- `whatsapp` en `null` muestra "WhatsApp próximamente".
- `categoria` tiene que coincidir con uno de los valores de `categorias` (si no, el filtro no lo encuentra).
- `vence` va en formato `YYYY-MM-DD`. De ahí sale el cartel "Quedan N días" / "Vence hoy".

> **Para probar localmente** usá un servidor estático: `python3 -m http.server 8080`. Con `file://` el `fetch` de `data.json` no funciona.

---

## Antes de publicar con datos reales

La demo actual usa ofertas, códigos y contactos inventados. Antes de poner la revista en producción con información real:

- [ ] **Confirmar con cada comercio su oferta**: texto exacto, porcentaje, condiciones y productos incluidos.
- [ ] **Confirmar el código de descuento**: que sea único, que no se repita con otras ediciones y que el comercio lo reconozca al verlo.
- [ ] **Confirmar la fecha de vencimiento** de cada oferta (`vence`) y ajustarla a la fecha real.
- [ ] **Confirmar el número de WhatsApp** de cada comercio (con código de país, formato `54911...`) y que el mensaje prellenado le sirva.
- [ ] **Confirmar el número de contacto general** (`contactoWhatsapp`) y reemplazar el de relleno `5491100000000`.
- [ ] **Dejar el WhatsApp de cada comercio en `null`** si todavía no quiere recibir consultas.
- [ ] **Revisar los "consejos"** (`tip`) y que no digan nada que el comercio no quiera publicar.
- [ ] **Revisar los premios del sorteo** (`premio`) o quitarlos si todavía no están definidos.
- [ ] **Crear el Google Form del sorteo** y pegar el link en `sorteoFormUrl` (ver la sección siguiente).
- [ ] **Poner `"datosDeEjemplo": false`** en `data.json`. Con esto desaparecen la franja "Demostración…" y las etiquetas "Ejemplo" de las tarjetas.
- [ ] **Actualizar el texto del pie** (`pie`) si el comercio o el proyecto pide otra firma.
- [ ] **Actualizar las metaetiquetas OG** de `index.html` con el dominio final (ver "Imagen para compartir").

Mientras `datosDeEjemplo` sea `true`, la revista deja claro que es una demostración. No publiques con los datos de ejemplo activados.

---

## Cómo crear el Google Form del sorteo

El sitio no guarda datos ni tiene backend: la participación se collecta en un Google Form externo. El sitio solo muestra un botón que abre el formulario en una pestaña nueva.

### 1. Crear el formulario

En [forms.google.com](https://forms.google.com), creá un formulario nuevo con estos campos:

| Campo | Tipo | Obligatorio | Sugerencia |
|---|---|---|---|
| Nombre | Respuesta corta | Sí | "Tu nombre" |
| WhatsApp | Respuesta corta | Sí | "Tu WhatsApp (código de área, sin +)" |
| Comercio donde comprás | Lista desplegable | Sí | Agregá una opción por cada comercio de la edición |
| Consentimiento | Casilla de verificación | Sí | "Acepto que me contacten por WhatsApp por este sorteo y por novedades de la revista" |

La casilla de consentimiento tiene que ser **obligatoria**: es el equivalente al texto que ya se muestra debajo del botón en el sitio.

### 2. Copiar el link

- En el formulario, clic en **⋮ → Compartir → Copiar link**.
- Google devuelve una URL larga tipo `https://docs.google.com/forms/d/e/1FAIpQLSc.../viewform`.
- Conviene usar el link corto: en **⋮ → Compartir**, activá **"Enlace corto"** y copiá ese (`https://forms.gle/xxxxxxx`).

### 3. Pegar el link en el sitio

Editá `data.json` y poné el link en `sorteoFormUrl`:

```json
"sorteoFormUrl": "https://forms.gle/xxxxxxx"
```

- **Con link** → aparece el botón "Quiero participar" que abre el formulario, con el texto de consentimiento debajo.
- **Sin link (vacío)** → el sorteo muestra "El sorteo se habilita pronto" y el botón queda deshabilitado. No se guarda ni se muestra ningún dato.

### 4. Ver las respuestas

Las respuestas quedan en la hoja de cálculo que Google crea junto al formulario. Ahí podés sortear a mano o con una fórmula.


## Contacto de "¿Tenés un comercio?"

El botón "Consultar por WhatsApp" usa el campo `contactoWhatsapp` de `data.json`.

```json
"contactoWhatsapp": "5491112345678"
```

- Solo números, con código de país y sin `+` ni espacios (ej: `5491112345678`).
- Si el valor está **vacío** o es el número de relleno `5491100000000`, el botón queda deshabilitado y muestra "Contacto próximamente".
- Con un número válido, abre WhatsApp con el mensaje "Hola, quiero salir en la próxima edición de la Revista del Barrio" ya escrito.

---

## Pie de página

El pie sale del campo `pie` de `data.json` (por defecto, "Revista del Barrio").

```json
"pie": "Revista del Barrio"
```

La frase " · Muestra de diseño" se agrega automáticamente **solo** cuando `datosDeEjemplo` es `true`. Con datos reales desaparece sola.

---

## Imagen para compartir (Open Graph)

`assets/portada.png` (1200×630) es la imagen que se ve cuando alguien comparte el link por WhatsApp.

### Generarla

La imagen se genera con un script de Node. El PNG ya está commiteado, así que solo hay que correrlo si cambia el diseño o los datos de la edición:

```bash
cd tools
npm install
npm run portada
```

Para cambiar el número de edición o el mes, editá la constante `EDICION` en `tools/generar-portada.js` y volvé a correr el script.

### Metaetiquetas en `index.html`

Las metaetiquetas OG están escritas **a mano en `index.html`**, no en el JSON. Esto es a propósito: WhatsApp y los otros scrapers no ejecutan JavaScript, así que leen el HTML tal cual se sirve.

```html
<meta property="og:image" content="https://tudominio.vercel.app/assets/portada.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="https://tudominio.vercel.app/">
<meta property="og:locale" content="es_AR">
<meta name="twitter:image" content="https://tudominio.vercel.app/assets/portada.png">
```

**Cuando cambies de dominio, actualizá estas cuatro URLs en `index.html`** por la nueva. También actualizá `urlPublica` en `data.json` para que quede consistente.

Requisitos: URL **absoluta** (no sirve una ruta relativa), imagen **PNG o JPG** (los scrapers no aceptan SVG), y tamaño de 1200×630.

### Título y descripción

`og:title` y `og:description` tienen que coincidir con el `<title>` y el `<meta name="description">` de la misma página. El JS actualiza `og:title` y `og:description` con los valores de `data.json` cuando carga, pero conviene que en el HTML estén ya correctos para el caso de que alguien comparta la página antes de que termine de cargar.

---

## Vista comerciantes y estadísticas reales (Google Sheets)

Agregá `?comerciante=1` a la URL para ver los contadores de vistas, clics a WhatsApp y copias de código por comercio:

```
https://tudominio.com/?comerciante=1
```

Por defecto se guarda un respaldo local en `localStorage` (clave `rb_{edicion}_{id}`). Para medir estadísticas reales de todos los visitantes:

1. Creá una hoja en Google Sheets y abrí **Extensiones → Apps Script**.
2. Pegá el código de `tools/apps-script.gs`.
3. Publicá como **Aplicación web** (*Ejecutar como: Yo*, *Acceso: Cualquier persona*).
4. Copiá la URL terminada en `/exec` y pegala en `"statsEndpoint"` dentro de `data.json`.

Con eso, cada vista de tarjeta (una vez por sesión), copia de código, clic a WhatsApp y compartido se guarda en la hoja **Eventos** y se totaliza en **Resumen**, y `?comerciante=1` lee esos totales reales automáticamente.

---

## Cómo desplegar

### Vercel
1. Import Project → Framework Preset: *Other*.
2. Build Command: *vacío* — Output Directory: `.`.
3. Deploy.

### Netlify
1. New site from Git.
2. Build command: *vacío* — Publish directory: `.`.
3. Deploy.

### GitHub Pages
1. Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)`.

### Cualquier hosting estático
Subí `index.html`, `styles.css`, `app.js`, `data.json` y la carpeta `assets/`. La carpeta `tools/` no hace falta publicarla.

---

## Accesibilidad y rendimiento

- HTML semántico, `lang="es"`, labels en los controles, foco visible
- Contraste suficiente en el tema claro, áreas táctiles de 46px o más
- `loading="lazy"` en los logos, fuentes del sistema (sin descargas de webfonts)
- `prefers-reduced-motion` respetado
- Sin dependencias externas ni build
- Hoja de estilos `@media print` para imprimir tarjetas

---

## Licencia

MIT — Usalo libremente para tu barrio.
---