Estado: hecho (2026-12-01, commit 009030e)

# 18 · Encabezado y pie comunes, blog, notas y páginas internas con el estilo de la principal

## Objetivo
Que toda la web se vea como una sola cosa: el mismo encabezado y el mismo pie que la principal en `/blog`,
cada nota, las páginas del admin (ej. `/nuestra-historia`) y la 404. Rediseñar el blog y las notas para que
den ganas de leer y para que cada nota sume al SEO y a los bots de IA. Requiere los prompts 10 a 17 hechos.

## Skills y agentes
- Skill/plugin: `frontend-design`, `seo-local`, `typescript-lsp`.
- Agentes: `maquetador`, `contenido` (si hay campos nuevos), `verificador`.

## Archivos
- `src/componentes/inicio/Encabezado.astro` y `Pie.astro` → moverlos a `src/componentes/sitio/` y usarlos en
  `index.astro` y en `src/layouts/Contenido.astro` (que deja de tener su propio encabezado y pie).
- `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro`, `src/pages/[slug].astro`, `src/componentes/Articulo.astro`,
  `src/pages/404.astro`.
- Nuevo `src/pages/blog/rss.xml.ts`.
- `src/lib/seo.ts`, `src/lib/publicaciones.ts`, `.pages.yml` y `public/admin/config.yml` si hay campos nuevos.
- **No tocar `/cartas`**: tiene su propio diseño para el QR y queda como está.

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c marco-comun dev`.
2. **Encabezado y pie comunes**
   - El menú de la principal usa anclas (`#historia`). Fuera de `/` tienen que ser `/#historia`, etc.
     Sumar "Cartas" (`/cartas`), "Blog" (si hay notas publicadas) y las páginas con "Mostrar en el menú".
     El link actual con `aria-current="page"`.
   - En el celu, el mismo menú plegable de la principal. "Ir al contenido" al principio.
   - El pie es el de la principal ("Reservá tu mesa", redes, Zapan), en todas las páginas.
   - En páginas de lectura (blog, notas, páginas) el encabezado puede ser compacto, con el fondo pizarrón.
3. **`/blog`**
   - Cabecera con frase manuscrita y título ("Novedades de la casa", editable en `inicio.notas.titulo` o un campo
     propio del blog en el panel), y una bajada.
   - La nota más nueva destacada y grande; el resto en grilla de tarjetas (foto, fecha, título, resumen).
   - Paginación de a 12 (`/blog/2`, …) solo si hace falta.
   - Sin notas: un mensaje amable y un botón a las cartas, y `noindex` como hoy.
4. **Cada nota**
   - Foto grande arriba (o una franja pizarrón si no tiene), fecha, tiempo de lectura estimado y el texto con
     buena tipografía para leer en el celu (ancho máximo ~65 caracteres, citas, listas, imágenes dentro del texto).
   - Al final: "Seguí leyendo" con 3 notas más y un bloque "¿Venís a comer?" con Ver las cartas y Reservar.
   - Botones para compartir por WhatsApp y copiar el link (sin scripts de terceros).
   - Migas de pan visibles (Inicio › Blog › Nota) que coincidan con el `BreadcrumbList`.
5. **Páginas del admin** (`[slug].astro`): mismo marco y tipografía que las notas, sin fecha ni "seguí leyendo".
6. **404**: con el marco común, un texto con onda y links a Cartas, Inicio y Blog.
7. **SEO y bots de IA** (`seo-local`)
   - Cada nota con JSON-LD `BlogPosting` (título, descripción, imagen, `datePublished`, `dateModified` si existe,
     `author`/`publisher` = la organización, `mainEntityOfPage`). Revisar si ya existe y completarlo.
   - `/blog/rss.xml` con `@astrojs/rss` (versión fija), enlazado con `<link rel="alternate" type="application/rss+xml">`.
   - Revisar que sitemap, `llms.txt` y `llms-full.txt` incluyan las notas y las páginas publicadas, y no los borradores.
   - Un solo H1 por página.
8. Probar: `npm run check`, `npm run build && npm run preview`, a 360 px y en escritorio: `/`, `/blog`, una nota,
   `/nuestra-historia`, una URL que no existe y `/cartas` (tiene que verse igual que antes). Con 0, 1 y 13 notas.
9. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide (antes, `git pull`).
10. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] Encabezado y pie iguales en todas las páginas menos `/cartas`; los links del menú funcionan desde cualquier página.
- [ ] `/blog` y las notas se ven con el estilo de la principal y se leen cómodas en el celu.
- [ ] `BlogPosting`, RSS, sitemap y `llms*.txt` al día; ningún borrador ni `[` publicado.
- [ ] `/cartas` sin cambios visibles.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` (solo si `@astrojs/rss` lo necesitara, y nunca `@astrojs/cloudflare`) y `.github/workflows/`.
