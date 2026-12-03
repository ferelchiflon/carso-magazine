# CarsoPlac · Red de Comercios

Revista digital de ofertas con código para comercios de Argentina. Mobile-first, sin frameworks y sin build.
HTML, CSS y JS puros. Única dependencia externa: la fuente **Inter** de Google Fonts (con `preconnect` y `display=swap`).

---

## Estructura del proyecto

```
.
├── index.html          # Página principal (incluye los meta tags de Open Graph)
├── bases.html          # Bases y condiciones del sorteo
├── logo.png            # Logo de CarsoPlac (cabecera)
├── styles.css          # Estilos: variables, tema claro cálido, impresión
├── app.js              # Lógica: fetch data.json, render, filtros, WhatsApp, copy, sorteo
├── data.json           # Datos de la edición (periodo, comercios, ofertas, códigos, textos)
├── assets/
│   ├── portada.png     # Imagen 1200x630 para compartir (Open Graph)
│   ├── portada.svg     # Borrador anterior de la portada (no se usa en el sitio)
│   └── ...             # Logos de comercios (opcional)
└── tools/              # Utilidades de diseño y estadísticas (no se publican en el sitio)
    ├── generar-portada.js
    ├── apps-script.gs  # Backend opcional de estadísticas en Google Sheets
    └── package.json
```

---

## Cómo cargar una edición nueva

Todo lo editable está en `data.json`. Para una edición nueva, cambiá los campos globales y la lista de comercios.

```json
{
  "edicion": "2027-01",
  "numero": "Nº 02",
  "periodo": "Enero 2027",
  "titulo": "CarsoPlac · Enero 2027",
  "descripcion": "Ofertas con código de comercios de tu zona y un sorteo.",
  "sorteoFecha": "2027-01-31",
  "sorteoFormUrl": "",
  "datosDeEjemplo": true,
  "contactoWhatsapp": "5491100000000",
  "pie": "CarsoPlac",
  "vigencia": "Ofertas vigentes hasta el 31/01/2027 · Sorteo: 31/01/2027",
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
| `periodo` | Periodo visible de la edición (ej. `"Diciembre 2026"`). El JS lo escribe junto al número en la portada; si falta, queda el texto del HTML. | Texto del HTML |
| `titulo` | Título de la pestaña del navegador (`document.title`, lo actualiza el JS). Las metas OG van fijas en `index.html`. | — |
| `descripcion` | Bajada de la edición. | — |
| `carta` | Texto introductorio de la portada. | — |
| `categorias` | Filtros por rubro que aparecen arriba de las ofertas. | — |
| `sorteoFecha` | Fecha del sorteo. Alimenta el contador "días para el sorteo". | — |
| `sorteoFormUrl` | Link al Google Form del sorteo. **Vacío = sorteo deshabilitado.** | `""` |
| `datosDeEjemplo` | `true` muestra la franja y las etiquetas "Ejemplo". `false` las oculta. | `true` |
| `contactoWhatsapp` | WhatsApp del botón "¿Tenés un comercio?". Solo números con código de país. | `"5491100000000"` (relleno) |
| `pie` | Texto del pie de página. | `"CarsoPlac"` |
| `vigencia` | Texto de vigencia del pie (ofertas y sorteo). Si falta, se calcula solo con el `vence` más lejano de los comercios. | Automático |
| `urlPublica` | URL canónica del sitio. **No la lee el JS**: es la referencia para escribir a mano `og:url`, `og:image` y `twitter:image` en `index.html` (ver "Imagen para compartir"). | — |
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
  "nota": "Aclaración de transparencia (opcional).",
  "tip": "El pan dulce se conserva mejor envuelto, en un lugar fresco y seco."
}
```

- `logo` es opcional: si falta o queda vacío, se muestran las `iniciales`.
- `nota` es opcional: si se carga, se muestra como aclaración "Transparencia" en la tarjeta. Se usa en CarsoPlac para aclarar que organiza la revista y también participa como comercio.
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

El sitio no guarda datos ni tiene backend: la participación se recibe en un Google Form externo. El sitio solo muestra un botón que abre el formulario en una pestaña nueva.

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
- Con un número válido, abre WhatsApp con el mensaje "Hola, quiero salir en la próxima edición de CarsoPlac" ya escrito.

---

## Pie de página

El pie sale del campo `pie` de `data.json` (por defecto, "CarsoPlac").

```json
"pie": "CarsoPlac"
```

La frase " · Muestra de diseño" se agrega automáticamente **solo** cuando `datosDeEjemplo` es `true`. Con datos reales desaparece sola.

La línea de vigencia sale del campo `vigencia` de `data.json`; si no está, se calcula sola con el `vence` más lejano de los comercios ("ofertas válidas hasta el…"). En la edición actual la oferta de CarsoPlac vence el **15/01/2027**, después del sorteo (**24/12/2026**), así que el texto explícito menciona ambas fechas para evitar confusiones:

```json
"vigencia": "Ofertas vigentes hasta el 15/01/2027 · Sorteo: 24/12/2026"
```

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

El script toma `numero` y `periodo` de `data.json` automáticamente. Para cambiar el resto del texto o el diseño, editá la constante `EDICION` en `tools/generar-portada.js` y volvé a correrlo.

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

**Cuando cambies de dominio, actualizá estas tres URLs en `index.html`** por la nueva, usando como referencia `urlPublica` de `data.json` (actualizala también para que quede consistente). `urlPublica` no se lee desde el código: es el valor de referencia para mantener sincronizadas las metas.

Requisitos: URL **absoluta** (no sirve una ruta relativa), imagen **PNG o JPG** (los scrapers no aceptan SVG), y tamaño de 1200×630.

### Título, descripción y periodo

`og:title`, `og:description`, `og:image`, `og:url` y `twitter:image` van **fijos en el HTML**: los scrapers de WhatsApp y otras redes no ejecutan JavaScript, así que cualquier actualización por JS no tendría efecto para ellos. El JS **no toca ninguna meta `og:*` ni `twitter:*`**: solo actualiza `document.title` (la pestaña del navegador) con el campo `titulo` de `data.json`.

Conviene que `og:title` coincida con el `<title>` y que `og:description` coincida con el `<meta name="description">` de la misma página.

El **periodo** de la edición ("Diciembre 2026") se gestiona desde el campo `periodo` de `data.json`: al cargar, el JS lo escribe en la portada junto al número de edición. Para la edición 02 no hace falta tocar el HTML visible; solo hay que actualizar a mano `<title>` y `og:title` si querés que la pestaña inicial y las vistas previas de WhatsApp muestren el nuevo periodo (son estáticos por lo explicado arriba).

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
- `loading="lazy"` en los logos; fuente Inter desde Google Fonts con `preconnect` y `display=swap`
- `prefers-reduced-motion` respetado
- Sin frameworks ni build; única dependencia externa: Google Fonts (Inter)
- Hoja de estilos `@media print` para imprimir tarjetas

---

## Licencia

MIT — Usalo libremente para tu barrio.
---