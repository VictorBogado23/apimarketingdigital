/* ==========================================================================
   API Marketing Digital — interacciones y animaciones
   - El contenido se ve completo sin JS: las animaciones solo se agregan acá.
   - GSAP, ScrollTrigger y Lenis se cargan de forma diferida (después del load).
   - prefers-reduced-motion: sin pin, sin scroll horizontal, sin 3D; solo fades.
   ========================================================================== */
(() => {
  'use strict';

  const d = document;
  const root = d.documentElement;
  const mq = (q) => window.matchMedia(q).matches;
  const reduceMotion = mq('(prefers-reduced-motion: reduce)');
  const finePointer = mq('(hover: hover) and (pointer: fine)');

  const LIBS = {
    gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js',
    st: 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js',
    lenis: 'https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.min.js',
  };

  /* ---------- Utilidades ---------- */
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const lerp = (a, b, t) => a + (b - a) * t;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = d.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = reject;
      d.head.appendChild(s);
    });
  }

  /* ---------- Básicos (siempre) ---------- */
  function initBasics() {
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

    const header = $('.site-header');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // "Para quién": tap / click / teclado
    $$('.aud-card').forEach((card) => {
      card.addEventListener('click', () => {
        const open = card.getAttribute('aria-expanded') === 'true';
        card.setAttribute('aria-expanded', String(!open));
      });
    });

    // Tarjeta "Transparente" que se da vuelta
    $$('.flip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const on = !btn.classList.contains('is-flipped');
        btn.classList.toggle('is-flipped', on);
        btn.setAttribute('aria-pressed', String(on));
      });
    });

    initForm();
  }

  /* ---------- Formulario (Formspree) ---------- */
  function initForm() {
    const form = $('.form');
    if (!form) return;
    form.noValidate = true;
    const status = $('.form__status', form);
    const btn = $('button[type="submit"]', form);

    const setError = (field, msg) => {
      const id = field.id + '-error';
      let err = d.getElementById(id);
      if (msg) {
        if (!err) {
          err = d.createElement('p');
          err.className = 'field__error';
          err.id = id;
          field.insertAdjacentElement('afterend', err);
        }
        err.textContent = msg;
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', id);
      } else {
        if (err) err.remove();
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
      }
    };

    const validate = () => {
      let first = null;
      $$('[required]', form).forEach((f) => {
        let msg = '';
        if (!f.value.trim()) msg = 'Completa este campo.';
        else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim())) msg = 'Revisa el email: parece incompleto.';
        setError(f, msg);
        if (msg && !first) first = f;
      });
      if (first) first.focus();
      return !first;
    };

    $$('[required]', form).forEach((f) => f.addEventListener('blur', () => {
      if (f.getAttribute('aria-invalid')) validate();
    }));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.className = 'form__status';
      status.textContent = '';
      if (!validate()) {
        status.classList.add('is-error');
        status.textContent = 'Faltan algunos datos. Revisa los campos marcados.';
        return;
      }
      // TODO FORMSPREE: cuando se cargue el ID real en el action del form, este aviso deja de aparecer.
      if (form.action.includes('TU_ID_DE_FORMSPREE')) {
        status.classList.add('is-error');
        status.textContent = 'El formulario todavía no está activo. Inténtalo de nuevo en unos días.';
        return;
      }
      btn.disabled = true;
      btn.firstElementChild.textContent = 'Enviando…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        status.classList.add('is-ok');
        status.textContent = '¡Gracias! Recibimos tu mensaje y te respondemos a la brevedad.';
      } catch (err) {
        status.classList.add('is-error');
        status.textContent = 'No pudimos enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo.';
      } finally {
        btn.disabled = false;
        btn.firstElementChild.textContent = 'Enviar mensaje';
      }
    });
  }

  /* ---------- Hero: tilt 3D del logo con inercia (solo mouse) ---------- */
  function initTilt() {
    const wrap = $('[data-tilt]');
    const target = wrap && $('.logo-hero', wrap);
    if (!target) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, visible = true;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = wrap.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
      if (!raf && visible) raf = requestAnimationFrame(tick);
    }, { passive: true });

    function tick() {
      x = lerp(x, tx, 0.07);
      y = lerp(y, ty, 0.07);
      target.style.transform =
        `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 12).toFixed(2)}deg) translate3d(${(x * 10).toFixed(1)}px, ${(y * 8).toFixed(1)}px, 0)`;
      raf = (Math.abs(x - tx) > 0.001 || Math.abs(y - ty) > 0.001) && visible ? requestAnimationFrame(tick) : 0;
    }

    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(wrap);
  }

  /* ---------- Cursor: un nodo que se estira con una línea ---------- */
  function initCursor() {
    const c = $('.cursor');
    const dot = $('.cursor__dot', c), trail = $('.cursor__trail', c), line = $('.cursor__line', c);
    let mx = -100, my = -100, tx = -100, ty = -100, speed = 0.2;
    root.classList.add('has-cursor');

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      c.classList.remove('is-hidden');
    }, { passive: true });
    d.addEventListener('pointerleave', () => c.classList.add('is-hidden'));
    d.addEventListener('pointerover', (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const link = !!(t && t.closest('a, button, [data-magnetic], label, select'));
      c.classList.toggle('is-link', link);
      c.classList.toggle('is-dark', !!(t && t.closest('.section--dark, .site-footer, .service-card--dark')));
      speed = link ? 0.09 : 0.2; // en links el nodo tarda más: la línea se estira
    });

    (function frame() {
      tx = lerp(tx, mx, speed);
      ty = lerp(ty, my, speed);
      const dx = mx - tx, dy = my - ty;
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      trail.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      line.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${ang}deg) scaleX(${(len / 100).toFixed(3)})`;
      requestAnimationFrame(frame);
    })();
  }

  /* ---------- Botones magnéticos ---------- */
  function initMagnetic() {
    $$('[data-magnetic]').forEach((el) => {
      const inner = el.firstElementChild;
      el.style.transition = 'transform .35s cubic-bezier(.22,1,.36,1), background-color .25s';
      if (inner) inner.style.transition = 'transform .35s cubic-bezier(.22,1,.36,1)';
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate3d(${x * 0.25}px, ${y * 0.35}px, 0)`;
        if (inner) inner.style.transform = `translate3d(${x * 0.12}px, ${y * 0.15}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
        if (inner) inner.style.transform = '';
      });
    });
  }

  /* ---------- Movimiento reducido: fades suaves con IntersectionObserver ---------- */
  function initReducedFades() {
    if (!('IntersectionObserver' in window)) return;
    const els = $$('.section-title, .section-lead, .value, .aud-card, .dash, .person, .form, .connect__scene, .connect__why, .service-card');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // lo que ya se ve, queda visible
      el.classList.add('rm-fade');
      io.observe(el);
    });
  }

  /* ---------- Texto que se revela por palabras ---------- */
  function splitWords(el) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(/\s+/).forEach((w, i, arr) => {
      const s = d.createElement('span');
      s.className = 'split-word';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = w + (i < arr.length - 1 ? ' ' : '');
      el.appendChild(s);
    });
    return $$('.split-word', el);
  }

  /* ---------- Animaciones con GSAP ---------- */
  function initAnimations() {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // Scroll suave (solo desktop con mouse)
    let lenis = null;
    if (window.Lenis && finePointer) {
      lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    // Links internos (con Lenis si está activo) + foco accesible en el destino
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        const target = id.length > 1 && d.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const offset = id === '#inicio' ? 0 : -60;
        if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
        else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        history.replaceState(null, '', id);
      });
    });

    const ease = 'power3.out';

    // Títulos por palabras
    $$('[data-split]').forEach((el) => {
      const words = splitWords(el);
      gsap.from(words, {
        yPercent: 60, opacity: 0, rotate: 3, duration: 0.9, ease, stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
    });

    // Reveals genéricos
    const reveal = (targets, vars = {}) => {
      ScrollTrigger.batch(targets, {
        start: 'top 88%', once: true,
        onEnter: (batch) => gsap.from(batch, { y: 40, opacity: 0, duration: 0.9, ease, stagger: 0.1, ...vars }),
      });
    };
    reveal('.section-lead, .contact__copy p, .data__copy p, .form');
    reveal('.aud-card', { y: 50 });
    reveal('.person', { y: 50, stagger: 0.2 });

    // Valores: cada uno con su animación propia
    $$('[data-value]').forEach((card) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
      tl.from(card, { y: 50, opacity: 0, duration: 0.8, ease });
      if (card.classList.contains('value--clara')) {
        tl.from($('.jargon__from', card), { opacity: 0, y: -10, duration: 0.5 }, '-=0.3')
          .from($('.jargon__to', card), { opacity: 0, y: 18, duration: 0.7, ease }, '+=0.35');
      } else if (card.classList.contains('value--transparente')) {
        tl.add(() => {
          const f = $('.flip', card);
          f.classList.add('is-flipped');
          f.setAttribute('aria-pressed', 'true');
        }, '+=0.5');
      } else if (card.classList.contains('value--directa')) {
        tl.fromTo($('.direct__wiggle', card), { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.3')
          .from($('.direct__line', card), { scaleX: 0, duration: 0.9, ease: 'power2.inOut' })
          .to($('.direct__wiggle', card), { opacity: 0.25, duration: 0.6 }, '-=0.4');
      } else if (card.classList.contains('value--datos')) {
        tl.from($$('.mini-bars i', card), { scaleY: 0, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.08 }, '-=0.3');
      }
    });

    // Regiones
    gsap.from('.regions__line', { scaleX: 0, duration: 1.2, ease: 'power2.inOut', scrollTrigger: { trigger: '.regions', start: 'top 90%', once: true } });

    const mm = gsap.matchMedia();

    /* ----- DESKTOP: pin, scroll horizontal, dashboard con scrub ----- */
    mm.add('(min-width: 861px)', () => {
      // Hero: se aleja suavemente al bajar
      gsap.to('.hero__brand', { yPercent: -8, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__photo', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      // 1. Conectamos: sección fijada
      const sec = $('.connect');
      sec.classList.add('is-pinned');
      const chips = $$('.connect__channels .chip', sec);
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: sec, start: 'top top', end: '+=220%', pin: true, scrub: 0.7, anticipatePin: 1 },
      });
      tl.from($$('.connect__node', sec), { scale: 0.4, opacity: 0, duration: 0.5, stagger: 0.2 })
        .from($('.connect__line', sec), { scaleX: 0, duration: 3, ease: 'none' }, 'line');
      chips.forEach((chip, i) => {
        tl.from(chip, { opacity: 0, y: 26, scale: 0.6, duration: 0.35, ease: 'back.out(2)' }, `line+=${(3 * (i + 0.6)) / chips.length - 0.2}`);
      });
      tl.from($('.connect__explain', sec), { opacity: 0, y: 40, duration: 0.8 }, '+=0.2')
        .to({}, { duration: 0.6 });

      // 2. Qué hacemos: scroll horizontal fijado
      const svc = $('.services');
      svc.classList.add('is-horizontal');
      const track = $('.services__track', svc);
      const vp = $('.services__viewport', svc);
      const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth);
      const h = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: svc, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      $$('.service-card', svc).forEach((card) => {
        gsap.from(card, {
          y: 60, rotate: 3, ease: 'none',
          scrollTrigger: { trigger: card, containerAnimation: h, start: 'left 100%', end: 'left 65%', scrub: true },
        });
      });

      // 5. Dashboard que se arma con el scroll
      dashTimeline({ trigger: '.dash', start: 'top 85%', end: 'center 50%', scrub: 0.6 });

      // 6. Línea entre Celi y Victor
      gsap.from('.team__link', { scaleX: 0, duration: 1, ease: 'power2.inOut', scrollTrigger: { trigger: '.team__grid', start: 'top 75%', once: true } });

      return () => { sec.classList.remove('is-pinned'); svc.classList.remove('is-horizontal'); };
    });

    /* ----- MOBILE: animaciones livianas, sin pin; el carrusel es nativo ----- */
    mm.add('(max-width: 860px)', () => {
      const sec = $('.connect');
      const tl = gsap.timeline({ scrollTrigger: { trigger: '.connect__scene', start: 'top 75%', once: true } });
      tl.from($('.connect__node--brand', sec), { opacity: 0, x: -20, duration: 0.5 })
        .from($('.connect__line', sec), { scaleY: 0, duration: 1.2, ease: 'power1.inOut' })
        .from($$('.connect__channels .chip', sec), { opacity: 0, x: -16, duration: 0.4, stagger: 0.15 }, '-=1')
        .from($('.connect__node--clients', sec), { opacity: 0, x: -20, duration: 0.5 }, '-=0.3');
      gsap.from('.connect__explain', { opacity: 0, y: 30, duration: 0.8, scrollTrigger: { trigger: '.connect__explain', start: 'top 90%', once: true } });

      dashTimeline({ trigger: '.dash', start: 'top 80%', once: true });
      gsap.from('.team__link', { scaleY: 0, duration: 0.8, scrollTrigger: { trigger: '.team__link', start: 'top 90%', once: true } });
    });

    function dashTimeline(st) {
      const tl = gsap.timeline({ scrollTrigger: st, defaults: { ease } });
      tl.from('.dash', { y: 50, opacity: 0, duration: 0.8 })
        .from('.dash__kpi b', { scaleX: 0, duration: 0.6, stagger: 0.12 }, '-=0.3')
        .fromTo('.dash__cover', { scaleX: 1 }, { scaleX: 0, duration: 1.2, ease: 'power2.inOut' }, '-=0.3')
        .from('.dash__bars i', { scaleY: 0, duration: 0.6, stagger: 0.08, ease: 'back.out(1.4)' }, '<+0.2')
        .from('.dash__ring svg', { rotate: -270, opacity: 0, duration: 0.9 }, '<')
        .from('.dash__rows i', { scaleX: 0, duration: 0.5, stagger: 0.1 }, '<+0.2')
        .from('.dash__badge', { opacity: 0, y: 8, duration: 0.4 }, '<');
      return tl;
    }

    // Recalcular cuando cargan fuentes e imágenes
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Arranque ---------- */
  initBasics();

  if (reduceMotion) {
    initReducedFades();
    return;
  }

  initTilt();
  if (finePointer) {
    initCursor();
    initMagnetic();
  }

  const startLibs = () => {
    loadScript(LIBS.gsap)
      .then(() => loadScript(LIBS.st))
      .then(() => (finePointer ? loadScript(LIBS.lenis).catch(() => null) : null))
      .then(initAnimations)
      .catch(() => { /* si falla la carga, la página queda visible y estática */ });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(startLibs, { timeout: 1200 });
  else setTimeout(startLibs, 300);
})();
