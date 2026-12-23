/* Formulario de contacto: valida, guarda en Google Sheets, avisa a GTM y abre WhatsApp */

const SHEET_URL = "https://script.google.com/macros/s/AKfycbyS8-zGKK8gcFdItnwLjdMgQY95PPQ51on5KshILCUVqZEXc3VKcx4RlIiJlXa8YDtaXA/exec"; // termina en /exec (pasos en apps-script/Code.gs)
const WHATSAPP = "5493795024841"; // si cambia, actualizar también los links wa.me de todas las páginas

(function () {
  const ESPERA_MAXIMA = 3000; // ms que esperamos al Sheet antes de ir a WhatsApp

  const form = document.getElementById("form-contacto");
  if (!form) return;
  const boton = form.querySelector('button[type="submit"]');
  const textoBoton = boton.textContent;

  const obligatorios = {
    nombre: "Escribe tu nombre.",
    empresa: "Escribe el nombre de tu empresa.",
    rubro: "Cuéntanos a qué se dedica tu empresa.",
    email: "Escribe tu email.",
    telefono: "Escribe tu teléfono."
  };

  // Los errores se muestran debajo de cada campo, no con los globos del navegador
  form.noValidate = true;

  function buscarError(campo) {
    const valor = campo.value.trim();
    if (!valor) return obligatorios[campo.name];
    // Además de lo que valida el navegador, el dominio tiene que tener un punto (empresa.com, no empresa)
    if (campo.name === "email" && (!campo.validity.valid || !/@[^@\s]+\.[^@\s.]+$/.test(valor))) {
      return "Revisa el email: debería ser como nombre@empresa.com.";
    }
    if (campo.name === "telefono" && valor.replace(/\D/g, "").length < 8) {
      return "Revisa el teléfono: inclúyelo con código de área.";
    }
    return "";
  }

  function mostrarError(campo, texto) {
    const error = document.getElementById(campo.name + "-error");
    error.textContent = texto;
    error.hidden = !texto;
    if (texto) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
  }

  function validar() {
    let primero = null;
    Object.keys(obligatorios).forEach(function (nombre) {
      const campo = form.elements[nombre];
      const texto = buscarError(campo);
      mostrarError(campo, texto);
      if (texto && !primero) primero = campo;
    });
    if (primero) primero.focus();
    return !primero;
  }

  function enviarAlSheet(datos) {
    return fetch(SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      keepalive: true, // si tarda más de 3 s, el envío sigue aunque ya estemos yendo a WhatsApp
      body: new URLSearchParams(datos)
    });
  }

  // Al corregir un campo marcado, el error se va solo
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") && !buscarError(e.target)) mostrarError(e.target, "");
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (boton.disabled || !validar()) return;

    boton.disabled = true;
    boton.textContent = "Enviando...";

    const datos = { fecha: new Date().toISOString() };
    ["nombre", "empresa", "rubro", "web", "instagram", "email", "telefono", "mensaje"].forEach(function (nombre) {
      datos[nombre] = form.elements[nombre].value.trim();
    });

    const envio = enviarAlSheet(datos).catch(function (error) {
      console.warn("contacto.js: no se pudo enviar al Sheet.", error);
    });

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "generate_lead", form: "contacto" });

    // Lo que pase primero: el Sheet responde, falla o se cumplen los 3 segundos
    await Promise.race([envio, new Promise(function (listo) { setTimeout(listo, ESPERA_MAXIMA); })]);

    let mensaje = "Hola, soy " + datos.nombre + ", de " + datos.empresa + " (" + datos.rubro + "). " +
      "Vengo de la web de API y me gustaría empezar el análisis de mi negocio.";
    // Web, Instagram y "¿Qué te gustaría lograr?" son opcionales: solo se suman si la persona los completó
    if (datos.web) mensaje += "\nMi web: " + datos.web;
    if (datos.instagram) mensaje += "\nMi Instagram: " + datos.instagram;
    if (datos.mensaje) mensaje += "\nQué me gustaría lograr: " + datos.mensaje;
    window.location.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(mensaje);
  });

  // Si la persona vuelve con "Atrás", el botón tiene que estar listo para usarse
  window.addEventListener("pageshow", function () {
    boton.disabled = false;
    boton.textContent = textoBoton;
  });
})();
