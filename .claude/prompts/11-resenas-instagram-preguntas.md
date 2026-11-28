Estado: hecho (2026-11-28, commit 2a48799)

# 11 · Reseñas de Google, últimas de Instagram y preguntas frecuentes en la principal

## Objetivo
Sumar a `/` tres secciones nuevas, después de "Tres casas, una misma cocina" y antes del pie:
reseñas de Google, últimas publicaciones de Instagram y preguntas frecuentes.
Las reseñas y los posteos se traen **solos al armar la web** (todos los días a las 06:00 con
"Republicar la web"), con **respaldo manual** desde el CMS. Requiere el prompt 10 hecho.

## Antes de empezar (lo hace Herni, una sola vez)
1. **Google Places:** en Google Cloud, crear un proyecto, activar "Places API (New)", cargar la facturación
   y crear una clave de API restringida a esa API. Con 3 locales y una consulta por día debería quedar
   dentro del uso gratis mensual; conviene poner una alerta de presupuesto.
2. **Place ID de cada local:** buscarlo en el "Place ID Finder" de la documentación de Google Maps y
   cargarlo en el campo nuevo de cada local en el CMS (paso 2 de abajo).
3. **Instagram:** la cuenta tiene que ser profesional (empresa o creador). Crear una cuenta en Behold
   (behold.so), conectar el Instagram (empezar por el de El Abasto) y crear un feed JSON; copiar su URL.
4. **Variables de entorno de compilación en Cloudflare** (Worker `familia-el-abasto` → Settings → Build →
   Variables): `GOOGLE_PLACES_API_KEY` (como secreto) y `BEHOLD_FEED_URL`. En local, las mismas en `.env`
   (ya ignorado por git; verificarlo).
Si alguna falta, la web se arma igual con el respaldo manual: **nunca** puede fallar el build por esto.

## Skills y agentes
- Skill/plugin: `frontend-design`, `seo-local`, `typescript-lsp`.
- Agentes: `contenido` (JSON + `.pages.yml`), `maquetador` (secciones), `verificador` (al final).

## Archivos
- `src/lib/resenas.ts` (nuevo): trae las reseñas de Google al compilar.
- `src/lib/instagram.ts` (nuevo): trae el feed de Behold al compilar.
- `src/lib/contenido.ts`: tipos nuevos; `Local.googlePlaceId`.
- `src/contenido/inicio.json` y `src/contenido/sitio.json`: campos nuevos.
- `.pages.yml`: declarar todo lo nuevo.
- `src/componentes/inicio/Resenas.astro`, `Instagram.astro`, `Preguntas.astro` (nuevos) y `src/pages/index.astro`.
- `README.md`: cómo funcionan, qué variables usan y qué pasa si faltan.

## Modelo de contenido
- `sitio.json`, en cada local: `googlePlaceId` (string, "Código de Google del local", con la explicación de dónde sacarlo).
- `inicio.json`:
  - `resenas`: `mostrar`, `titulo` ("Lo que dicen de nosotros"), `estrellasMinimas` (número, por defecto 4),
    `cantidad` (por defecto 6), `manuales` (lista de {`autor`, `local`, `estrellas`, `texto`, `link`}).
  - `instagram`: `mostrar`, `titulo` ("Seguinos en Instagram"), `cuenta` (link al perfil para el botón "Ver más"),
    `cantidad` (por defecto 6), `manuales` (lista de {`foto`, `fotoAlt`, `link`}).
  - `preguntas`: `mostrar`, `titulo` ("Preguntas frecuentes"), `lista` (lista de {`pregunta`, `respuesta`}).
    Arrancar con preguntas reales, con respuestas que salgan de los datos de los locales:
    ¿Dónde comer en San Martín de los Andes? · ¿Hay que reservar? · ¿Qué horarios tienen? ·
    ¿Se puede pedir para llevar? (Zapan) · ¿Dónde están? Las que no se puedan responder con datos
    confirmados van con la respuesta entre corchetes, así no se publican.

