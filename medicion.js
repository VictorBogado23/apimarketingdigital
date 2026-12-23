/* Medición: Google Tag Manager y clics en WhatsApp. Se carga en todas las páginas. */

const GTM_ID = "[GTM-XXXXXXX]"; // reemplazar por el ID que pase Victor, sin corchetes. Mientras tanto, GTM no se carga.

window.dataLayer = window.dataLayer || [];

if (/^GTM-[A-Z0-9]+$/.test(GTM_ID)) {
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const gtm = document.createElement("script");
  gtm.async = true;
  gtm.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
  document.head.appendChild(gtm);
}

/* Evento "whatsapp_click": cualquier link a WhatsApp, en cualquier página */
document.addEventListener("click", function (e) {
  const link = e.target.closest && e.target.closest("a[href]");
  if (!link || !/^(https?:\/\/(wa\.me|(api|web|chat)\.whatsapp\.com)\/|whatsapp:)/i.test(link.href)) return;
  window.dataLayer.push({ event: "whatsapp_click", link_url: link.href.split("?")[0], page_path: location.pathname });
});
