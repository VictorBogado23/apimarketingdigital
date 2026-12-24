/* Medición: clics en WhatsApp. Google Tag Manager (GTM-W8TJW9F4) está en el <head> de cada página. */

window.dataLayer = window.dataLayer || [];

/* Evento "whatsapp_click": cualquier link a WhatsApp, en cualquier página */
document.addEventListener("click", function (e) {
  const link = e.target.closest && e.target.closest("a[href]");
  if (!link || !/^(https?:\/\/(wa\.me|(api|web|chat)\.whatsapp\.com)\/|whatsapp:)/i.test(link.href)) return;
  window.dataLayer.push({ event: "whatsapp_click", link_url: link.href.split("?")[0], page_path: location.pathname });
});
