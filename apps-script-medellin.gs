/**
 * ════════════════════════════════════════════════════════════════
 * FAMA i. — Backend del formulario "Quiero mi cupo" (Edición Medellín)
 * Captura: Nombre, Email, Teléfono → guarda en Sheets + avisa por correo.
 *
 * CÓMO CONECTARLO (≈10 min):
 *   1) sheets.google.com (cuenta famaipunto@gmail.com) → hoja nueva
 *      "Leads Medellín". No hace falta crear columnas.
 *   2) Extensiones → Apps Script. Borra todo y pega ESTE archivo. Ctrl+S.
 *   3) Implementar → Nueva implementación → tipo "Aplicación web":
 *        - Ejecutar como: Yo
 *        - Quién tiene acceso: Cualquier persona   (importante, si no falla CORS)
 *      Implementar → autorizar → copia la URL que termina en /exec.
 *   4) En index.html, dentro del <script>, pega esa URL:
 *        var ENDPOINT_URL = "https://script.google.com/macros/s/AKfy.../exec";
 *
 * Mientras ENDPOINT_URL esté vacío, el formulario usa el fallback mailto
 * y el lead igual llega a famaipunto@gmail.com.
 * ════════════════════════════════════════════════════════════════
 */

// ── Configuración ────────────────────────────────────────────────
var EMAIL_DESTINO = 'famaipunto@gmail.com';   // a dónde llegan los avisos
var HOJA          = 'Leads';                   // pestaña donde se guardan

// ── Entrada del formulario (POST) ────────────────────────────────
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    guardarEnHoja(data);
    enviarCorreo(data);
    return responder({ result: 'success' });
  } catch (err) {
    return responder({ result: 'error', message: String(err) });
  }
}

// Prueba: abrir la URL /exec en el navegador debe mostrar {"result":"ok"...}
function doGet() {
  return responder({ result: 'ok', message: 'Endpoint Medellín de FAMA i. activo' });
}

// ── 1) Guardar en Google Sheets ──────────────────────────────────
function guardarEnHoja(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(HOJA) || crearHoja(ss);
  sheet.appendRow([
    new Date(),            // Fecha y Hora
    data.nombre   || '',   // Nombre
    data.email    || '',   // Email
    data.telefono || '',   // Teléfono
    data.origen   || '',   // Origen (qué CTA)
    data.url      || ''    // URL de la página
  ]);
}

function crearHoja(ss) {
  var sheet = ss.insertSheet(HOJA);
  sheet.appendRow(['Fecha y Hora', 'Nombre', 'Email', 'Teléfono', 'Origen', 'URL']);
  sheet.getRange('A1:F1').setFontWeight('bold').setBackground('#000000').setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);
  sheet.setColumnWidths(1, 6, 170);
  return sheet;
}

// ── 2) Correo de notificación ────────────────────────────────────
function enviarCorreo(data) {
  MailApp.sendEmail({
    to: EMAIL_DESTINO,
    subject: '[NUEVO LEAD FAMA i.] Cupo Medellín: ' + (data.nombre || 'Sin nombre'),
    htmlBody: plantillaHTML(data),
    name: 'FAMA i. — Edición Medellín',
    replyTo: data.email || EMAIL_DESTINO
  });
}

function plantillaHTML(data) {
  var filas = [
    ['Nombre', data.nombre],
    ['Email', data.email],
    ['Teléfono', data.telefono],
    ['Origen', data.origen],
    ['Fecha y hora', data.fecha || new Date().toLocaleString()]
  ];
  var cuerpo = filas.map(function (f) {
    return '<tr>'
      + '<td style="padding:11px 16px;border-bottom:1px solid #eee;font-weight:700;'
      +   'color:#5A16E7;white-space:nowrap;vertical-align:top;font-size:13px">' + escapar(f[0]) + '</td>'
      + '<td style="padding:11px 16px;border-bottom:1px solid #eee;color:#111;font-size:14px">' + escapar(f[1]) + '</td>'
      + '</tr>';
  }).join('');

  var tel = String(data.telefono || '').replace(/[^0-9]/g, '');
  var botonWA = tel
    ? '<a href="https://wa.me/' + tel + '" style="display:inline-block;margin-top:22px;'
      + 'background:#5A16E7;color:#fff;text-decoration:none;padding:13px 24px;'
      + 'border-radius:4px;font-weight:700;font-size:14px">Escribir por WhatsApp →</a>'
    : '';

  return ''
    + '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;'
    +   'background:#ffffff;border:1px solid #eee;border-radius:8px;overflow:hidden">'
    +   '<div style="background:#000000;padding:26px;text-align:center">'
    +     '<span style="font-size:28px;font-weight:900;color:#fff;letter-spacing:-1px">'
    +       'fama<span style="color:#5A16E7">i.</span></span>'
    +     '<div style="color:#999;font-size:11px;letter-spacing:3px;margin-top:8px">NUEVO CUPO · MEDELLÍN</div>'
    +   '</div>'
    +   '<div style="padding:26px">'
    +     '<p style="font-size:16px;color:#111;margin:0 0 20px">Un artista quiere su cupo en la Edición Medellín:</p>'
    +     '<table style="width:100%;border-collapse:collapse">' + cuerpo + '</table>'
    +     botonWA
    +   '</div>'
    +   '<div style="background:#f2efea;padding:16px 26px;color:#888;font-size:11px;text-align:center">'
    +     'Enviado automáticamente desde la landing de la Edición Medellín.</div>'
    + '</div>';
}

// ── Utilidades ───────────────────────────────────────────────────
function escapar(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function responder(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
