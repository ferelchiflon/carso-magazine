/* Revista del Barrio — lógica. Datos desde data.json */
document.documentElement.classList.add("js");
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const fmt = (iso) => iso.split("-").reverse().join("/");
const daysTo = (iso) => Math.ceil((new Date(iso + "T00:00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);

function vence(iso) {
  const d = daysTo(iso);
  if (d < 0) return { t: "Vencida", c: "" };
  if (d <= 3) return { t: d === 0 ? "Vence hoy" : `Quedan ${d} días`, c: "danger" };
  if (d <= 7) return { t: `Quedan ${d} días`, c: "warn" };
  return { t: `Hasta el ${fmt(iso)}`, c: "ok" };
}

// Contadores locales (demo para el comerciante). TODO: enviar a Google Sheets (Apps Script)
const sk = (ed, id) => `rb_${ed}_${id}`;
function inc(ed, id, tipo) { try { const k = sk(ed, id), d = JSON.parse(localStorage.getItem(k) || "{}"); d[tipo] = (d[tipo] || 0) + 1; localStorage.setItem(k, JSON.stringify(d)); } catch (_) {} }
function stats(ed, id) { try { return JSON.parse(localStorage.getItem(sk(ed, id)) || "{}"); } catch (_) { return {}; } }

function card(c, i, ed, vista, ejemplo) {
  const v = vence(c.vence), s = stats(ed, c.id);
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`Hola, vi tu oferta en la Revista del Barrio, código ${c.codigo}`)}` : null;
  const mono = c.logo ? `<img src="${esc(c.logo)}" alt="" loading="lazy">` : esc(c.iniciales);
  return `<article class="card reveal cat-${esc(c.categoria)}${c.destacado ? " wide" : ""}" id="${esc(c.id)}" data-cat="${esc(c.categoria)}" style="--i:${i % 4}">
    <div class="head"><div class="mono" aria-hidden="true">${mono}</div><div><h3>${esc(c.nombre)}</h3><p>${esc(c.rubro)}</p></div></div>
    <div class="tags">${c.destacado ? '<span class="tag star">Destacado</span>' : ""}${ejemplo ? '<span class="tag ejemplo">Ejemplo</span>' : ""}<span class="tag ${v.c}">${v.t}</span></div>
    <p class="oferta">${esc(c.oferta)}</p><p class="detalle">${esc(c.detalle)}</p>
    <div class="code"><code>${esc(c.codigo)}</code><button class="btn btn-dark" type="button" data-copy="${esc(c.codigo)}" data-id="${esc(c.id)}" aria-label="Copiar código ${esc(c.codigo)}">Copiar</button></div>
    ${c.tip ? `<p class="tip"><b>Consejo:</b> ${esc(c.tip)}</p>` : ""}
    <div class="actions">${wa ? `<a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener" data-wa="${esc(c.id)}">Escribir por WhatsApp</a>` : '<span class="btn btn-ghost off">WhatsApp próximamente</span>'}</div>
    ${vista && (s.wa || s.copy) ? `<p class="mstats">${s.wa || 0} contactos · ${s.copy || 0} copias</p>` : ""}
  </article>`;
}

function initCopy(ed) {
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) { b.textContent = "Anotalo"; return; }
    inc(ed, b.dataset.id, "copy"); b.textContent = "Copiado"; b.classList.add("ok");
    setTimeout(() => { b.textContent = "Copiar"; b.classList.remove("ok"); }, 1800);
  }));
  $$("[data-wa]").forEach((a) => a.addEventListener("click", () => inc(ed, a.dataset.wa, "wa")));
}

function initChips(cats) {
  const box = $("#chips");
  box.innerHTML = ["Todos", ...cats].map((c, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-f="${esc(c)}">${esc(c)}</button>`).join("");
  box.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    $$(".chip", box).forEach((x) => x.setAttribute("aria-pressed", x === b));
    $$(".card").forEach((c) => { c.hidden = b.dataset.f !== "Todos" && c.dataset.cat !== b.dataset.f; });
  });
}

function initReveal() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));
}

function initShare(titulo) {
  $("#btn-share").addEventListener("click", async () => {
    const data = { title: titulo, text: "Mirá las ofertas del barrio", url: location.href };
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); $("#btn-share").textContent = "Link copiado"; } } catch (_) {}
  });
}

function initTop() {
  const b = $("#btn-top");
  addEventListener("scroll", () => b.classList.toggle("visible", scrollY > 400), { passive: true });
  b.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
}

// Sorteo: el formulario vive en Google Forms. Acá solo mostramos el CTA.
function initSorteo(url) {
  const box = $("#sorteo-cta");
  if (!box) return;
  const consentimiento = "Al participar aceptás que te contactemos por WhatsApp por este sorteo y por novedades de la revista. No compartimos tus datos con terceros.";
  if (url && url.trim()) {
    box.className = "sorteo-cta";
    box.innerHTML = `<a class="btn btn-dark" href="${esc(url)}" target="_blank" rel="noopener">Quiero participar</a><p class="sorteo-consent">${consentimiento}</p>`;
  } else {
    box.className = "sorteo-cta sorteo-pending";
    box.innerHTML = `<p class="sorteo-consent">El sorteo se habilita pronto.</p><button class="btn btn-dark off" type="button" disabled aria-disabled="true">Quiero participar</button>`;
  }
}

// Contacto para comercios: si el número es de relleno, se deshabilita.
function initContacto(tel) {
  const a = $("#biz-wa");
  if (!a) return;
  const relleno = "5491100000000";
  const val = (tel || "").trim();
  if (!val || val === relleno) {
    a.classList.add("off");
    a.setAttribute("aria-disabled", "true");
    a.removeAttribute("href");
    a.textContent = "Contacto próximamente";
    return;
  }
  a.href = `https://wa.me/${val}?text=${encodeURIComponent("Hola, quiero salir en la próxima edición de la Revista del Barrio")}`;
}

async function init() {
  try {
    const res = await fetch("data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar data.json");
    const data = await res.json(), ed = data.edicion || "ed";
    const list = [...(data.comercios || [])].sort((a, b) => !!b.destacado - !!a.destacado);
    const vista = new URLSearchParams(location.search).has("comerciante");
    const ejemplo = data.datosDeEjemplo === true;

    document.title = data.titulo || document.title;
    $("#numero").textContent = data.numero || "";
    $("#carta").textContent = data.carta || "";
    $("#st-com").textContent = list.length; $("#st-of").textContent = list.length;
    const d = data.sorteoFecha ? daysTo(data.sorteoFecha) : null;
    $("#st-dias").textContent = d !== null && d >= 0 ? d : "–";

    // Franja y etiquetas de "ejemplo" (solo con datos de ejemplo)
    if (ejemplo) { const b = $("#demo-banner"); if (b) b.hidden = false; }

    // Pie de página
    const pie = $("#pie"); if (pie) pie.textContent = data.pie || "Revista del Barrio";
    const pieDemo = $("#pie-demo"); if (pieDemo) pieDemo.hidden = !ejemplo;

    initContacto(data.contactoWhatsapp);

    $("#pages").innerHTML = list.map((c, i) => card(c, i, ed, vista, ejemplo)).join("");
    initChips(data.categorias || []); initCopy(ed); initShare(data.titulo); initTop(); initSorteo(data.sorteoFormUrl); initReveal();
  } catch (err) {
    console.error(err);
    $("#pages").innerHTML = '<p class="detalle">No se pudieron cargar las ofertas. Recargá la página.</p>';
    initReveal(); initTop();
  }
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
