/* Formulario de contacto: valida, guarda en Google Sheets, manda un email (Web3Forms) y avisa a GTM */

const SHEET_URL = "https://script.google.com/macros/s/AKfycbyS8-zGKK8gcFdItnwLjdMgQY95PPQ51on5KshILCUVqZEXc3VKcx4RlIiJlXa8YDtaXA/exec"; // termina en /exec (pasos en apps-script/Code.gs)
const WEB3FORMS_KEY = "059ea956-91ec-4774-a98d-caf11a422bbc"; // clave pública de web3forms.com: define a qué email llegan los avisos

(function () {
  const ESPERA_MAXIMA = 15000; // ms que esperamos cada envío antes de darlo por fallido

  const form = document.getElementById("form-contacto");
  if (!form) return;
  const boton = form.querySelector('button[type="submit"]');
  const textoBoton = boton.textContent;
  const estado = form.querySelector(".form-estado");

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

  // El número ya viene con su código (+54... o 0054...)
  function traeCodigo() {
    return /^(\+|00)/.test(telefono.value.trim());
  }

  // Si trae código, se elige ese país en la lista; el número queda como lo escribió la persona
  function elegirPais() {
    if (!traeCodigo()) return;
    const digitos = telefonoE164().slice(1);
    if (digitos.startsWith(codigoPais())) return; // el +1 lo comparten varios países: si ya coincide, no se cambia
    const opcion = Array.from(pais.options).find(function (o) { return digitos.startsWith(o.dataset.codigo); });
    if (!opcion) return; // país fuera de la lista
    pais.value = opcion.value;
    mostrarCodigo();
  }

  // Como lo lee una persona, para la hoja y el email
  function telefonoCompleto() {
    const valor = telefono.value.trim();
    return traeCodigo() ? valor.replace(/^00/, "+") : "+" + codigoPais() + " " + valor;
  }

  // Formato E.164, para el dataLayer. Devuelve "" si el número argentino no queda en 10 dígitos
  function telefonoE164() {
    let digitos = telefono.value.replace(/\D/g, "");
    if (traeCodigo()) return "+" + digitos.replace(/^00/, ""); // se respeta tal cual, solo limpio
    digitos = digitos.replace(/^0/, ""); // prefijo nacional
    if (pais.value === "AR") {
      if (digitos.length === 11) digitos = digitos.replace(/^9/, "");
      if (digitos.length === 12) digitos = digitos.replace(/^(\d{2,4})15(\d{6,8})$/, "$1$2");
      if (digitos.length !== 10 || digitos.startsWith("15")) return ""; // si empieza con 15, falta el código de área
      digitos = "9" + digitos;
    }
    return "+" + codigoPais() + digitos;
  }

  telefono.addEventListener("change", elegirPais);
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
      const digitos = telefonoE164().slice(1);
      if (!digitos) return "Revisa el teléfono: código de área y número, 10 dígitos en total.";
      // Entre 8 y 15 dígitos contando el código de país; con +1 son siempre 11
      if (digitos.length < 8 || digitos.length > 15 || (digitos.startsWith("1") && digitos.length !== 11)) {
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
      keepalive: true, // el envío sigue aunque la persona cierre la página
      signal: AbortSignal.timeout(ESPERA_MAXIMA),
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
    return fetch("https://api.web3forms.com/submit", { method: "POST", keepalive: true, signal: AbortSignal.timeout(ESPERA_MAXIMA), body: cuerpo })
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error("Web3Forms respondió " + respuesta.status);
      });
  }

  // Datos para las conversiones avanzadas. Lo que viene vacío no se incluye
  function armarUserData(datos) {
    const nombres = datos.nombre.toLowerCase().split(/\s+/);
    const numero = telefonoE164();
    const sinVacios = function (objeto) {
      return Object.fromEntries(Object.entries(objeto).filter(function (par) { return par[1]; }));
    };
    return sinVacios({
      email: datos.email.toLowerCase().replace(/\s/g, ""),
      phone_number: numero,
      address: sinVacios({
        first_name: nombres[0],
        last_name: nombres.slice(1).join(" "),
        country: numero.startsWith("+" + codigoPais()) ? pais.value : "" // vacío si el país no está en la lista
      })
    });
  }

  function idUnico() {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);
  }

  function mostrarEstado(texto, esError) {
    estado.textContent = texto;
    estado.classList.toggle("es-error", !!esError);
  }

  // Al corregir un campo marcado, el error se va solo
  form.addEventListener("input", function (e) {
    if (e.target.getAttribute("aria-invalid") && !buscarError(e.target)) mostrarError(e.target, "");
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (boton.disabled) return;
    elegirPais();
    if (!validar()) return;

    boton.disabled = true;
    boton.textContent = "Enviando...";
    mostrarEstado("");

    const datos = { fecha: new Date().toISOString() };
    ["nombre", "empresa", "rubro", "web", "instagram", "email", "telefono", "mensaje"].forEach(function (nombre) {
      datos[nombre] = form.elements[nombre].value.trim();
    });
    datos.telefono = telefonoCompleto();

    const userData = armarUserData(datos); // solo va en el dataLayer: no se guarda en el navegador

    const envio = enviarAlSheet(datos).then(function () { return true; }).catch(function (error) {
      console.warn("contacto.js: no se pudo enviar al Sheet.", error);
    });
    const email = enviarPorEmail(datos).then(function () { return true; }).catch(function (error) {
      console.warn("contacto.js: no se pudo enviar el email.", error);
    });

    // El email confirma si llegó; el Sheet no puede confirmarlo, así que solo se usa si el email falla
    const enviado = (await email) || (await envio);

    boton.disabled = false;
    boton.textContent = textoBoton;

    if (!enviado) {
      mostrarEstado("No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos a contacto@apimarketingdigital.com.", true);
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "generate_lead", lead_id: idUnico(), user_data: userData });
    form.reset();
    mostrarCodigo();
    mostrarEstado("¡Gracias! Recibimos tu mensaje y te escribiremos pronto.");
  });

  // Si la persona vuelve con "Atrás", el botón tiene que estar listo para usarse
  window.addEventListener("pageshow", function () {
    boton.disabled = false;
    boton.textContent = textoBoton;
    mostrarCodigo();
  });
})();
