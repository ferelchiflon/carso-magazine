/* CarsoPlac — lógica. Datos desde data.json */
document.documentElement.classList.add("js");
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const fmt = (iso) => iso.split("-").reverse().join("/");
const daysTo = (iso) => Math.ceil((new Date(iso + "T00:00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);

function vence(iso) {
  const d = daysTo(iso);
  if (d < 0) return { t: "Vencida", c: "", expired: true };
  if (d <= 3) return { t: d === 0 ? "Vence hoy" : `Quedan ${d} días`, c: "danger", expired: false };
  if (d <= 7) return { t: `Quedan ${d} días`, c: "warn", expired: false };
  return { t: `Hasta el ${fmt(iso)}`, c: "ok", expired: false };
}

// Estadísticas: guarda respaldo local y envía a Google Sheets (Apps Script) si statsEndpoint está configurado.
const sk = (ed, id) => `rb_${ed}_${id}`;
let statsEndpoint = "";

function sendStat(ed, id, tipo) {
  if (!statsEndpoint) return;
  const body = JSON.stringify({ edicion: ed, id, tipo, ts: Date.now() });
  try {
    if (navigator.sendBeacon) {
      const ok = navigator.sendBeacon(statsEndpoint, new Blob([body], { type: "text/plain;charset=UTF-8" }));
      if (ok) return;
    }
    fetch(statsEndpoint, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body,
    }).catch(() => {});
  } catch (_) {}
}

function inc(ed, id, tipo) {
  try {
    const k = sk(ed, id), d = JSON.parse(localStorage.getItem(k) || "{}");
    d[tipo] = (d[tipo] || 0) + 1;
    localStorage.setItem(k, JSON.stringify(d));
    if (!statsEndpoint) {
      const el = $$("[data-mstats]").find((m) => m.dataset.mstats === id);
      if (el) el.textContent = formatMstats(d);
    }
  } catch (_) {}
  sendStat(ed, id, tipo);
}

function localStats(ed, id) {
  try { return JSON.parse(localStorage.getItem(sk(ed, id)) || "{}"); } catch (_) { return {}; }
}

function formatMstats(s) {
  return `${s.view || 0} vistas · ${s.wa || 0} contactos · ${s.copy || 0} copias`;
}

async function loadRemoteStats(ed) {
  if (!statsEndpoint) return;
  try {
    const sep = statsEndpoint.includes("?") ? "&" : "?";
    const res = await fetch(`${statsEndpoint}${sep}edicion=${encodeURIComponent(ed)}`, { cache: "no-store" });
    if (!res.ok) return;
    const json = await res.json();
    if (!json || !json.stats) return;
    $$("[data-mstats]").forEach((el) => {
      const s = json.stats[el.dataset.mstats];
      if (s) el.textContent = formatMstats(s);
    });
  } catch (_) {}
}

function safeUrl(u) {
  return typeof u === "string" && /^https?:\/\//i.test(u.trim()) ? u.trim() : null;
}

function card(c, i, ed, vista, ejemplo) {
  const v = vence(c.vence), s = localStats(ed, c.id);
  const wa = c.whatsapp ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`Hola, vi tu oferta en CarsoPlac, código ${c.codigo}`)}` : null;
  const mapsUrl = safeUrl(c.maps) || (c.direccion && c.maps !== false ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.direccion)}` : null);
  const mono = c.logo ? `<img src="${esc(c.logo)}" alt="" loading="lazy">` : esc(c.iniciales);
  const metaRows = [
    c.direccion ? `<span><b>Dirección:</b> ${esc(c.direccion)}</span>` : "",
    c.horario ? `<span><b>Horario:</b> ${esc(c.horario)}</span>` : "",
  ].filter(Boolean).join("");

  return `<article class="card reveal cat-${esc(c.categoria)}${c.destacado ? " wide" : ""}${v.expired ? " expired" : ""}" id="${esc(c.id)}" data-cat="${esc(c.categoria)}" style="--i:${i % 4}">
    <div class="head"><div class="mono" aria-hidden="true">${mono}</div><div><h3>${esc(c.nombre)}</h3><p>${esc(c.rubro)}</p></div></div>
    <div class="tags">${c.destacado ? '<span class="tag star">Destacado</span>' : ""}${ejemplo ? '<span class="tag ejemplo">Ejemplo</span>' : ""}<span class="tag ${v.c}">${v.t}</span></div>
    <p class="oferta">${esc(c.oferta)}</p><p class="detalle">${esc(c.detalle)}</p>
    <div class="code"><code>${esc(c.codigo)}</code>${v.expired
      ? '<button class="btn btn-dark off" type="button" disabled aria-disabled="true">Vencida</button>'
      : `<button class="btn btn-dark" type="button" data-copy="${esc(c.codigo)}" data-id="${esc(c.id)}" aria-label="Copiar código ${esc(c.codigo)}">Copiar</button>`}</div>
    ${c.tip ? `<p class="tip"><b>Consejo:</b> ${esc(c.tip)}</p>` : ""}
    ${metaRows ? `<div class="meta-info">${metaRows}</div>` : ""}
    <div class="actions">${wa ? `<a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener" data-wa="${esc(c.id)}">Escribir por WhatsApp</a>` : '<span class="btn btn-ghost off">WhatsApp próximamente</span>'}${mapsUrl ? `<a class="btn btn-ghost" href="${esc(mapsUrl)}" target="_blank" rel="noopener">Cómo llegar</a>` : ""}<button class="btn btn-ghost" type="button" data-link="${esc(c.id)}" data-name="${esc(c.nombre)}" aria-label="Compartir oferta de ${esc(c.nombre)}">Compartir</button></div>
    ${vista ? `<p class="mstats" data-mstats="${esc(c.id)}">${formatMstats(s)}</p>` : ""}
  </article>`;
}

function flashBtn(b, msg, orig) {
  b.textContent = msg;
  b.classList.add("ok");
  setTimeout(() => { b.textContent = orig; b.classList.remove("ok"); }, 1800);
}

function initActions(ed) {
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) { b.textContent = "Anotalo"; return; }
    inc(ed, b.dataset.id, "copy");
    flashBtn(b, "Copiado", "Copiar");
  }));
  $$("[data-wa]").forEach((a) => a.addEventListener("click", () => inc(ed, a.dataset.wa, "wa")));
  $$("[data-link]").forEach((b) => b.addEventListener("click", async () => {
    const id = b.dataset.link;
    const url = new URL(location.href);
    url.hash = id;
    inc(ed, id, "share");
    try {
      if (navigator.share) {
        await navigator.share({ title: b.dataset.name, text: `Mirá esta oferta en CarsoPlac`, url: url.href });
        return;
      }
      await navigator.clipboard.writeText(url.href);
      flashBtn(b, "Link copiado", "Compartir");
    } catch (_) {}
  }));
}

let applyFilter = () => {};

function initChips(cats) {
  const box = $("#chips"), countEl = $("#filter-count"), emptyEl = $("#empty-filter");
  box.innerHTML = ["Todos", ...cats].map((c, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-f="${esc(c)}">${esc(c)}</button>`).join("");

  applyFilter = (cat) => {
    $$(".chip", box).forEach((x) => x.setAttribute("aria-pressed", x.dataset.f === cat));
    let visibles = 0;
    $$(".card").forEach((c) => {
      const show = cat === "Todos" || c.dataset.cat === cat;
      c.hidden = !show;
      if (show) visibles++;
    });
    if (countEl) {
      const label = visibles === 1 ? "oferta" : "ofertas";
      countEl.textContent = `Mostrando ${visibles} ${label}${cat !== "Todos" ? ` en ${cat}` : ""}`;
    }
    if (emptyEl) emptyEl.hidden = visibles > 0;
  };

  box.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) applyFilter(b.dataset.f);
  });
  applyFilter("Todos");
}

