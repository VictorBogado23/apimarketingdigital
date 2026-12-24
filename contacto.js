/* Formulario de contacto: valida, guarda en Google Sheets, manda un email (Web3Forms), avisa a GTM y abre WhatsApp */

const SHEET_URL = "https://script.google.com/macros/s/AKfycbyS8-zGKK8gcFdItnwLjdMgQY95PPQ51on5KshILCUVqZEXc3VKcx4RlIiJlXa8YDtaXA/exec"; // termina en /exec (pasos en apps-script/Code.gs)
const WHATSAPP = "5493795024841"; // si cambia, actualizar también los links wa.me de todas las páginas
const WEB3FORMS_KEY = "059ea956-91ec-4774-a98d-caf11a422bbc"; // clave pública de web3forms.com: define a qué email llegan los avisos

(function () {
  const ESPERA_MAXIMA = 3000; // ms que esperamos al Sheet y al email antes de ir a WhatsApp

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

  /* Teléfono con código de país (Estados Unidos por defecto) */
  const pais = form.elements.pais;
  const telefono = form.elements.telefono;

  function codigoPais() {
    return pais.selectedOptions[0].dataset.codigo;
  }

  function mostrarCodigo() {
    form.querySelector(".tel-codigo").textContent = "+" + codigoPais();
  }

  // Si la persona escribe o pega el número con su propio código (+54 o 0054), se elige ese país
  function separarCodigo() {
    const valor = telefono.value.trim();
    if (!/^(\+|00)/.test(valor)) return;
    const digitos = valor.replace(/\D/g, "").replace(/^00/, "");
    let opcion = pais.selectedOptions[0]; // el +1 lo comparten varios países: si ya coincide, no se cambia
    if (!digitos.startsWith(opcion.dataset.codigo)) {
      opcion = Array.from(pais.options).find(function (o) { return digitos.startsWith(o.dataset.codigo); });
    }
    if (!opcion) return; // país fuera de la lista: el número queda como lo escribió
    pais.value = opcion.value;
    telefono.value = digitos.slice(opcion.dataset.codigo.length);
    mostrarCodigo();
  }

  function telefonoCompleto() {
    const valor = telefono.value.trim();
    return /^(\+|00)/.test(valor) ? valor.replace(/^00/, "+") : "+" + codigoPais() + " " + valor;
  }

  telefono.addEventListener("change", separarCodigo);
  pais.addEventListener("change", function () {
    mostrarCodigo();
    if (telefono.getAttribute("aria-invalid")) mostrarError(telefono, buscarError(telefono));
  });

  // Los errores se muestran debajo de cada campo, no con los globos del navegador
  form.noValidate = true;

  function buscarError(campo) {
    const valor = campo.value.trim();
    if (!valor) return obligatorios[campo.name];
    // Además de lo que valida el navegador, el dominio tiene que tener un punto (empresa.com, no empresa)
    if (campo.name === "email" && (!campo.validity.valid || !/@[^@\s]+\.[^@\s.]+$/.test(valor))) {
      return "Revisa el email: debería ser como nombre@empresa.com.";
    }
    if (campo.name === "telefono") {
      const digitos = telefonoCompleto().replace(/\D/g, "");
      // Con +1 son siempre 10 dígitos; el máximo internacional es 15, contando el código
      if (digitos.startsWith("1") ? digitos.length !== 11 : digitos.length < 9 || digitos.length > 15) {
        return "Revisa el teléfono y el código de país: inclúyelo con código de área.";
      }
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

  function enviarPorEmail(datos) {
    const cuerpo = new FormData();
    cuerpo.append("access_key", WEB3FORMS_KEY);
    cuerpo.append("subject", "Nuevo contacto de la web: " + datos.nombre + " (" + datos.empresa + ")");
    cuerpo.append("from_name", "Web de API Marketing Digital");
    Object.keys(datos).forEach(function (nombre) {
      if (datos[nombre]) cuerpo.append(nombre, datos[nombre]); // los opcionales vacíos no se mandan
    });
    return fetch("https://api.web3forms.com/submit", { method: "POST", keepalive: true, body: cuerpo })
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error("Web3Forms respondió " + respuesta.status);
      });
  }

  // Al corregir un campo marcado, el error se va solo
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") && !buscarError(e.target)) mostrarError(e.target, "");
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (boton.disabled) return;
    separarCodigo();
    if (!validar()) return;

    boton.disabled = true;
    boton.textContent = "Enviando...";

    const datos = { fecha: new Date().toISOString() };
    ["nombre", "empresa", "rubro", "web", "instagram", "email", "telefono", "mensaje"].forEach(function (nombre) {
      datos[nombre] = form.elements[nombre].value.trim();
    });
    datos.telefono = telefonoCompleto();

    const envio = enviarAlSheet(datos).catch(function (error) {
      console.warn("contacto.js: no se pudo enviar al Sheet.", error);
    });
    const email = enviarPorEmail(datos).catch(function (error) {
      console.warn("contacto.js: no se pudo enviar el email.", error);
    });

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "generate_lead", form: "contacto" });

    // Lo que pase primero: terminan los dos envíos (bien o mal) o se cumplen los 3 segundos
    await Promise.race([Promise.all([envio, email]), new Promise(function (listo) { setTimeout(listo, ESPERA_MAXIMA); })]);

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
    mostrarCodigo();
  });
})();
