# API Marketing Digital

Repositorio único del sitio web público de API Marketing Digital. La aplicación CRM privada sigue en `VictorBogado23/api-crm`.

- `index.html`, `styles.css`, los scripts e `img/`: sitio principal.
- `politica-de-privacidad.html`: políticas del sitio y del CRM/API Marketing Calendar, con secciones diferenciadas.
- `crm.html`: presentación pública de la integración, con enlace al CRM privado.
- `wrangler.jsonc`: despliegue de los archivos públicos en el Worker existente `apimarketingdigital`.
- `.assetsignore`: lista explícita de archivos accesibles desde el Worker. Actualizarla al incorporar nuevos recursos públicos.
- `crm-public/`: versión anterior de la presentación y política del CRM, conservada como respaldo; no se publica con la configuración actual.
- GitHub Pages también publica desde `main` (raíz).

Despliegue del sitio: `npx wrangler deploy`. No cambiar el Worker, dominio o repositorio del CRM privado.
