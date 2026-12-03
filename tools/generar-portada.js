/*
 * CarsoPlac — generador de la imagen para compartir (Open Graph).
 *
 * Genera assets/portada.png (1200x630) con los colores de la marca.
 * El PNG queda commiteado: solo volvé a correrlo si cambia el diseño
 * o los datos de la edición.
 *
 * Uso:
 *   cd tools
 *   npm install
 *   npm run portada
 *
 * Para cambiar el texto de la edición, editá "numero" y "periodo" en
 * ../data.json (se leen automáticamente). Si no existe data.json, se
 * usan los valores de EDICION más abajo.
 */

const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

// --- Datos de la edición (valores por defecto si no hay data.json) ---
const EDICION = {
  numero: "Nº 01",
  periodo: "Diciembre 2026",
  titulo: "CarsoPlac",
  bajada: "Red de Comercios · Ofertas con código de tu zona",
};

// Toma el número y el periodo de la edición actual desde data.json.
try {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data.json"), "utf8"));
  if (data.numero) EDICION.numero = data.numero;
  if (data.periodo) EDICION.periodo = data.periodo;
} catch (_) {
  // Sin data.json se usan los valores de EDICION.
}

// --- Paleta de la marca ---
const ROJO = "#B81D24";
const ROJO_OSCURO = "#8E141A";
const BLANCO = "#FFFFFF";
const CARBON = "#141414";

const W = 1200;
const H = 630;

// Texturas: líneas finas como alusión a rayas de papel / serigrafía
function textura() {
  let out = "";
  for (let x = 0; x < W; x += 14) {
    out += `<rect x="${x}" y="0" width="1" height="${H}" fill="${BLANCO}" fill-opacity="0.06"/>`;
  }
  return out;
}

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="fondo" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${ROJO}"/>
      <stop offset="100%" stop-color="${ROJO_OSCURO}"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#fondo)"/>
  ${textura()}

  <!-- Marco -->
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${BLANCO}" stroke-opacity="0.35" stroke-width="2"/>

  <!-- Franja superior: número y mes -->
  <text x="90" y="132" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="6" fill="${BLANCO}" fill-opacity="0.92">${EDICION.numero.toUpperCase()} &#183; ${EDICION.periodo.toUpperCase()}</text>
  <line x1="90" y1="158" x2="${W - 90}" y2="158" stroke="${BLANCO}" stroke-opacity="0.35" stroke-width="2"/>

  <!-- Título -->
  <text x="90" y="300" font-family="Inter, Arial, sans-serif" font-size="108" font-weight="900" fill="${BLANCO}" letter-spacing="-2">${EDICION.titulo.toUpperCase()}</text>

  <!-- Bajada -->
  <text x="90" y="378" font-family="Inter, Arial, sans-serif" font-size="36" font-weight="600" fill="${BLANCO}" fill-opacity="0.92">${EDICION.bajada}</text>

  <!-- Pie: llamada a la acción -->
  <text x="90" y="490" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="500" fill="${BLANCO}" fill-opacity="0.85">Mostrá el código en el local y participá del sorteo</text>

  <!-- Bloque decorativo inferior -->
  <rect x="90" y="522" width="132" height="6" fill="${CARBON}"/>
  <text x="90" y="566" font-family="Inter, Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="3" fill="${BLANCO}" fill-opacity="0.8">CARSOPLAC · CONSTRUÍ TU REALIDAD</text>
</svg>`;

const salida = path.join(__dirname, "..", "assets", "portada.png");

sharp(Buffer.from(svg))
  .png({ compressionLevel: 9, quality: 90 })
  .toFile(salida)
  .then((info) => {
    console.log(`Portada generada: ${salida}`);
    console.log(`Tamaño: ${info.width}x${info.height} px — ${(info.size / 1024).toFixed(1)} KB`);
  })
  .catch((err) => {
    console.error("No se pudo generar la portada:", err.message);
    process.exit(1);
  });