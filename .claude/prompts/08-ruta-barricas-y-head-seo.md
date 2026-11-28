Estado: hecho (2026-11-28, commit 239c958)

# 08 · Ruta /las-barricas-del-abasto y SEO completo en el `<head>`

Skills: `seo-local`, `frontend-design`. Agentes: `maquetador` (reglas de maquetación), `verificador`.

## A) Ruta

- `/barricas` pasa a `/las-barricas-del-abasto`. La ruta sale del `cartaSlug` del local, así a futuro
  `/el-abasto` y `/luisa-del-abasto` salen igual (página dinámica por local con carta).
- `/barricas` ya está publicada: 301 a `/las-barricas-del-abasto` en `public/_redirects` y página de
  redirección como las de `/menu`.
- Los `cartaSlug` de los locales quedan reservados para que el admin no cree una página con ese nombre
  (`src/lib/publicaciones.ts`). "barricas" sigue reservada.
- Actualizar: botón "Ver carta" de `/cartas`, `hasMenu` y `@id` del JSON-LD, sitemap, `llms.txt`,
  `llms-full.txt`, README.

Nota: `src/pages/[slug].astro` ya ocupa la raíz (páginas del admin) y Astro no admite dos rutas dinámicas
al mismo nivel: las cartas se generan desde ese mismo archivo, con la carta en `src/componentes/CartaLocal.astro`.

## B) `<head>` en `src/layouts/Base.astro`, para todas las páginas

- Revisar: title, description, canonical, og básico, theme-color, favicon.
- Sumar: `og:site_name`, `og:image` con `og:image:width/height/alt` (1200×630 por página, con una por
  defecto), `twitter:card` `summary_large_image`, `robots` `max-image-preview:large` en las indexables,
  apple-touch-icon y `manifest.webmanifest` mínimo.
- JSON-LD: `WebSite` (nombre, url, `inLanguage` es-AR) en todas; `BreadcrumbList` en la carta y en
  páginas internas; `logo` del Organization.
- Precargar la foto principal de cada página (`fetchpriority="high"`) y las fuentes que se usan arriba.
- No sumar meta keywords, `geo.*` ni nada que Google ignore.

## Git

Rama `ruta-y-head` desde `dev`. Verificador ✅ (incluye: `/barricas` da 301, `/cartas` intacta, JSON-LD válido).
Merge a `dev`, borrar la rama, sin push.
