/* Aparición suave al hacer scroll. Los estilos (.rv y .rv-in) están en styles.css, "Movimiento general". */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const bloques = document.querySelectorAll([
    ".section-head", ".section-cta", ".case-card", ".svc-grid > li",
    ".about-grid > div:first-child", ".person", ".faq details", ".contact-grid > div",
    ".post-card", ".cta-band", ".related", ".article-cta"
  ].join(","));

  const observador = new IntersectionObserver(function (entradas) {
    // Los que aparecen juntos entran en cascada
    let orden = 0;
    entradas.forEach(function (entrada) {
      if (!entrada.isIntersecting) return;
      const el = entrada.target;
      observador.unobserve(el);
      el.style.transitionDelay = Math.min(orden++ * 80, 400) + "ms";
      el.classList.add("rv-in");
      el.addEventListener("transitionend", function limpiar(e) {
        if (e.target !== el) return;
        el.removeEventListener("transitionend", limpiar);
        el.classList.remove("rv", "rv-in");
        el.style.transitionDelay = "";
      });
    });
  }, { rootMargin: "0px 0px -8% 0px" });

  // Primero se mide todo y después se oculta, para no recalcular la página en cada paso.
  // Lo que ya está en pantalla no se toca.
  Array.from(bloques)
    .filter(function (el) { return el.getBoundingClientRect().top > window.innerHeight; })
    .forEach(function (el) {
      el.classList.add("rv");
      observador.observe(el);
    });
})();
