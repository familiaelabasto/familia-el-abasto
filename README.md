# Web de Familia El Abasto

Web de Familia El Abasto: El Abasto, Luisa del Abasto y Las Barricas del Abasto (San Martín de los Andes).
Sitio estático hecho con [Astro](https://astro.build), publicado en Cloudflare (Worker con assets estáticos)
y editable por el cliente con [Pages CMS](https://pagescms.org).

**Estado actual:** `/cartas` (la del QR) ya tiene el diseño definitivo: redes arriba y una tarjeta
por local con chip de ubicación (Google Maps), menú, Zapan o reserva por teléfono.
`/` es la principal: portada, nuestra historia, nuestra cocina, los tres locales y pie de contacto,
todo editable desde "Página principal" en el panel (cada sección se puede apagar).

> **Fotos y logos provisorios:** los de `public/fotos/` se recortaron del PDF del diseño
> (`El Abasto web nueva.pdf`). Reemplazarlos por los originales de la carpeta `fotos/`
> del cliente desde el panel (mismo nombre o cambiando la foto de cada local).

El admin ya puede crear páginas nuevas y notas de blog desde el panel.

## La ruta `/cartas` no se cambia nunca

El QR impreso en los folletos apunta a `https://elabastorestaurant.com.ar/cartas`. Esa dirección
tiene que funcionar siempre: no se renombra, no se borra y no se mueve.
`/menus` (la ruta anterior), `/menu`, `/menú`, `/qr` y `/carta` redirigen a `/cartas`
(`public/_redirects` en Cloudflare, y páginas de redirección en `src/pages/` para hostings sin `_redirects`).

**Cartas de cada local:** la carta de un local vive en `/<código de la carta>`, el mismo `cartaSlug`
de smaalacarta (hoy `/las-barricas-del-abasto`). Si a El Abasto o a Luisa se les carga el código,
su carta sale sola en `/el-abasto` o `/luisa-del-abasto`. La ruta anterior `/barricas` redirige (301)
a `/las-barricas-del-abasto`. Cambiar un código ya publicado cambia la dirección: si pasa, sumar la
redirección de la vieja en `public/_redirects`.

## Ramas

- `main`: producción. Cada push publica el sitio en Cloudflare. Pages CMS también guarda acá.
- `dev`: donde se trabaja y se prueba (local y vista previa). Pasa a `main` cuando está aprobado.

El detalle del flujo está en `CLAUDE.md`.

## Levantarlo en local

Hace falta Node 22.23.4 o más nuevo.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
npm run preview   # sirve dist/ para probar el build
```

`npm run dev` no aplica `_redirects` ni `_headers` (eso lo hace Cloudflare). Para probar el sitio
tal como queda publicado, con redirecciones, cabeceras y la página 404:

```bash
npm run build
npx wrangler dev                # http://localhost:8787 (sirve dist/ igual que Cloudflare)
npx wrangler deploy --dry-run   # chequea la config sin publicar
```

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Textos, locales, teléfonos, links y redes | `src/contenido/sitio.json` |
| Textos y fotos de la página principal (`/`) | `src/contenido/inicio.json` (secciones en `src/componentes/inicio/`) |
| Textos de `/cartas` (títulos y botón de historia) | `src/contenido/cartas.json` |
| Carta de cada local con `cartaSlug` (hoy `/las-barricas-del-abasto`) | se trae de smaalacarta al publicar; página en `src/componentes/CartaLocal.astro`, generada desde `src/pages/[slug].astro` |
| Carta de ejemplo para `npm run dev` sin conexión | `src/contenido/carta-barricas.ejemplo.json` |
| Lectura del contenido (los componentes nunca leen los JSON directo) | `src/lib/contenido.ts` |
| Carta: `obtenerCarta()` hoy lee el JSON; mañana, el panel de Zapan | `src/lib/carta.ts` |
| Galerías de fotos (cada archivo es una; se eligen por su nombre) | `src/contenido/galerias/*.json`, `src/lib/galerias.ts`, `src/componentes/sitio/GaleriaFotos.astro` |
| Fotos que sube el cliente | `public/fotos/` |
| Versiones `.webp` achicadas de esas fotos (se arman solas en cada build) | `src/lib/fotos.ts`, `src/pages/img/[nombre].webp.ts` |
| Encabezado y pie de todas las páginas (menos las cartas) | `src/componentes/sitio/`, `src/estilos/sitio.css` |
| Blog: lista, tarjetas y compartir | `src/componentes/blog/`, `src/pages/blog/` |
| Redirecciones y cabeceras de Cloudflare | `public/_redirects`, `public/_headers` |
| Páginas que crea el admin (cada archivo es `/<nombre>`) | `src/contenido/paginas/*.md` |
| Notas del blog (cada archivo es `/blog/<nombre>`) | `src/contenido/blog/*.md` |
| Esquema de páginas, blog y galerías | `src/content.config.ts` |
| Sitemap, robots, `llms.txt`, `llms-full.txt` | `src/pages/*.ts` |
| `<head>` de todas las páginas (SEO, redes, JSON-LD `WebSite` y migas de pan) | `src/layouts/Base.astro`, `src/lib/seo.ts` |
| Imágenes para compartir en redes y WhatsApp (1200×630, se arman solas de cada foto de `public/fotos/`) | `src/pages/og/[nombre].jpg.ts`, `src/lib/compartir.ts` |
| Manifest (ícono al agregar la web al celular) | `src/pages/manifest.webmanifest.ts` |
| Panel de edición | `.pages.yml` |

**Datos pendientes:** se escriben entre corchetes, por ejemplo `[Dirección de Luisa del Abasto]`.
La web no muestra los datos que empiezan con `[`, así nunca aparece un corchete publicado.

**Carta:** un plato sin precio se muestra como "Consultar".

**Fotos:** se suben desde el panel tal como están. En cada publicación se arman versiones `.webp`
de varios anchos en `/img/` y la web usa esas; el original no se toca. Si una foto pesa más de 2 MB,
el build avisa en la consola (`[fotos]`).

## Colores (Apariencia)

En el panel, "Apariencia" elige la paleta y la intensidad (`src/contenido/apariencia.json`), y cada local tiene su
`color` en `sitio.json`. Los valores están solo en `src/lib/apariencia.ts`; `src/lib/tema.ts` los pone en las páginas.
Si un tono no se lee, el build lo corrige y avisa en la consola (`[colores] ...`). `npm test` prueba todas las
combinaciones. No escribir colores sueltos en los componentes: usar las variables CSS.

## Video en la portada y temporadas

- Video: "Portada" → "Video de fondo" (`public/videos/`). La foto es lo que se ve mientras carga, con datos ahorrados,
  conexión lenta o "reducir movimiento". Con más de 25 MB no se usa y `postbuild` lo saca de `dist/`.
- Temporadas: "Apariencia" → "Temas de temporada" (`apariencia.json`). Se aplican según la fecha del build (Argentina).
  Las dos de ejemplo están apagadas con el nombre entre corchetes. Probar una fecha: `FECHA_BUILD=2026-12-20 npm run build`.

## Páginas y blog (autoadministrable)

Desde el panel, el admin puede:

- **Crear una página nueva** (sección "Páginas"): queda en `https://elabastorestaurant.com.ar/<nombre-de-la-página>`.
  Con "Mostrar en el menú de arriba" aparece en el menú de navegación.
- **Escribir una nota** (sección "Blog"): queda en `https://elabastorestaurant.com.ar/blog/<nombre-de-la-nota>`.
- Marcar **Borrador** para guardar sin publicar.

El blog muestra 12 notas por página (`/blog`, `/blog/2`, …) y tiene canal RSS en `/blog/rss.xml`.
La frase y la bajada de `/blog` se editan en "Últimas notas del blog". Una nota no puede llamarse
con un número solo, y el texto empieza en los subtítulos: el título ya es el principal.

Hay direcciones reservadas que una página no puede usar (`cartas`, `menus`, `blog`, `barricas`, `qr`, etc.)
y tampoco el código de carta de un local (ej. `las-barricas-del-abasto`).
Si alguien lo intenta, el build falla con un mensaje claro y la web publicada sigue como estaba.

## Google y modelos de IA

- `/sitemap.xml` y `robots.txt` (con el link al sitemap) se arman solos con cada página y nota.
- `/llms.txt` y `/llms-full.txt` resumen el sitio y su texto completo para modelos de IA ([llmstxt.org](https://llmstxt.org)).
- Cada página lleva datos estructurados schema.org: los tres restaurantes con dirección, teléfono,
  menú y redes en el inicio y en `/cartas`, y `BlogPosting` en cada nota.
- **Importante:** hasta que se cargue el dominio en "Datos del grupo" el sitemap queda vacío
  y no hay URLs canónicas. Después de publicarlo, dar de alta el sitio en
  [Google Search Console](https://search.google.com/search-console) y enviar `https://elabastorestaurant.com.ar/sitemap.xml`.

## Reseñas de Google e Instagram en la principal

Se traen **solas al armar la web**: en cada publicación y todos los días a las 06:00 con "Republicar la web".
Nunca cortan el build: si algo falla, avisan en la consola (`[reseñas]`, `[instagram]`) y se usa el respaldo.

| Qué | Variable de compilación | De dónde sale | Si falta o falla |
| --- | --- | --- | --- |
| Reseñas de Google (`src/lib/resenas.ts`) | `GOOGLE_PLACES_API_KEY` (secreto) | Places API (New), una consulta por local con "Código de Google del local" (`googlePlaceId`) cargado | Se muestran las "Reseñas manuales" del panel; si no hay, la sección no aparece |
| Últimos posteos (`src/lib/instagram.ts`) | `BEHOLD_FEED_URL` | Feed JSON de [Behold](https://behold.so) conectado al Instagram | Se muestran las "Fotos manuales" del panel; si no hay, la sección no aparece |

- En Cloudflare: Worker `familia-el-abasto` → Settings → Build → Variables. En local: las mismas en `.env`
  (ignorado por git). Las claves solo se usan al compilar: no llegan al navegador ni a `dist/`.
- Cada pedido espera como máximo 8 segundos.
- **Solo se consultan al publicar `main`** (`WORKERS_CI_BRANCH=main`, que pone Cloudflare Workers Builds),
  para no gastar las consultas gratis del mes (1.000 de Google, 1.200 de Behold). En local, en `npm run dev`
  y en las vistas previas de `dev` se usan las manuales aunque estén las variables.
  Para probar a mano con los datos reales: `TRAER_EXTERNOS=1 npm run build`.
- Por condiciones de Google, se muestra "Reseñas de Google" y el nombre de cada autor tal como viene.
- Las reseñas **no** van al JSON-LD (`AggregateRating`/`Review`): Google no muestra estrellas de reseñas
  propias del negocio y puede tomarlo como marcado engañoso.
- Las preguntas frecuentes se editan en el panel y salen en el JSON-LD `FAQPage` y en `llms-full.txt`.
  Las que están entre corchetes no se publican.

## Publicación (Cloudflare, Worker con assets estáticos)

El sitio se publica como un **Worker de Cloudflare que solo sirve archivos estáticos**: Cloudflare
corre `npm run build` y después `npx wrangler deploy`, que sube `dist/` según `wrangler.jsonc`.
`main` es producción y cada push a `main` (también los guardados desde Pages CMS) se publica solo
en uno o dos minutos.

`wrangler.jsonc` (en la raíz) define el nombre del Worker, la carpeta `dist`, la página 404
(`not_found_handling: "404-page"`) y las URLs sin barra final (`html_handling: "drop-trailing-slash"`,
igual que `trailingSlash: 'never'` de Astro). No tiene `main` porque no hay código de Worker.
`public/_redirects` y `public/_headers` se copian a `dist/` y Cloudflare los aplica igual que antes.
`wrangler` está fijado como devDependency para que el build no lo baje cada vez.

> **No agregar el adaptador `@astrojs/cloudflare`** ni borrar `wrangler.jsonc`. Sin ese archivo,
> `wrangler deploy` se autoconfigura, suma el adaptador y el build falla (el prerender usa `sharp`,
> que no existe en el runtime de Workers). El sitio es 100 % estático y no lo necesita.

### Republicar después de cambiar precios en smaalacarta

La carta de Las Barricas (`/las-barricas-del-abasto`) se arma en el build con los datos de smaalacarta.
Si se cambian precios o platos allá, la web los muestra recién cuando se vuelve a publicar:

1. GitHub → repo → **Actions** → **Republicar la web (traer precios de smaalacarta)**.
2. **Run workflow** → **Run workflow**. En uno o dos minutos la web queda actualizada.

Si no hay apuro, no hace falta hacer nada: el mismo workflow corre solo todos los días a las 06:00
(hora de Argentina). Está en `.github/workflows/republicar.yml` y llama al deploy hook de Cloudflare,
guardado en el secreto `CF_DEPLOY_HOOK` del repo (GitHub → Settings → Secrets and variables → Actions).
Si el secreto falta, el workflow falla avisándolo.

### Cómo está configurado el proyecto en Cloudflare

1. **Workers & Pages** → **Create** → **Workers** → **Import a repository** → este repositorio.
2. Configuración del build:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Rama de producción: `main`
   - Variable de entorno: `NODE_VERSION` = `22` (también está en `.node-version`).
   - Variable de entorno opcional: `CARTAS_API`, para leer la carta de otra API.
     Si no se carga, usa `https://api.smaalacarta.com.ar`.
3. Deploy hook (para republicar): Worker → **Settings** → **Builds** → **Deploy hooks**,
   rama `main`. La URL va en el secreto `CF_DEPLOY_HOOK` de GitHub.
   **Pendiente de revisar:** si `CF_DEPLOY_HOOK` todavía tiene la URL de un hook del viejo proyecto
   de Pages, hay que crear el hook en el Worker y reemplazar el secreto.
4. Vista previa de `dev`: Worker → **Settings** → **Build** → **Branch control** →
   **Enable Preview Builds**, con el **Preview command** `npx wrangler preview` (necesita wrangler 4.135 o más).
   Cada push a `dev` arma una vista previa pública pero sin indexar (`X-Robots-Tag: noindex`); el link
   está en el desplegable **Preview** del Worker. La vista previa tiene sus propias variables: ahí no se
   consultan Google ni Behold y se ve la muestra de reseñas e Instagram.

### Conectar el dominio

El dominio está registrado en nic.ar y sus DNS ya están en Cloudflare.

1. En el Worker: **Settings** → **Domains & Routes** → **Add** → **Custom domain**.
2. Escribir `elabastorestaurant.com.ar` y confirmar. Como el DNS está en la misma cuenta de
   Cloudflare, el registro se crea solo.
3. Repetir con `www.elabastorestaurant.com.ar`.
4. Esperar que el certificado figure como **Active** (suele tardar unos minutos).
5. Probar `https://elabastorestaurant.com.ar/cartas` desde el celular, escaneando un folleto.

## Editar el contenido (Pages CMS)

1. Entrar en https://app.pagescms.org con la cuenta de GitHub que tiene acceso al repositorio.
2. Elegir el repositorio y la rama **`main`**. Importante: lo que se guarda en otra rama no se publica.
3. Editar lo que haga falta (página principal, locales, cartas, blog o páginas) y guardar.
   Los platos y precios de las cartas se editan en smaalacarta (ver "Republicar" más arriba).
4. Cada guardado es un commit; Cloudflare publica el cambio en uno o dos minutos.

## Panel Sveltia (prueba)

Segundo panel, para compararlo con Pages CMS. Edita los mismos archivos; Pages CMS sigue igual.
Vive en `public/admin/` (`index.html` y `config.yml`) y no se indexa.

- **Vista previa de `dev`:** `https://dev-familia-el-abasto.familiaelabasto.workers.dev/admin`,
  botón "Iniciar sesión con GitHub": cada persona entra con su usuario y contraseña de GitHub.
  Herni también puede usar "Iniciar sesión con un token de acceso".
- **En local:** `npm run dev` y abrir `http://localhost:4321/admin/index.html` en Chrome o Edge
  (en local, `/admin` a secas da 404), botón "Trabajar con un repositorio local" y elegir la carpeta del repo.
  No hace commits: después hay que revisar `git diff`.
- **Token (opcional):** GitHub → Settings → Developer settings → Fine-grained tokens, solo para
  `familiaelabasto/familia-el-abasto`, permiso Contents: Read and write, vencimiento 7 días. Se crea
  desde la cuenta dueña del repositorio. No compartirlo.
- **Guarda en `dev`**, no publica. Al pasar el panel a `main`, cambiar `branch: dev` por `branch: main`
  en `config.yml`.

**Al cambiar un campo hay que cambiarlo en los dos:** `.pages.yml` y `public/admin/config.yml`.

Lo que cambia respecto de Pages CMS:

- Los grupos son cinco entradas separadas por líneas: Sveltia no agrupa Blog y Páginas bajo un título.
- Las listas no muestran columnas (título, fecha, borrador): se ve el título y se puede ordenar.
- El idioma del panel no se fija en la configuración: sigue el del navegador.
- Se usa `logo.src` (con el ícono de fondo oscuro, porque el logo blanco no se ve) en lugar de `logo_url`, que está en desuso.

Al guardar, el orden de los datos se respeta. Los campos vacíos se borran del archivo (igual que con
Pages CMS; `src/lib/contenido.ts` los repone), `sitio.json` suma un salto de línea final y en las
páginas y notas pueden cambiar las comillas.

**Versión:** Sveltia está fija en 5.1.0, con verificación de integridad en `index.html`.

**Login con GitHub:** lo resuelve el Worker
[`sveltia-cms-auth`](https://github.com/sveltia/sveltia-cms-auth), publicado en la cuenta de Cloudflare
de `familia-el-abasto` como `https://sveltia-cms-auth.familiaelabasto.workers.dev` (`base_url` en
`config.yml`). Su código está fuera de este repo (en la PC de Herni, `~/Documentos/sveltia-cms-auth`;
se vuelve a publicar con `npx wrangler deploy` desde esa carpeta).

- **OAuth App de GitHub:** cuenta `familiaelabasto` → Settings → Developer settings → OAuth Apps →
  "Panel Familia El Abasto". Callback: `https://sveltia-cms-auth.familiaelabasto.workers.dev/callback`.
- **Variables del Worker:** `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` (secretos, se cargan con
  `npx wrangler secret put` o desde el dashboard; nunca en el repo) y `ALLOWED_DOMAINS`
  (en su `wrangler.toml`): `elabastorestaurant.com.ar, *.elabastorestaurant.com.ar,
  dev-familia-el-abasto.familiaelabasto.workers.dev`. Si cambia el dominio de la vista previa, sumarlo ahí.
- **Sumar a una persona:** que cree su cuenta en github.com; desde `familiaelabasto`, repo → Settings →
  Collaborators → Add people → su usuario, con permiso **Write**. Acepta la invitación por mail y ya puede
  entrar. **Sacarla:** en la misma pantalla, Remove. Sin ser colaboradora puede iniciar sesión pero no guardar.

## Datos pendientes

Revisado el 2026-12-01. Nada de esto se ve roto en la web: lo que falta simplemente no se muestra.

**Textos entre corchetes** (en "Página principal"):

- Historia: el segundo párrafo (cómo empezó, quién está en la cocina, por qué el nombre).
- Preguntas frecuentes: la respuesta de la segunda pregunta (si hace falta reservar y en qué épocas).
- Blog: el resumen de la nota de ejemplo (está en borrador: completarla o borrarla). Sin notas publicadas,
  el blog no aparece en el menú.

**A confirmar con el cliente:**

- Coordenadas de los tres locales (salieron de OpenStreetMap): revisar que el marcador caiga en la puerta.
- Dirección de El Abasto ("Av. San Martín 1234"): parece un número de ejemplo.
- Foto de El Abasto (`elabasto.jpeg`): es el logo, no una foto del salón (y la descripción dice "Salón de
  El Abasto"). Subir una foto del local.
- "Qué se ve en la foto" de la página "Nuestra historia".
- Fotos y logos provisorios recortados del PDF: cambiarlos por los originales.

**Sin cargar:**

- "Código de Google del local" (`googlePlaceId`) de los tres: sin eso no hay reseñas automáticas.
- Variables `GOOGLE_PLACES_API_KEY` y `BEHOLD_FEED_URL` en Cloudflare.
- Reseñas y fotos de Instagram manuales: sin claves ni manuales, esas dos secciones no se publican.

## Para pasar a producción

Solo con el OK de Herni, desde `dev` actualizado y probado (`npm run check && npm test && npm run build && npm run preview`):

```bash
git switch dev && git pull
git fetch origin && git merge origin/main
git switch main && git pull && git merge --no-ff dev && git push origin main
git switch dev
```

Después de publicar:

1. Escanear un folleto: `https://elabastorestaurant.com.ar/cartas` tiene que abrir.
2. Cargar `https://elabastorestaurant.com.ar/sitemap.xml` en
   [Google Search Console](https://search.google.com/search-console).
3. Probar la portada, una nota y la carta de Las Barricas en la
   [prueba de resultados enriquecidos](https://search.google.com/test/rich-results).
4. Cargar las claves de Google y Behold (ver "Reseñas de Google e Instagram") y volver a publicar.
5. Paneles: en [Pages CMS](https://app.pagescms.org) elegir la rama `main`. Si se elige Sveltia, primero
   publicar el Worker de login y recién después cambiar la rama en `public/admin/config.yml`.