function focusHashCard() {
  const id = decodeURIComponent(location.hash.replace(/^#/, "")).trim();
  $$(".card.is-target").forEach((el) => el.classList.remove("is-target"));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target || !target.classList.contains("card")) return;
  if (target.hidden) applyFilter("Todos");
  target.classList.add("is-target");
  target.scrollIntoView({ behavior: "smooth", block: "center" });
}

function initViews(ed) {
  const cards = $$(".card[id]");
  if (!cards.length) return;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const id = e.target.id;
      io.unobserve(e.target);
      try {
        const key = `rb_seen_${ed}_${id}`;
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch (_) {}
      inc(ed, id, "view");
    });
  }, { threshold: 0.4 });
  cards.forEach((el) => io.observe(el));
}

function initReveal() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));
}

function initShare(titulo) {
  $("#btn-share").addEventListener("click", async () => {
    const data = { title: titulo, text: "Mirá las ofertas de CarsoPlac", url: location.href };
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
  a.href = `https://wa.me/${val}?text=${encodeURIComponent("Hola, quiero salir en la próxima edición de CarsoPlac")}`;
}

function sortComercios(items) {
  return [...items].sort((a, b) => {
    const da = daysTo(a.vence), db = daysTo(b.vence);
    const ea = da < 0 ? 1 : 0, eb = db < 0 ? 1 : 0;
    if (ea !== eb) return ea - eb; // activas primero, vencidas al final
    const feat = !!b.destacado - !!a.destacado;
    if (feat !== 0) return feat; // destacados primero
    return ea ? db - da : da - db; // activas por vencimiento próximo primero
  });
}

async function init() {
  try {
    const res = await fetch("data.json", { cache: "no-store" });
    if (!res.ok) throw new Error("No se pudo cargar data.json");
    const data = await res.json(), ed = data.edicion || "ed";
    statsEndpoint = (data.statsEndpoint || "").trim();
    const list = sortComercios(data.comercios || []);
    const vista = new URLSearchParams(location.search).has("comerciante");
    const ejemplo = data.datosDeEjemplo === true;

    document.title = data.titulo || document.title;
    $("#numero").textContent = data.numero || "";
    $("#carta").textContent = data.carta || "";
    $("#st-com").textContent = list.length; $("#st-of").textContent = list.length;
    const d = data.sorteoFecha ? daysTo(data.sorteoFecha) : null;
    const stDias = $("#st-dias"), stDiasLbl = $("#st-dias-lbl");
    if (d !== null && d >= 0) {
      stDias.textContent = d;
      stDias.classList.remove("is-text");
      if (stDiasLbl) { stDiasLbl.hidden = false; stDiasLbl.textContent = d === 1 ? "día para el sorteo" : "días para el sorteo"; }
    } else if (d !== null && d < 0) {
      stDias.textContent = "Sorteo realizado";
      stDias.classList.add("is-text");
      if (stDiasLbl) stDiasLbl.hidden = true;
    } else {
      stDias.textContent = "–";
      stDias.classList.remove("is-text");
      if (stDiasLbl) stDiasLbl.hidden = false;
    }

    // Franja y etiquetas de "ejemplo" (solo con datos de ejemplo)
    if (ejemplo) { const b = $("#demo-banner"); if (b) b.hidden = false; }

    // Pie de página
    const pie = $("#pie"); if (pie) pie.textContent = data.pie || "CarsoPlac";
    const pieDemo = $("#pie-demo"); if (pieDemo) pieDemo.hidden = !ejemplo;

    initContacto(data.contactoWhatsapp);

    $("#pages").innerHTML = list.map((c, i) => card(c, i, ed, vista, ejemplo)).join("");
    initChips(data.categorias || []);
    initActions(ed);
    initShare(data.titulo);
    initTop();
    initSorteo(data.sorteoFormUrl);
    initReveal();
    initViews(ed);
    focusHashCard();
    addEventListener("hashchange", focusHashCard);
    if (vista) loadRemoteStats(ed);
  } catch (err) {
    console.error(err);
    $("#pages").innerHTML = '<p class="grid-status">No se pudieron cargar las ofertas. Recargá la página.</p>';
    initReveal(); initTop();
  }
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
