/* Widget de WhatsApp (WaLead). Se carga en todas las páginas del sitio; acá se cambian sus textos y colores.
   Repo del widget: VictorBogado23/walead-widget. Carga siempre la última versión publicada.
   No guarda los datos: publica "walead_submit" en el dataLayer y GTM decide adónde van. */

window.WALEAD_CONFIG = {
  phone: "5493795024841", // si cambia, actualizar también contacto.js y los links wa.me
  name: "API Marketing Digital",
  color: "#0CC0DF",
  theme: "light",
  avatar: new URL("logo.svg", document.currentScript.src).href,
  greeting: "¡Hola! 👋 Déjanos tu email y tu WhatsApp y seguimos la conversación por ahí.",
  template: "¡Hola! Vengo de la web de API y quiero hacer una consulta."
};

(function () {
  const widget = document.createElement("script");
  widget.async = true;
  // La fecha y hora hacen que el navegador busque una versión nueva como mucho una vez por hora
  widget.src = "https://cdn.jsdelivr.net/gh/VictorBogado23/walead-widget@main/widget.min.js?d=" + new Date().toISOString().slice(0, 13);
  document.head.appendChild(widget);
})();
