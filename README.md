# API Marketing Digital — sitio web

Sitio de una sola página para **apimarketingdigital.com**. HTML, CSS y JS sin framework, publicable en GitHub Pages.

## Estructura

```
index.html            Página completa
css/brand.css         BRANDING: colores, tipografías y radios (todo en un solo lugar)
css/styles.css        Estilos de la página (usa las variables de brand.css)
js/main.js            Interacciones y animaciones (GSAP + ScrollTrigger + Lenis, carga diferida)
assets/brand/         Logos provisorios: logo.svg, logo-blanco.svg, logo-negro.svg,
                      logo-sobre-oscuro.svg, icono.svg (la "I"), icono-blanco.svg, icono-negro.svg
favicon.svg           Ícono de la "I"
assets/img/           og.png (imagen para redes), favicons PNG
tools/                og.html e icon.html: fuentes para regenerar og.png y los favicons PNG
```

## Cambiar el branding

1. **Colores y tipografías:** `css/brand.css`. Si cambian las fuentes, actualizar también el `<link>` de Google Fonts en `index.html` (buscar `BRAND:FONTS`).
2. **Logo:** reemplazar los archivos de `assets/brand/` con los mismos nombres.
3. **Logo grande del hero:** está inline en `index.html` (buscar `BRAND:LOGO-HERO`) para poder animarlo. Para mantener la animación, el nuevo SVG tiene que tener las clases `logo-hero__node--top`, `logo-hero__node--bottom`, `logo-hero__line`, `logo-hero__a` y `logo-hero__p`.
4. **Favicon e imagen OG:** reemplazar `favicon.svg`, `assets/img/favicon-32.png`, `assets/img/apple-touch-icon.png` y `assets/img/og.png` (1200×630).

## Animaciones y accesibilidad

- Sin JavaScript, todo el contenido se ve (las animaciones se agregan desde el JS).
- `prefers-reduced-motion`: no se cargan GSAP ni Lenis; sin pin, sin scroll horizontal y sin 3D. Solo fades suaves.
- Mobile y táctil: sin Lenis, sin pin; "Qué hacemos" es un carrusel nativo deslizable con el dedo; el logo flota solo.
- Desktop con mouse: tilt 3D del logo, cursor personalizado, botones magnéticos, sección fijada y scroll horizontal.

## Pendientes (TODO)

Para ver todos en el código: `grep -rn "TODO" index.html css js`

- [ ] **TODO BRAND** — logo, colores, tipografías e imagen OG definitivos.
- [ ] **TODO FOTO** — foto de Celi y Victor (hero), foto de Celi, foto de Victor.
- [ ] **TODO CONTENIDO** — rol y texto de Celi; rol y texto de Victor (lo escriben ellos).
- [ ] **TODO FORMSPREE** — reemplazar `TU_ID_DE_FORMSPREE` en el `action` del formulario.
- [ ] **TODO CONTENIDO** — confirmar rangos y moneda del campo "Inversión mensual aproximada".
- [ ] **TODO CONTENIDO** — email de contacto (y WhatsApp, si corresponde) en el footer.
- [ ] **TODO CONTENIDO** — redes sociales en el footer (bloque oculto con `hidden`).
- [ ] **TODO CONTENIDO** — sección de casos/testimonios: está oculta (`hidden`). Publicarla solo con casos reales y autorizados.
- [ ] **Dominio** — cuando se apunte apimarketingdigital.com a GitHub Pages, agregar el archivo `CNAME` con `apimarketingdigital.com` y configurar el DNS.
