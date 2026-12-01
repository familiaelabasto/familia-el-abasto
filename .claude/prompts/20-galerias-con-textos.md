Estado: hecho (2026-12-01, commit 9bb7d0f)

# 20 · Galerías reutilizables, con título y descripción sobre cada foto

## Objetivo
Hoy "Nuestra historia" ya acepta muchas fotos, pero se ven 3 y el resto solo al abrir la galería.
Queremos:
1. Que la CM elija **cuántas fotos se ven** en la sección y con qué armado.
2. **Galerías que se puedan poner en distintos lugares**: en "Nuestra historia", en una sección "Galería" de la
   principal y en cualquier nota o página.
3. Un **pequeño texto sobre cada foto** (título y descripción opcionales), y que la CM elija si se muestra.
Requiere los prompts 16 a 19 hechos. Reutilizar `src/componentes/inicio/Galeria.astro` (el `<dialog>`), no rehacerla.

## Skills y agentes
- Skill/plugin: `frontend-design`, `seo-local`, `typescript-lsp`.
- Agentes: `contenido` (colección, campos y los dos paneles), `maquetador` (componentes), `verificador`.

## Modelo de contenido
- **Colección nueva `galerias`** en `src/contenido/galerias/*.json` (un archivo por galería), declarada en
  `src/content.config.ts`, `.pages.yml` (grupo "Fotos y galerías") y `public/admin/config.yml`:
  - `nombre` (para elegirla desde otros lugares, ej. "El salón", "Platos de invierno").
  - `fotos`: lista sin límite de {`foto`, `alt` (descripción para quien no ve, obligatoria), `titulo` (opcional),
    `descripcion` (opcional, corta, máx. 140)}. La ayuda tiene que explicar la diferencia entre `alt` y los textos visibles.
  - `textos`: select "No mostrar textos" | "Mostrar al pasar el mouse o tocar" | "Mostrar siempre" (`no` / `al-pasar` / `siempre`).
  - `armado`: select "Mosaico (una grande y chicas)" | "Grilla pareja" | "Carrusel" (`mosaico` / `grilla` / `carrusel`).
  - `visibles`: número (cuántas se ven en la página; el resto, en la galería con "Ver las N fotos"). Por defecto 3.
- **Migración**: crear `galerias/nuestra-historia.json` con las fotos que hoy están en `inicio.historia.fotos`
  (pasando `fotoAlt` a `alt`). En `inicio.historia` el campo `fotos` se reemplaza por `galeria` (la referencia).
  Mantener la lectura del campo viejo como respaldo una vez, para no romper si el cliente guardó en el medio.
- **Dónde se usan** (campo de referencia: `type: reference` en Pages CMS y `widget: relation` en Sveltia):
  - `inicio.historia.galeria`.
  - Sección nueva `inicio.galeria`: `mostrar` (por defecto `false`), `frase`, `titulo`, `galeria`. Va después de
    "Nuestra cocina". Con su link en el menú solo si está prendida.
  - En `paginas` y `blog`: campo opcional `galeria` y `galeriaPosicion` ("Arriba, después de la foto" | "Al final del texto").

## Componentes
- `src/componentes/sitio/GaleriaFotos.astro` (nuevo): recibe una galería y arma el mosaico, la grilla o el carrusel,
  con los textos según la opción, y abre el `<dialog>` existente (moverlo a `src/componentes/sitio/`).
- **Textos sobre la foto**: franja abajo con degradé oscuro, título en Alfa Slab One chico y descripción en Work Sans,
  legibles sobre cualquier foto (contraste AA). En "al pasar": aparecen con hover y con foco de teclado; en el celu,
  que el primer toque no los esconda (mostrarlos siempre en pantallas táctiles, `@media (hover: none)`).
  En la galería grande, el título y la descripción van como epígrafe debajo de la foto.
- **Carrusel**: con `scroll-snap` y botones, sin librerías; se puede deslizar con el dedo y usar con teclado.
- Si una galería no tiene fotos o la referencia no existe, no se muestra nada (y aviso en la consola del build).
- SEO: cada foto con `alt`; si tiene título o descripción, `<figure>` y `<figcaption>`. En notas y páginas, sumar las
  fotos al `image` del JSON-LD (máx. 5).

## Pasos
1. `git switch dev && git pull`, después `git fetch origin && git merge origin/main` y `git switch -c galerias dev`.
2. `contenido`: colección, migración y campos en los dos paneles. `maquetador`: componentes y estilos.
3. Probar: `npm run check`, `npm run build && npm run preview` a 360 px y en escritorio.
   - Historia con 1, 3 y 12 fotos; con `visibles` 3 y 6; los tres armados; las tres opciones de textos.
   - Una nota con galería arriba y una página con galería al final.
   - Teclado, lector de pantalla (los textos se leen una sola vez, no repetidos con el `alt`) y dedo.
   - En los dos paneles: crear una galería nueva, elegirla en una nota y ver que aparece.
4. Commits en español, verificador ✅, merge a `dev`, borrar la rama. Push de `dev` solo si Herni lo pide (antes, `git pull`).
5. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] La CM crea galerías desde el panel y las pone en la historia, en la principal, en notas y en páginas.
- [ ] Elige cuántas fotos se ven, el armado y si se ven los textos.
- [ ] Las fotos de la historia de hoy siguen apareciendo igual después de la migración.
- [ ] Accesible con teclado y lector de pantalla; sin `[` publicados.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` y `.github/workflows/`.