## Pasos
1. `git switch dev && git fetch origin && git merge origin/main`, después `git switch -c resenas-instagram dev`.
2. `contenido`: campos nuevos en los JSON, tipos en `contenido.ts` y todo declarado en `.pages.yml`.
3. `resenas.ts`: por cada local con `googlePlaceId`, `GET https://places.googleapis.com/v1/places/{id}?languageCode=es`
   con los encabezados `X-Goog-Api-Key` y `X-Goog-FieldMask: rating,userRatingCount,reviews,googleMapsUri`.
   Normalizar a {autor, fotoAutor, linkAutor, estrellas, texto, fecha relativa, local, linkGoogle}.
   Filtrar por `estrellasMinimas`, sacar las que no tienen texto, mezclar los locales y cortar en `cantidad`.
   Si no hay clave, la llamada falla o no hay reseñas: devolver las `manuales`. Tiempo máximo por llamada
   (ej. 8 s), un aviso en la consola del build y nunca un error que corte el build.
4. `instagram.ts`: `fetch(BEHOLD_FEED_URL)`, tomar las publicaciones (link, imagen en el tamaño más chico que
   alcance, texto para el `alt`; en videos, la miniatura). Revisar el formato en la documentación de Behold
   antes de tiparlo. Mismo respaldo: sin URL o con error, las `manuales`.
5. `maquetador` con `frontend-design`, en el estilo del diseño de la principal:
   - **Reseñas:** tarjetas con estrellas, texto (cortado a ~4 líneas con "Leer en Google"), autor y local.
     Debajo, el promedio y la cantidad de reseñas por local con link a Google. Mostrar "Reseñas de Google"
     y el nombre de cada autor tal como viene: lo piden las condiciones de Google.
   - **Instagram:** grilla de 3×2 en escritorio y 2 columnas en celu, cada foto con link al posteo
     (`target="_blank" rel="noopener"`), carga diferida, `width`/`height` fijos para que no salte la página,
     y botón "Ver más en Instagram".
   - **Preguntas:** `<details>`/`<summary>` accesibles, sin JS.
   - Si una sección no tiene nada para mostrar (ni automático ni manual), no se renderiza.
6. SEO (`seo-local`):
   - Preguntas: JSON-LD `FAQPage` con las preguntas publicadas. Google hoy casi no lo muestra como
     resultado enriquecido, pero lo leen los modelos de IA; sumarlas también a `llms-full.txt`.
   - Reseñas: **no** agregar `AggregateRating` ni `Review` al JSON-LD de los restaurantes: Google no muestra
     estrellas de reseñas propias del negocio y puede tomarlo como marcado engañoso.
7. Probar: `npm run check`; `npm run build` **sin** variables (tiene que pasar con el respaldo manual) y **con**
   variables (tienen que aparecer las reseñas y los posteos reales). `npm run preview` a 360 px y en escritorio.
8. Commits chicos en español. Verificador ✅, merge a `dev`, borrar la rama, **sin push**.
9. Marcar este prompt: `Estado: hecho (fecha, commit)`.

## Terminado cuando
- [ ] Con las variables cargadas, `/` muestra reseñas reales de Google y los últimos posteos de Instagram.
- [ ] Sin variables, o con la API caída, el build pasa y se ven las manuales (o la sección no aparece).
- [ ] Las claves no aparecen en el código, en `dist/` ni en el repo.
- [ ] Las preguntas se editan desde el CMS y salen en el JSON-LD `FAQPage` y en `llms-full.txt`.
- [ ] Ningún `[` publicado; cada sección se puede apagar.
- [ ] Agente verificador: ✅

## No tocar
- La ruta `/cartas` y sus redirecciones.
- `wrangler.jsonc`, `astro.config.mjs` (no agregar `@astrojs/cloudflare`) y `.github/workflows/`.

---
**Nota (prompt 12):** Google y Behold solo se consultan en el build de producción (`WORKERS_CI_BRANCH=main`,
que pone Cloudflare Workers Builds) o con `TRAER_EXTERNOS=1 npm run build` para probar a mano.
En local y en las vistas previas de `dev` se usan siempre las manuales, aunque estén la clave y la URL del feed.
