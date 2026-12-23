/*
 * Guarda en Google Sheets los contactos del formulario de la web de API.
 *
 * CÓMO INSTALARLO
 * 1. Crea un Google Sheet nuevo (por ejemplo, "Contactos web API").
 *    No hace falta armar nada adentro: la hoja "Contactos" y sus títulos
 *    se crean solos con el primer envío.
 * 2. En ese Sheet, abre Extensiones > Apps Script.
 * 3. Borra lo que aparezca, pega todo este archivo y guarda.
 * 4. Haz clic en Implementar > Nueva implementación. En el engranaje elige
 *    "Aplicación web" y configura:
 *      - Ejecutar como: Yo
 *      - Quién tiene acceso: Cualquier usuario
 *        (no "Cualquier usuario con cuenta de Google": así no se guardaría nada)
 * 5. Haz clic en Implementar y autoriza los permisos que pide Google.
 * 6. Copia la URL de la aplicación web (termina en /exec) y pégala en
 *    SHEET_URL, al principio de contacto.js.
 * 7. Envía una prueba desde la web y revisa que aparezca la fila.
 *
 * SI CAMBIAS ESTE CÓDIGO: guardar no alcanza. Ve a Implementar > Gestionar
 * implementaciones > Editar (lápiz) > Versión: Nueva versión > Implementar.
 * Así se mantiene la misma URL.
 */

const HOJA = "Contactos";
const TITULOS = ["Fecha", "Nombre completo", "Empresa", "Rubro", "Email", "Teléfono", "Mensaje", "Sitio web", "Instagram"];

function doPost(e) {
  const datos = (e && e.parameter) || {};

  // La URL es pública: se ignoran los envíos sin los datos mínimos
  if (!datos.nombre || !datos.email) return responder({ ok: false });

  obtenerHoja().appendRow([
    leerFecha(datos.fecha),
    comoTexto(datos.nombre),
    comoTexto(datos.empresa),
    comoTexto(datos.rubro),
    comoTexto(datos.email),
    comoTexto(datos.telefono),
    comoTexto(datos.mensaje),
    comoTexto(datos.web),
    comoTexto(datos.instagram)
  ]);

  return responder({ ok: true });
}

function obtenerHoja() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(TITULOS);
    hoja.setFrozenRows(1);
    hoja.getRange("A2:A").setNumberFormat("dd/mm/yyyy hh:mm:ss");
  }
  return hoja;
}

// La web manda la fecha en formato ISO; el Sheet la muestra en su propia zona horaria
function leerFecha(valor) {
  const fecha = new Date(valor);
  return isNaN(fecha.getTime()) ? new Date() : fecha;
}

// El apóstrofo inicial (no se ve en la celda) hace que Sheets lo tome como texto:
// conserva el "+" y los ceros del teléfono, y evita que alguien inyecte fórmulas
function comoTexto(valor) {
  const texto = String(valor || "").trim().slice(0, 5000);
  return texto ? "'" + texto : "";
}

function responder(resultado) {
  return ContentService
    .createTextOutput(JSON.stringify(resultado))
    .setMimeType(ContentService.MimeType.JSON);
}
