/* Menú hamburguesa (celular y tablet, hasta 960 px). Los estilos están en styles.css, "Menú en celular". */
(function () {
  const header = document.querySelector(".site-header");
  const boton = header && header.querySelector(".menu-toggle");
  const menu = header && header.querySelector(".main-nav");
  if (!boton || !menu) return;

  // El botón arranca oculto: sin este script, no queda un botón que no hace nada
  boton.hidden = false;

  function abrir(abierto) {
    header.classList.toggle("menu-abierto", abierto);
    boton.setAttribute("aria-expanded", String(abierto));
    boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  }

  boton.addEventListener("click", function () {
    abrir(boton.getAttribute("aria-expanded") !== "true");
  });

  // Al elegir una sección, el menú se cierra para que se vea a dónde fue
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) abrir(false);
  });

  // Escape cierra y devuelve el foco al botón
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && header.classList.contains("menu-abierto")) {
      abrir(false);
      boton.focus();
    }
  });

  // Un toque fuera del encabezado también lo cierra
  document.addEventListener("click", function (e) {
    if (header.classList.contains("menu-abierto") && !header.contains(e.target)) abrir(false);
  });

  // Si la pantalla pasa a tamaño computadora, el menú vuelve a su estado normal
  const computadora = window.matchMedia("(min-width: 961px)");
  computadora.addEventListener("change", function (e) {
    if (e.matches) abrir(false);
  });
})();
