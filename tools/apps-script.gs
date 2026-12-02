/**
 * CarsoPlac — Google Apps Script para estadísticas reales por comercio.
 *
 * Cómo instalarlo (2 minutos):
 * 1. Creá una hoja de cálculo en Google Sheets (sheets.google.com).
 * 2. Abrí Extensiones → Apps Script y pegá todo este archivo.
 * 3. Guardar → Implementar → Nueva implementación → Tipo: "Aplicación web".
 *    - Ejecutar como: "Yo"
 *    - Quién tiene acceso: "Cualquier persona"
 * 4. Copiá la URL terminada en /exec y pegala en "statsEndpoint" dentro de data.json.
 */

const HOJA_EVENTOS = "Eventos";
const HOJA_RESUMEN = "Resumen";
const TIPOS_VALIDOS = { view: true, copy: true, wa: true, share: true };

function obtenerHoja(ss, nombre, encabezados) {
  let sheet = ss.getSheetByName(nombre);
  if (!sheet) {
    sheet = ss.insertSheet(nombre);
    sheet.appendRow(encabezados);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(5000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const edicion = String(data.edicion || "").trim().slice(0, 40);
    const id = String(data.id || "").trim().slice(0, 60);
    const tipo = String(data.tipo || "").trim();

    if (!edicion || !id || !TIPOS_VALIDOS[tipo]) {
      return jsonOut({ ok: false, error: "Payload inválido" });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const eventos = obtenerHoja(ss, HOJA_EVENTOS, ["Fecha", "Edición", "Comercio", "Evento"]);
    eventos.appendRow([new Date(), edicion, id, tipo]);

    const resumen = obtenerHoja(ss, HOJA_RESUMEN, ["Edición", "Comercio", "Vistas", "Copias", "WhatsApp", "Compartidos"]);
    const filas = resumen.getDataRange().getValues();
    let filaIdx = -1;
    for (let i = 1; i < filas.length; i++) {
      if (String(filas[i][0]) === edicion && String(filas[i][1]) === id) {
        filaIdx = i + 1;
        break;
      }
    }

    const colPorTipo = { view: 3, copy: 4, wa: 5, share: 6 };
    if (filaIdx === -1) {
      const nueva = [edicion, id, 0, 0, 0, 0];
      nueva[colPorTipo[tipo] - 1] = 1;
      resumen.appendRow(nueva);
    } else {
      const cell = resumen.getRange(filaIdx, colPorTipo[tipo]);
      cell.setValue((Number(cell.getValue()) || 0) + 1);
    }

    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    const edicion = String((e && e.parameter && e.parameter.edicion) || "").trim();
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const resumen = ss.getSheetByName(HOJA_RESUMEN);
    const stats = {};

    if (resumen) {
      const filas = resumen.getDataRange().getValues();
      for (let i = 1; i < filas.length; i++) {
        const [ed, id, view, copy, wa, share] = filas[i];
        if (edicion && String(ed) !== edicion) continue;
        stats[String(id)] = {
          view: Number(view) || 0,
          copy: Number(copy) || 0,
          wa: Number(wa) || 0,
          share: Number(share) || 0,
        };
      }
    }

    return jsonOut({ ok: true, edicion, stats });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
